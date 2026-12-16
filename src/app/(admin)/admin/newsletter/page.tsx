import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';
import { deleteSubscriberAction } from './actions';

export const metadata: Metadata = {
    title: 'Newsletter pretplatnici | Admin — Savić Studio',
};

type SubscriberRow =
    Database['public']['Tables']['newsletter_subscribers']['Row'];
type SubscriberStatus = Database['public']['Enums']['subscriber_status'];

const SEGMENT_LABELS: Record<string, string> = {
    general: 'Opšte novosti i akcije',
    color_care: 'Nega farbane kose',
    pro_products: 'Profesionalni preparati',
    regular_visitors: 'Redovni posetioci',
};

const STATUS_LABELS: Record<SubscriberStatus, string> = {
    subscribed: 'Prijavljen',
    unsubscribed: 'Odjavljen',
    pending: 'Na čekanju',
};

function formatDateSerbian(iso: string): string {
    return new Intl.DateTimeFormat('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(iso));
}

export default async function AdminNewsletterPage() {
    await requireRole(['admin']);
    const admin = createAdminClient();

    const { data } = await admin
        .from('newsletter_subscribers')
        .select('*')
        .order('created_at', { ascending: false });

    const subscribers: SubscriberRow[] = data ?? [];

    const totalCount = subscribers.length;
    const activeCount = subscribers.filter(
        (s) => s.status === 'subscribed'
    ).length;
    const syncedCount = subscribers.filter((s) => s.brevo_synced).length;
    const unsyncedCount = totalCount - syncedCount;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                    Newsletter pretplatnici
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Pregled prijavljenih kontakata, ciljnih segmenata i statusa
                    sinhronizacije sa Brevo CRM servisom.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[4px] border border-border/15 bg-surface p-4">
                    <p className="text-xs uppercase tracking-wider text-foreground/60">
                        Ukupno kontakata
                    </p>
                    <p className="mt-2 font-display text-2xl font-medium text-foreground">
                        {totalCount}
                    </p>
                </div>

                <div className="rounded-[4px] border border-border/15 bg-surface p-4">
                    <p className="text-xs uppercase tracking-wider text-foreground/60">
                        Aktivni pretplatnici
                    </p>
                    <p className="mt-2 font-display text-2xl font-medium text-success">
                        {activeCount}
                    </p>
                </div>

                <div className="rounded-[4px] border border-border/15 bg-surface p-4">
                    <p className="text-xs uppercase tracking-wider text-foreground/60">
                        Sinhronizovano (Brevo)
                    </p>
                    <p className="mt-2 font-display text-2xl font-medium text-star">
                        {syncedCount}
                    </p>
                </div>

                <div className="rounded-[4px] border border-border/15 bg-surface p-4">
                    <p className="text-xs uppercase tracking-wider text-foreground/60">
                        Čeka sinhronizaciju
                    </p>
                    <p className="mt-2 font-display text-2xl font-medium text-foreground">
                        {unsyncedCount}
                    </p>
                </div>
            </div>

            {subscribers.length === 0 ? (
                <div className="rounded-[4px] border border-border/15 bg-surface p-8 text-center">
                    <p className="text-sm text-foreground/75">
                        Trenutno nema prijavljenih newsletter pretplatnika u bazi podataka.
                    </p>
                    <p className="mt-1 text-xs text-foreground/55">
                        Novi kontakti se automatski upisuju putem forme na početnoj
                        stranici (<code className="text-foreground/80">POST /api/newsletter</code>).
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-[4px] border border-border/15 bg-surface">
                    <table className="w-full border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border/15 bg-surface-2 text-xs uppercase tracking-wider text-foreground/65">
                                <th className="px-4 py-3 font-medium">Pretplatnik</th>
                                <th className="px-4 py-3 font-medium">Ciljne grupe</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Brevo CRM</th>
                                <th className="px-4 py-3 font-medium">Saglasnost</th>
                                <th className="px-4 py-3 font-medium">Datum prijave</th>
                                <th className="px-4 py-3 text-right font-medium">Akcija</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/10">
                            {subscribers.map((sub) => {
                                const deleteAction = deleteSubscriberAction.bind(null, sub.id);

                                return (
                                    <tr
                                        key={sub.id}
                                        className="transition hover:bg-surface-2/60"
                                    >
                                        <td className="px-4 py-3.5">
                                            <p className="font-medium text-foreground">{sub.email}</p>
                                            {sub.full_name && (
                                                <p className="text-xs text-foreground/60">
                                                    {sub.full_name}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <div className="flex flex-wrap gap-1.5">
                                                {sub.segments.map((seg) => (
                                                    <span
                                                        key={`${sub.id}-${seg}`}
                                                        className="rounded-[4px] border border-border/20 bg-background px-2 py-0.5 text-xs text-foreground/85"
                                                    >
                                                        {SEGMENT_LABELS[seg] ?? seg}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <span
                                                className={`inline-block rounded-[4px] border px-2.5 py-0.5 text-xs font-medium ${sub.status === 'subscribed'
                                                    ? 'border-success/50 bg-success/15 text-foreground'
                                                    : sub.status === 'unsubscribed'
                                                        ? 'border-danger/50 bg-danger/15 text-foreground'
                                                        : 'border-border/25 bg-surface-2 text-foreground/80'
                                                    }`}
                                            >
                                                {STATUS_LABELS[sub.status]}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            {sub.brevo_synced ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-star/40 bg-star/15 px-2.5 py-0.5 text-xs font-medium text-foreground">
                                                    Sinhronizovan
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-border/25 bg-surface-2 px-2.5 py-0.5 text-xs text-foreground/70">
                                                    Lokalno (nije sinhronizovan)
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5 text-xs text-foreground/80">
                                            {sub.consent_given ? 'Da' : 'Ne'}
                                        </td>

                                        <td className="px-4 py-3.5 text-xs text-foreground/70">
                                            {formatDateSerbian(sub.created_at)}
                                        </td>

                                        <td className="px-4 py-3.5 text-right">
                                            <form action={deleteAction}>
                                                <button
                                                    type="submit"
                                                    className="rounded-[4px] border border-danger/50 bg-danger/15 px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-danger"
                                                >
                                                    Ukloni
                                                </button>
                                            </form>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}