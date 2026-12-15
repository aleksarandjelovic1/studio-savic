'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Database } from '@/types/database';

type OrderRow = Database['public']['Tables']['orders']['Row'];

interface OrdersTableProps {
    orders: OrderRow[];
}

const STATUS_LABELS: Record<OrderRow['status'], string> = {
    pending: 'Na čekanju',
    paid: 'Plaćeno',
    processing: 'U obradi',
    completed: 'Završeno',
    cancelled: 'Otkazano',
};

const PAYMENT_LABELS: Record<OrderRow['payment_status'], string> = {
    unpaid: 'Neplaćeno',
    paid: 'Plaćeno',
    failed: 'Neuspelo',
};

function formatPrice(value: number | string): string {
    return `${new Intl.NumberFormat('sr-RS').format(Number(value))} RSD`;
}

function formatDate(dateString: string): string {
    return new Intl.DateTimeFormat('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(dateString));
}

export function OrdersTable({ orders }: OrdersTableProps) {
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const filteredOrders =
        statusFilter === 'all'
            ? orders
            : orders.filter((order) => order.status === statusFilter);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                    {[
                        { value: 'all', label: `Sve (${orders.length})` },
                        { value: 'pending', label: 'Na čekanju' },
                        { value: 'paid', label: 'Plaćeno' },
                        { value: 'processing', label: 'U obradi' },
                        { value: 'completed', label: 'Završeno' },
                        { value: 'cancelled', label: 'Otkazano' },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => setStatusFilter(tab.value)}
                            className={`rounded-[4px] px-3 py-1.5 text-xs font-medium transition ${statusFilter === tab.value
                                    ? 'bg-brand text-foreground'
                                    : 'border border-border/20 bg-surface text-foreground/80 hover:bg-surface-2'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="overflow-x-auto rounded-[4px] border border-border/15 bg-surface">
                <table className="w-full border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-border/15 bg-surface-2/60 text-xs uppercase tracking-wider text-foreground/60">
                            <th className="px-4 py-3">Broj</th>
                            <th className="px-4 py-3">Kupac</th>
                            <th className="px-4 py-3">Datum</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Plaćanje</th>
                            <th className="px-4 py-3 text-right">Ukupno</th>
                            <th className="px-4 py-3 text-right">Akcija</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/10">
                        {filteredOrders.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-4 py-8 text-center text-sm text-foreground/60"
                                >
                                    Nema porudžbina za izabrani filter.
                                </td>
                            </tr>
                        ) : (
                            filteredOrders.map((order) => (
                                <tr
                                    key={order.id}
                                    className="transition hover:bg-surface-2/40"
                                >
                                    <td className="px-4 py-3 font-medium text-foreground">
                                        {order.order_number}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-foreground">
                                            {order.customer_name}
                                        </div>
                                        <div className="text-xs text-foreground/60">
                                            {order.customer_phone}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-foreground/75">
                                        {formatDate(order.created_at)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="rounded-[4px] bg-surface-2 px-2.5 py-1 text-xs font-medium text-foreground">
                                            {STATUS_LABELS[order.status]}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-foreground/80">
                                        {order.payment_method === 'card' ? 'Kartica' : 'Pouzećem'} ·{' '}
                                        {PAYMENT_LABELS[order.payment_status]}
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-foreground">
                                        {formatPrice(order.total)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Link
                                            href={`/admin/porudzbine/${order.id}`}
                                            className="rounded-[4px] border border-border/25 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-2"
                                        >
                                            Otvori
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}