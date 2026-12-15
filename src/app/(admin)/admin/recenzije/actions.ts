'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

export async function toggleReviewVisibilityAction(
    reviewId: string,
    nextHidden: boolean
) {
    await requireRole(['staff', 'admin']);

    const admin = createAdminClient();
    await admin
        .from('reviews')
        .update({ is_hidden: nextHidden })
        .eq('id', reviewId);

    revalidatePath('/admin/recenzije');
}

export async function deleteReviewAction(reviewId: string) {
    await requireRole(['staff', 'admin']);

    const admin = createAdminClient();
    await admin.from('reviews').delete().eq('id', reviewId);

    revalidatePath('/admin/recenzije');
}