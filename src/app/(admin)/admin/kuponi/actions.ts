'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

const createCouponSchema = z.object({
    code: z
        .string()
        .trim()
        .min(2, 'Kod kupona mora imati najmanje 2 karaktera.')
        .max(30)
        .transform((val) => val.toUpperCase()),
    discount_type: z.enum(['percent', 'fixed']),
    discount_value: z.number().positive('Vrednost popusta mora biti veća od 0.'),
    min_order_amount: z.number().min(0).default(0),
    max_uses: z.number().int().positive().nullable().optional(),
    valid_until: z.string().nullable().optional(),
    is_active: z.boolean().default(true),
});

export async function createCouponAction(formData: FormData) {
    await requireRole(['admin']);

    const rawMaxUses = formData.get('max_uses');
    const rawValidUntil = formData.get('valid_until');

    const parsed = createCouponSchema.safeParse({
        code: formData.get('code'),
        discount_type: formData.get('discount_type'),
        discount_value: Number(formData.get('discount_value')),
        min_order_amount: Number(formData.get('min_order_amount') ?? 0),
        max_uses:
            rawMaxUses && String(rawMaxUses).trim().length > 0
                ? Number(rawMaxUses)
                : null,
        valid_until:
            rawValidUntil && String(rawValidUntil).trim().length > 0
                ? new Date(String(rawValidUntil)).toISOString()
                : null,
        is_active: formData.get('is_active') === 'on',
    });

    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Neispravni podaci kupona.');
    }

    if (
        parsed.data.discount_type === 'percent' &&
        parsed.data.discount_value > 100
    ) {
        throw new Error('Procentualni popust ne može biti veći od 100%.');
    }

    const admin = createAdminClient();
    const { error } = await admin.from('coupons').insert({
        code: parsed.data.code,
        discount_type: parsed.data.discount_type,
        discount_value: parsed.data.discount_value,
        min_order_amount: parsed.data.min_order_amount,
        max_uses: parsed.data.max_uses ?? null,
        valid_until: parsed.data.valid_until ?? null,
        is_active: parsed.data.is_active,
    });

    if (error) {
        throw new Error('Greška pri kreiranju kupona (proverite da li kod već postoji).');
    }

    revalidatePath('/admin/kuponi');
}

export async function toggleCouponActiveAction(
    couponId: string,
    nextActive: boolean
) {
    await requireRole(['admin']);

    const admin = createAdminClient();
    await admin
        .from('coupons')
        .update({ is_active: nextActive })
        .eq('id', couponId);

    revalidatePath('/admin/kuponi');
}

export async function deleteCouponAction(couponId: string) {
    await requireRole(['admin']);

    const admin = createAdminClient();
    await admin.from('coupons').delete().eq('id', couponId);

    revalidatePath('/admin/kuponi');
}