'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

const updateRoleSchema = z.object({
    userId: z.string().uuid(),
    role: z.enum(['customer', 'staff', 'admin']),
});

export async function updateUserRoleAction(formData: FormData) {
    const { user } = await requireRole(['admin']);

    const parsed = updateRoleSchema.safeParse({
        userId: formData.get('userId'),
        role: formData.get('role'),
    });

    if (!parsed.success) {
        throw new Error('Neispravni podaci za promenu uloge.');
    }

    // Zaštita da administrator slučajno ne oduzme sebi admin ulogu
    if (parsed.data.userId === user.id && parsed.data.role !== 'admin') {
        throw new Error('Ne možete ukloniti administratorsku ulogu sopstvenom nalogu.');
    }

    const admin = createAdminClient();
    const { error } = await admin
        .from('profiles')
        .update({ role: parsed.data.role })
        .eq('id', parsed.data.userId);

    if (error) {
        throw new Error('Greška pri promeni uloge korisnika.');
    }

    revalidatePath('/admin/korisnici');
}