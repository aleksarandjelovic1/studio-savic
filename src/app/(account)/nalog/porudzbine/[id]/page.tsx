import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
    title: 'Detalj porudžbine | Savić Studio',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
    pending: 'Na čekanju',
    paid: 'Plaćeno',
    processing: 'U obradi',
    completed: 'Završeno',
    cancelled: 'Otkazano',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
    card: 'Platna kartica',
    cod: 'Pouzećem / u salonu',
};

function formatPrice(value: number | string): string {
    return `${new Intl.NumberFormat('sr-RS').format(Number(value))} RSD`;
}

interface OrderDetailPageProps {
    params: Promise<{ id: string }>;
}

export default async function AccountOrderDetailPage({
    params,
}: OrderDetailPageProps) {
    const { id } = await params;
    const { user } = await requireUser();
    const supabase = await createClient();

    const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .maybeSingle();

    if (!order) {
        notFound();
    }

    const { data: items } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', order.id);

    const address =
        order.shipping_address && typeof order.shipping_address === 'object'
            ? (order.shipping_address as Record<string, string>)
            : null;

    const canRetryCardPayment =
        order.payment_method === 'card' &&
        order.payment_status !== 'paid' &&
        order.status !== 'cancelled';

    return (
        <div className="space-y-6 rounded-[4px] border border-border/15 bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/15 pb-4">
                <div>
                    <Link
                        href="/nalog/porudzbine"
                        className="text-xs text-foreground/60 transition hover:text-foreground"
                    >
                        ← Nazad na sve porudžbine
                    </Link>
                    <h1 className="mt-1 font-display text-2xl font-medium text-foreground">
                        Porudžbina {order.order_number}
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <span className="rounded-[4px] bg-surface-2 px-3 py-1 text-xs font-medium text-foreground">
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </span>
                    {canRetryCardPayment && (
                        <Link
                            href={`/checkout/placanje/${order.id}`}
                            className="rounded-[4px] bg-brand px-4 py-2 text-xs font-medium text-foreground transition hover:bg-brand-light"
                        >
                            Završi plaćanje
                        </Link>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[4px] border border-border/15 bg-background p-4 text-sm">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/50">
                        Podaci kupca i dostava
                    </p>
                    <p className="font-medium text-foreground">{order.customer_name}</p>
                    <p className="text-foreground/75">{order.customer_phone}</p>
                    <p className="text-foreground/75">{order.customer_email}</p>
                    <p className="mt-2 text-foreground/80">
                        Način preuzimanja:{' '}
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
                </div>

                <div className="rounded-[4px] border border-border/15 bg-background p-4 text-sm">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/50">
                        Plaćanje i napomena
                    </p>
                    <p className="text-foreground/80">
                        Metod plaćanja:{' '}
                        <span className="font-medium text-foreground">
                            {PAYMENT_METHOD_LABELS[order.payment_method] ??
                                order.payment_method}
                        </span>
                    </p>
                    <p className="mt-1 text-foreground/80">
                        Status uplate:{' '}
                        <span className="font-medium text-foreground">
                            {order.payment_status === 'paid'
                                ? 'Plaćeno'
                                : order.payment_status === 'failed'
                                    ? 'Neuspelo'
                                    : 'Na čekanju'}
                        </span>
                    </p>
                    {order.coupon_code && (
                        <p className="mt-1 text-foreground/80">
                            Primenjen kupon:{' '}
                            <span className="font-medium text-foreground">
                                {order.coupon_code}
                            </span>
                        </p>
                    )}
                    {order.notes && (
                        <p className="mt-2 text-xs text-foreground/70">
                            Napomena: {order.notes}
                        </p>
                    )}
                </div>
            </div>

            <div>
                <h2 className="mb-3 font-display text-lg font-medium text-foreground">
                    Stavke porudžbine
                </h2>
                <div className="divide-y divide-border/15 rounded-[4px] border border-border/15 bg-background">
                    {(items ?? []).map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 p-4 text-sm"
                        >
                            <div>
                                <p className="font-medium text-foreground">
                                    {item.product_name}
                                </p>
                                <p className="text-xs text-foreground/60">
                                    {item.quantity} × {formatPrice(item.unit_price)}
                                </p>
                            </div>
                            <span className="font-medium text-foreground">
                                {formatPrice(item.line_total)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="ml-auto max-w-xs space-y-2 rounded-[4px] border border-border/15 bg-background p-4 text-sm">
                <div className="flex justify-between text-foreground/75">
                    <span>Osnovica:</span>
                    <span>{formatPrice(order.subtotal)}</span>
                </div>
                {Number(order.discount_total) > 0 && (
                    <div className="flex justify-between text-success">
                        <span>Popust:</span>
                        <span>-{formatPrice(order.discount_total)}</span>
                    </div>
                )}
                <div className="flex justify-between text-foreground/75">
                    <span>Dostava:</span>
                    <span>
                        {Number(order.shipping_total) === 0
                            ? 'Besplatno'
                            : formatPrice(order.shipping_total)}
                    </span>
                </div>
                <div className="flex justify-between border-t border-border/15 pt-2 text-base font-semibold text-foreground">
                    <span>Ukupno:</span>
                    <span>{formatPrice(order.total)}</span>
                </div>
            </div>
        </div>
    );
}