import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
    title: 'Moje porudžbine | Savić Studio',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
    pending: 'Na čekanju',
    paid: 'Plaćeno',
    processing: 'U obradi',
    completed: 'Završeno',
    cancelled: 'Otkazano',
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
    unpaid: 'Neplaćeno',
    paid: 'Plaćeno',
    failed: 'Neuspelo plaćanje',
};

function formatPrice(value: number | string): string {
    return `${new Intl.NumberFormat('sr-RS').format(Number(value))} RSD`;
}

function formatDate(dateString: string): string {
    return new Intl.DateTimeFormat('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date(dateString));
}

export default async function AccountOrdersPage() {
    const { user } = await requireUser();
    const supabase = await createClient();

    const { data: orders } = await supabase
        .from('orders')
        .select(
            'id, order_number, status, payment_method, payment_status, delivery_method, total, created_at'
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    return (
        <div className="rounded-[4px] border border-border/15 bg-surface p-6">
            <div className="mb-6 border-b border-border/15 pb-4">
                <h1 className="font-display text-2xl font-medium text-foreground">
                    Moje porudžbine
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Pregled svih vaših porudžbina i njihovih trenutnih statusa.
                </p>
            </div>

            {!orders || orders.length === 0 ? (
                <div className="rounded-[4px] border border-border/15 bg-background p-8 text-center">
                    <p className="text-sm text-foreground/70">
                        Još uvek nemate nijednu evidentiranu porudžbinu.
                    </p>
                    <Link
                        href="/proizvodi"
                        className="mt-4 inline-block rounded-[4px] bg-brand px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-brand-light"
                    >
                        Istraži preparate
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    {orders.map((order) => (
                        <div
                            key={order.id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-border/15 bg-background p-4"
                        >
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="font-display text-base font-medium text-foreground">
                                        {order.order_number}
                                    </span>
                                    <span className="rounded-[4px] bg-surface-2 px-2.5 py-0.5 text-xs text-foreground/90">
                                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                                    </span>
                                    <span className="rounded-[4px] border border-border/20 px-2 py-0.5 text-xs text-foreground/70">
                                        {PAYMENT_STATUS_LABELS[order.payment_status] ??
                                            order.payment_status}
                                    </span>
                                </div>
                                <p className="text-xs text-foreground/60">
                                    Datum: {formatDate(order.created_at)} ·{' '}
                                    {order.delivery_method === 'pickup'
                                        ? 'Preuzimanje u salonu'
                                        : 'Kurirska dostava'}
                                </p>
                            </div>

                            <div className="flex items-center gap-4">
                                <span className="text-sm font-semibold text-foreground">
                                    {formatPrice(order.total)}
                                </span>
                                <Link
                                    href={`/nalog/porudzbine/${order.id}`}
                                    className="rounded-[4px] border border-border/25 bg-surface px-3.5 py-2 text-xs font-medium text-foreground transition hover:bg-surface-2"
                                >
                                    Detalji
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}