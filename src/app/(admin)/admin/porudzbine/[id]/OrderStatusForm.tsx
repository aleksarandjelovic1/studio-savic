'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Database } from '@/types/database';

type OrderStatus = Database['public']['Enums']['order_status'];

interface OrderStatusFormProps {
    orderId: string;
    initialStatus: OrderStatus;
}

const STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
    { value: 'pending', label: 'Na čekanju (pending)' },
    { value: 'paid', label: 'Plaćeno (paid)' },
    { value: 'processing', label: 'U obradi (processing)' },
    { value: 'completed', label: 'Završeno (completed)' },
    { value: 'cancelled', label: 'Otkazano (cancelled)' },
];

export function OrderStatusForm({
    orderId,
    initialStatus,
}: OrderStatusFormProps) {
    const router = useRouter();
    const [status, setStatus] = useState<OrderStatus>(initialStatus);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSaving(true);
        setFeedback(null);

        const res = await fetch(`/api/admin/orders/${orderId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });

        const json = (await res.json()) as { error: string | null };
        setSaving(false);

        if (!res.ok || json.error) {
            setFeedback({
                type: 'error',
                text: json.error ?? 'Greška pri promeni statusa.',
            });
            return;
        }

        setFeedback({
            type: 'success',
            text: 'Status porudžbine je uspešno ažuriran.',
        });
        router.refresh();
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-[4px] border border-border/15 bg-background p-4"
        >
            <label
                htmlFor="order-status"
                className="mb-2 block text-xs font-medium uppercase tracking-wider text-foreground/60"
            >
                Promena statusa porudžbine
            </label>

            <div className="flex flex-wrap items-center gap-3">
                <select
                    id="order-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as OrderStatus)}
                    className="rounded-[4px] border border-border/25 bg-surface px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                >
                    {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>

                <button
                    type="submit"
                    disabled={saving || status === initialStatus}
                    className="rounded-[4px] bg-brand px-4 py-2 text-sm font-medium text-foreground transition hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? 'Čuvanje...' : 'Sačuvaj status'}
                </button>
            </div>

            {feedback && (
                <p
                    className={`mt-3 text-xs ${feedback.type === 'success' ? 'text-success' : 'text-danger'
                        }`}
                >
                    {feedback.text}
                </p>
            )}
        </form>
    );
}