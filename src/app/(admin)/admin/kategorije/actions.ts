'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const categorySchema = z.object({
    name: z.string().trim().min(2, 'Naziv kategorije je obavezan.').max(100),
    slug: z
        .string()
        .trim()
        .min(2)
        .max(100)
        .regex(slugRegex, 'Slug može sadržati samo mala slova, brojeve i crtice.'),
    description: z.string().trim().max(500).optional().nullable(),
    sort_order: z.number().int().min(0).default(0),
    is_active: z.boolean().default(true),
});

export async function createCategoryAction(formData: FormData) {
    await requireRole(['staff', 'admin']);

    const parsed = categorySchema.safeParse({
        name: formData.get('name'),
        slug: formData.get('slug'),
        description: formData.get('description') || null,
        sort_order: Number(formData.get('sort_order') ?? 0),
        is_active: formData.get('is_active') === 'on',
    });

    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Neispravni podaci.');
    }

    const admin = createAdminClient();
    const { error } = await admin.from('categories').insert({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        sort_order: parsed.data.sort_order,
        is_active: parsed.data.is_active,
    });

    if (error) {
        throw new Error('Greška pri dodavanju kategorije (proverite jedinstvenost slug-a).');
    }

    revalidatePath('/admin/kategorije');
}

export async function toggleCategoryActiveAction(
    categoryId: string,
    nextActive: boolean
) {
    await requireRole(['staff', 'admin']);

    const admin = createAdminClient();
    await admin
        .from('categories')
        .update({ is_active: nextActive })
        .eq('id', categoryId);

    revalidatePath('/admin/kategorije');
}

export async function deleteCategoryAction(categoryId: string) {
    await requireRole(['admin']);

    const admin = createAdminClient();
    await admin.from('categories').delete().eq('id', categoryId);

    revalidatePath('/admin/kategorije');
}