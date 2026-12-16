import type { Metadata } from 'next';
import Link from 'next/link';
import { requireRole } from '@/lib/auth/guards';
import {
    getAdminSalesAnalytics,
    parseAnalyticsDays,
    type AnalyticsPeriodDays,
} from '@/lib/data/orders';
import { KpiCards } from '@/components/admin/KpiCards';
import { RevenueChart } from '@/components/admin/RevenueChart';
import { TopProductsChart } from '@/components/admin/TopProductsChart';
import { OrderStatusChart } from '@/components/admin/OrderStatusChart';
import { AddedViaBreakdown } from '@/components/admin/AddedViaBreakdown';

export const metadata: Metadata = {
    title: 'Analitika prodaje | Admin — Savić Studio',
};

interface AdminDashboardPageProps {
    searchParams: Promise<{ days?: string }>;
}

const PERIOD_OPTIONS: Array<{ days: AnalyticsPeriodDays; label: string }> = [
    { days: 7, label: '7 dana' },
    { days: 30, label: '30 dana' },
    { days: 90, label: '90 dana' },
];

export default async function AdminDashboardPage({
    searchParams,
}: AdminDashboardPageProps) {
    await requireRole(['staff', 'admin']);
    const params = await searchParams;
    const selectedDays = parseAnalyticsDays(params.days);
    const analytics = await getAdminSalesAnalytics(selectedDays);

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                        Analitika prodaje
                    </h1>
                    <p className="mt-1 text-sm text-foreground/70">
                        Pregled prihoda, porudžbina i učinka Upsell / Cross-sell preporuka.
                    </p>
                </div>

                <div className="flex items-center gap-1.5 rounded-[4px] border border-border/20 bg-surface p-1">
                    {PERIOD_OPTIONS.map((opt) => {
                        const active = opt.days === selectedDays;
                        return (
                            <Link
                                key={opt.days}
                                href={`/admin?days=${opt.days}`}
                                className={`rounded-[4px] px-3 py-1.5 text-xs font-medium transition ${active
                                        ? 'bg-brand text-foreground'
                                        : 'text-foreground/75 hover:bg-surface-2 hover:text-foreground'
                                    }`}
                            >
                                {opt.label}
                            </Link>
                        );
                    })}
                </div>
            </div>

            <KpiCards
                totalRevenue={analytics.totalRevenue}
                validOrdersCount={analytics.validOrdersCount}
                averageOrderValue={analytics.averageOrderValue}
                recommendationRevenue={analytics.recommendationRevenue}
                recommendationSharePercent={analytics.recommendationSharePercent}
                days={analytics.days}
            />

            <RevenueChart data={analytics.revenueSeries} days={analytics.days} />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <TopProductsChart data={analytics.topProducts} />
                <OrderStatusChart data={analytics.statusBreakdown} />
            </div>

            <AddedViaBreakdown items={analytics.addedViaBreakdown} />
        </div>
    );
}