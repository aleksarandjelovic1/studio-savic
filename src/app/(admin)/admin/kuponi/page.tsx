import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import {
    createCouponAction,
    deleteCouponAction,
    toggleCouponActiveAction,
} from './actions';

export const metadata: Metadata = {
    title: 'Kuponi | Admin — Savić Studio',
};

function formatPrice(value: number | string): string {
    return `${new Intl.NumberFormat('sr-RS').format(Number(value))} RSD`;
}

function formatDate(dateString: string | null): string {
    if (!dateString) return 'Bez isteka';
    return new Intl.DateTimeFormat('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date(dateString));
}

export default async function AdminCouponsPage() {
    await requireRole(['admin']);
    const admin = createAdminClient();

    const { data: coupons } = await admin
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                    Promo kuponi
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Kreiranje kodova za popust, praćenje iskorišćenosti i aktivacija.
                </p>
            </div>

            <form
                action={createCouponAction}
                className="grid grid-cols-1 gap-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:grid-cols-2 lg:grid-cols-3"
            >
                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Promo kod *
                    </label>
                    <input
                        type="text"
                        name="code"
                        required
                        placeholder="npr. JESEN15"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm uppercase text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Tip popusta *
                    </label>
                    <select
                        name="discount_type"
                        defaultValue="percent"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    >
                        <option value="percent">Procentualni (%)</option>
                        <option value="fixed">Fiksni iznos (RSD)</option>
                    </select>
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Vrednost popusta *
                    </label>
                    <input
                        type="number"
                        name="discount_value"
                        required
                        min={1}
                        step="1"
                        placeholder="npr. 10 ili 500"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Minimalni iznos korpe (RSD)
                    </label>
                    <input
                        type="number"
                        name="min_order_amount"
                        defaultValue={0}
                        min={0}
                        step="1"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Maksimalan broj korišćenja
                    </label>
                    <input
                        type="number"
                        name="max_uses"
                        min={1}
                        step="1"
                        placeholder="Neograničeno"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Važi do datuma
                    </label>
                    <input
                        type="date"
                        name="valid_until"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2 lg:col-span-3">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground/85">
                        <input
                            type="checkbox"
                            name="is_active"
                            defaultChecked
                            className="accent-brand"
                        />
                        Kupon je odmah aktivan
                    </label>

                    <button
                        type="submit"
                        className="rounded-[4px] bg-brand px-5 py-2 text-sm font-medium text-foreground transition hover:bg-brand-light"
                    >
                        + Kreiraj kupon
                    </button>
                </div>
            </form>

            <div className="overflow-x-auto rounded-[4px] border border-border/15 bg-surface">
                <table className="w-full border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-border/15 bg-surface-2/60 text-xs uppercase tracking-wider text-foreground/60">
                            <th className="px-4 py-3">Kod</th>
                            <th className="px-4 py-3">Popust</th>
                            <th className="px-4 py-3">Min. porudžbina</th>
                            <th className="px-4 py-3">Iskorišćeno</th>
                            <th className="px-4 py-3">Važi do</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Akcije</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/10">
                        {(coupons ?? []).map((coupon) => (
                            <tr key={coupon.id} className="hover:bg-surface-2/40">
                                <td className="px-4 py-3 font-semibold text-foreground">
                                    {coupon.code}
                                </td>
                                <td className="px-4 py-3 text-foreground/90">
                                    {coupon.discount_type === 'percent'
                                        ? `${coupon.discount_value}%`
                                        : formatPrice(coupon.discount_value)}
                                </td>
                                <td className="px-4 py-3 text-foreground/75">
                                    {formatPrice(coupon.min_order_amount)}
                                </td>
                                <td className="px-4 py-3 text-foreground/80">
                                    {coupon.used_count} / {coupon.max_uses ?? '∞'}
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground/75">
                                    {formatDate(coupon.valid_until)}
                                </td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`rounded-[4px] px-2.5 py-0.5 text-xs font-medium ${coupon.is_active
                                                ? 'bg-success/20 text-foreground'
                                                : 'bg-surface-2 text-foreground/60'
                                            }`}
                                    >
                                        {coupon.is_active ? 'Aktivan' : 'Neaktivan'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-2">
                                        <form
                                            action={toggleCouponActiveAction.bind(
                                                null,
                                                coupon.id,
                                                !coupon.is_active
                                            )}
                                        >
                                            <button
                                                type="submit"
                                                className="rounded-[4px] border border-border/25 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-2"
                                            >
                                                {coupon.is_active ? 'Deaktiviraj' : 'Aktiviraj'}
                                            </button>
                                        </form>

                                        <form action={deleteCouponAction.bind(null, coupon.id)}>
                                            <button
                                                type="submit"
                                                className="rounded-[4px] border border-danger/50 bg-danger/15 px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-danger"
                                            >
                                                Obriši
                                            </button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}