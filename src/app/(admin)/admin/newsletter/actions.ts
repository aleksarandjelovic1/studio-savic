'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

export async function deleteSubscriberAction(subscriberId: string) {
    await requireRole(['admin']);

    const admin = createAdminClient();
    await admin
        .from('newsletter_subscribers')
        .delete()
        .eq('id', subscriberId);

    revalidatePath('/admin/newsletter');
}