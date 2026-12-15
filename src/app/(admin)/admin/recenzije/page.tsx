import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import {
    deleteReviewAction,
    toggleReviewVisibilityAction,
} from './actions';

export const metadata: Metadata = {
    title: 'Recenzije | Admin — Savić Studio',
};

function formatDate(dateString: string): string {
    return new Intl.DateTimeFormat('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date(dateString));
}

export default async function AdminReviewsPage() {
    await requireRole(['staff', 'admin']);
    const admin = createAdminClient();

    const { data: reviews } = await admin
        .from('reviews')
        .select('*, products(name), profiles(full_name)')
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                    Moderacija recenzija
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Pregled ocena kupaca, sakrivanje neprimerenih komentara i brisanje.
                </p>
            </div>

            {!reviews || reviews.length === 0 ? (
                <div className="rounded-[4px] border border-border/15 bg-surface p-8 text-center text-sm text-foreground/70">
                    Trenutno nema evidentiranih recenzija.
                </div>
            ) : (
                <div className="space-y-3">
                    {reviews.map((review) => (
                        <div
                            key={review.id}
                            className="flex flex-wrap items-start justify-between gap-4 rounded-[4px] border border-border/15 bg-surface p-4"
                        >
                            <div className="max-w-2xl space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="font-medium text-foreground">
                                        {review.products?.name ?? 'Proizvod'}
                                    </span>
                                    <span className="text-xs font-semibold text-star">
                                        {'★'.repeat(review.rating)}
                                        {'☆'.repeat(5 - review.rating)} ({review.rating}/5)
                                    </span>
                                    {review.is_verified_purchase && (
                                        <span className="rounded-[4px] bg-success/20 px-2 py-0.5 text-xs text-foreground">
                                            Verifikovana kupovina
                                        </span>
                                    )}
                                    {review.is_hidden && (
                                        <span className="rounded-[4px] bg-danger/20 px-2 py-0.5 text-xs text-foreground">
                                            Sakrivena
                                        </span>
                                    )}
                                </div>

                                <p className="text-xs text-foreground/60">
                                    Autor: {review.profiles?.full_name?.trim() || 'Kupac'} ·{' '}
                                    {formatDate(review.created_at)}
                                </p>

                                {review.comment && (
                                    <p className="text-sm text-foreground/90">{review.comment}</p>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <form
                                    action={toggleReviewVisibilityAction.bind(
                                        null,
                                        review.id,
                                        !review.is_hidden
                                    )}
                                >
                                    <button
                                        type="submit"
                                        className="rounded-[4px] border border-border/25 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-2"
                                    >
                                        {review.is_hidden ? 'Prikaži' : 'Sakrij'}
                                    </button>
                                </form>

                                <form action={deleteReviewAction.bind(null, review.id)}>
                                    <button
                                        type="submit"
                                        className="rounded-[4px] border border-danger/50 bg-danger/15 px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-danger"
                                    >
                                        Obriši
                                    </button>
                                </form>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}