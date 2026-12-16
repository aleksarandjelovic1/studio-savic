import { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

export type AnalyticsPeriodDays = 7 | 30 | 90;
export type OrderStatus = Database['public']['Enums']['order_status'];
export type AddedViaSource = Database['public']['Enums']['added_via_source'];

export interface RevenuePoint {
    date: string;
    label: string;
    revenue: number;
    ordersCount: number;
}

export interface TopProductPoint {
    productId: string;
    name: string;
    quantity: number;
    revenue: number;
}

export interface OrderStatusPoint {
    status: OrderStatus;
    label: string;
    count: number;
}

export interface AddedViaBreakdownItem {
    source: AddedViaSource;
    label: string;
    itemsCount: number;
    quantityTotal: number;
    revenue: number;
    sharePercent: number;
}

export interface AdminSalesAnalytics {
    days: AnalyticsPeriodDays;
    totalRevenue: number;
    validOrdersCount: number;
    allOrdersCount: number;
    averageOrderValue: number;
    recommendationRevenue: number;
    recommendationSharePercent: number;
    revenueSeries: RevenuePoint[];
    topProducts: TopProductPoint[];
    statusBreakdown: OrderStatusPoint[];
    addedViaBreakdown: AddedViaBreakdownItem[];
}

const STATUS_LABELS: Record<OrderStatus, string> = {
    completed: 'Završeno',
    paid: 'Plaćeno',
    processing: 'U obradi',
    pending: 'Na čekanju',
    cancelled: 'Otkazano',
};

const ADDED_VIA_LABELS: Record<AddedViaSource, string> = {
    direct: 'Direktno iz kataloga',
    upsell: 'Upsell („Nadogradi“)',
    cross_sell: 'Cross-sell („Dopuni“)',
};

export function parseAnalyticsDays(raw?: string): AnalyticsPeriodDays {
    if (raw === '7') return 7;
    if (raw === '30') return 30;
    return 90;
}

export async function getAdminSalesAnalytics(
    days: AnalyticsPeriodDays = 90
): Promise<AdminSalesAnalytics> {
    const admin = createAdminClient();
    const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const sinceIso = sinceDate.toISOString();

    const { data: orders, error: ordersError } = await admin
        .from('orders')
        .select(
            'id, status, total, subtotal, created_at, order_items(product_id, product_name, quantity, line_total, added_via)'
        )
        .gte('created_at', sinceIso)
        .order('created_at', { ascending: true });

    if (ordersError) {
        throw new Error(`Greška pri učitavanju analitike: ${ordersError.message}`);
    }

    const allOrders = orders ?? [];
    const validOrders = allOrders.filter((o) => o.status !== 'cancelled');

    const totalRevenue = validOrders.reduce(
        (sum, o) => sum + Number(o.total),
        0
    );
    const validOrdersCount = validOrders.length;
    const averageOrderValue =
        validOrdersCount > 0 ? Math.round(totalRevenue / validOrdersCount) : 0;

    // 1. Vremenska serija prihoda po danima
    const dailyMap: Record<string, { revenue: number; ordersCount: number }> = {};
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10);
        dailyMap[key] = { revenue: 0, ordersCount: 0 };
    }

    for (const order of validOrders) {
        const key = order.created_at.slice(0, 10);
        if (!dailyMap[key]) {
            dailyMap[key] = { revenue: 0, ordersCount: 0 };
        }
        dailyMap[key].revenue += Number(order.total);
        dailyMap[key].ordersCount += 1;
    }

    const dateFormatter = new Intl.DateTimeFormat('sr-RS', {
        day: '2-digit',
        month: '2-digit',
    });

    const revenueSeries: RevenuePoint[] = Object.keys(dailyMap)
        .sort()
        .map((isoDate) => ({
            date: isoDate,
            label: dateFormatter.format(new Date(`${isoDate}T12:00:00Z`)),
            revenue: dailyMap[isoDate].revenue,
            ordersCount: dailyMap[isoDate].ordersCount,
        }));

    // 2. Agregacija po proizvodima i po izvoru dodavanja (added_via)
    const productAgg: Record<string, TopProductPoint> = {};
    const sourceAgg: Record<
        AddedViaSource,
        { itemsCount: number; quantityTotal: number; revenue: number }
    > = {
        direct: { itemsCount: 0, quantityTotal: 0, revenue: 0 },
        upsell: { itemsCount: 0, quantityTotal: 0, revenue: 0 },
        cross_sell: { itemsCount: 0, quantityTotal: 0, revenue: 0 },
    };

    for (const order of validOrders) {
        const items = order.order_items ?? [];
        for (const item of items) {
            const lineTotal = Number(item.line_total);
            const qty = Number(item.quantity);
            const prodKey = item.product_id ?? item.product_name;

            if (!productAgg[prodKey]) {
                productAgg[prodKey] = {
                    productId: prodKey,
                    name: item.product_name,
                    quantity: 0,
                    revenue: 0,
                };
            }
            productAgg[prodKey].quantity += qty;
            productAgg[prodKey].revenue += lineTotal;

            const src = item.added_via;
            sourceAgg[src].itemsCount += 1;
            sourceAgg[src].quantityTotal += qty;
            sourceAgg[src].revenue += lineTotal;
        }
    }

    const topProducts = Object.values(productAgg)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 6);

    const totalItemsRevenue =
        sourceAgg.direct.revenue +
        sourceAgg.upsell.revenue +
        sourceAgg.cross_sell.revenue;

    const sourcesOrder: AddedViaSource[] = ['direct', 'upsell', 'cross_sell'];
    const addedViaBreakdown: AddedViaBreakdownItem[] = sourcesOrder.map(
        (source) => {
            const entry = sourceAgg[source];
            const sharePercent =
                totalItemsRevenue > 0
                    ? Math.round((entry.revenue / totalItemsRevenue) * 100)
                    : 0;

            return {
                source,
                label: ADDED_VIA_LABELS[source],
                itemsCount: entry.itemsCount,
                quantityTotal: entry.quantityTotal,
                revenue: entry.revenue,
                sharePercent,
            };
        }
    );

    const recommendationRevenue =
        sourceAgg.upsell.revenue + sourceAgg.cross_sell.revenue;
    const recommendationSharePercent =
        totalItemsRevenue > 0
            ? Math.round((recommendationRevenue / totalItemsRevenue) * 100)
            : 0;

    // 3. Raspodela svih porudžbina po statusu
    const statusCounts: Record<OrderStatus, number> = {
        completed: 0,
        paid: 0,
        processing: 0,
        pending: 0,
        cancelled: 0,
    };

    for (const order of allOrders) {
        statusCounts[order.status] += 1;
    }

    const statusesList: OrderStatus[] = [
        'completed',
        'paid',
        'processing',
        'pending',
        'cancelled',
    ];

    const statusBreakdown: OrderStatusPoint[] = statusesList
        .map((status) => ({
            status,
            label: STATUS_LABELS[status],
            count: statusCounts[status],
        }))
        .filter((s) => s.count > 0);

    return {
        days,
        totalRevenue,
        validOrdersCount,
        allOrdersCount: allOrders.length,
        averageOrderValue,
        recommendationRevenue,
        recommendationSharePercent,
        revenueSeries,
        topProducts,
        statusBreakdown,
        addedViaBreakdown,
    };
}