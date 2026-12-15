import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { OrderStatusForm } from './OrderStatusForm';

export const metadata: Metadata = {
    title: 'Detalj porudžbine | Admin — Savić Studio',
};

const ADDED_VIA_LABELS: Record<string, string> = {
    direct: 'Direktno iz kataloga',
    upsell: 'Upsell („Nadogradi“)',
    cross_sell: 'Cross-sell („Dopuni“)',
};

function formatPrice(value: number | string): string {
    return `${new Intl.NumberFormat('sr-RS').format(Number(value))} RSD`;
}

interface AdminOrderDetailPageProps {
    params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({
    params,
}: AdminOrderDetailPageProps) {
    await requireRole(['staff', 'admin']);
    const { id } = await params;
    const admin = createAdminClient();

    const { data: order } = await admin
        .from('orders')
        .select('*')
        .eq('id', id)
        .maybeSingle();

    if (!order) {
        notFound();
    }

    const { data: items } = await admin
        .from('order_items')
        .select('*')
        .eq('order_id', order.id);

    const address =
        order.shipping_address && typeof order.shipping_address === 'object'
            ? (order.shipping_address as Record<string, string>)
            : null;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link
                        href="/admin/porudzbine"
                        className="text-xs text-foreground/60 transition hover:text-foreground"
                    >
                        ← Nazad na sve porudžbine
                    </Link>
                    <h1 className="mt-1 font-display text-2xl font-medium text-foreground">
                        Porudžbina {order.order_number}
                    </h1>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 rounded-[4px] border border-border/15 bg-surface p-6 lg:grid-cols-2">
                <div className="space-y-4">
                    <div className="rounded-[4px] border border-border/15 bg-background p-4 text-sm">
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/50">
                            Kupac i isporuka
                        </p>
                        <p className="font-medium text-foreground">{order.customer_name}</p>
                        <p className="text-foreground/75">{order.customer_phone}</p>
                        <p className="text-foreground/75">{order.customer_email}</p>
                        <p className="mt-2 text-foreground/80">
                            Dostava:{' '}
                            <span className="font-medium text-foreground">
                                {order.delivery_method === 'pickup'
                                    ? 'Preuzimanje u salonu'
                                    : 'Kurirska dostava'}
                            </span>
                        </p>
                        {address && (
                            <p className="mt-1 text-foreground/75">
                                {address.street}
                                {address.apartment ? `, stan ${address.apartment}` : ''},{' '}
                                {address.postalCode} {address.city}
                            </p>
                        )}
                        {order.notes && (
                            <p className="mt-2 rounded-[4px] bg-surface-2 p-2.5 text-xs text-foreground/80">
                                Napomena kupca: {order.notes}
                            </p>
                        )}
                    </div>

                    <OrderStatusForm orderId={order.id} initialStatus={order.status} />
                </div>

                <div className="space-y-4">
                    <div className="rounded-[4px] border border-border/15 bg-background p-4">
                        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-foreground/50">
                            Stavke porudžbine
                        </p>
                        <div className="divide-y divide-border/15">
                            {(items ?? []).map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 py-3 text-sm"
                                >
                                    <div>
                                        <p className="font-medium text-foreground">
                                            {item.product_name}
                                        </p>
                                        <p className="text-xs text-foreground/60">
                                            {item.quantity} × {formatPrice(item.unit_price)} ·{' '}
                                            {ADDED_VIA_LABELS[item.added_via] ?? item.added_via}
                                        </p>
                                    </div>
                                    <span className="font-medium text-foreground">
                                        {formatPrice(item.line_total)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 space-y-1.5 border-t border-border/15 pt-3 text-sm">
                            <div className="flex justify-between text-foreground/75">
                                <span>Osnovica:</span>
                                <span>{formatPrice(order.subtotal)}</span>
                            </div>
                            {Number(order.discount_total) > 0 && (
                                <div className="flex justify-between text-success">
                                    <span>
                                        Popust {order.coupon_code ? `(${order.coupon_code})` : ''}:
                                    </span>
                                    <span>-{formatPrice(order.discount_total)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-foreground/75">
                                <span>Dostava:</span>
                                <span>{formatPrice(order.shipping_total)}</span>
                            </div>
                            <div className="flex justify-between border-t border-border/15 pt-2 text-base font-semibold text-foreground">
                                <span>Ukupno:</span>
                                <span>{formatPrice(order.total)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}