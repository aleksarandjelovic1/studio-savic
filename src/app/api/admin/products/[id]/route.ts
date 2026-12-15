import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

type ProductUpdate = Database['public']['Tables']['products']['Update'];

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidSchema = z.string().uuid('Neispravan identifikator proizvoda.');

const updateProductSchema = z.object({
    category_id: z.string().uuid('Izaberite validnu kategoriju.').optional(),
    slug: z
        .string()
        .trim()
        .min(2)
        .max(120)
        .regex(
            slugRegex,
            'Slug može sadržati samo mala engleska slova, brojeve i crtice.'
        )
        .optional(),
    name: z.string().trim().min(2).max(160).optional(),
    short_description: z.string().trim().min(5).max(300).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    price: z.number().min(0).optional(),
    sale_price: z.number().min(0).nullable().optional(),
    stock: z.number().int().min(0).optional(),
    brand: z.string().trim().min(1).max(100).optional(),
    hair_type: z.string().trim().max(100).nullable().optional(),
    size_label: z.string().trim().min(1).max(60).optional(),
    images: z.array(z.string().trim().min(1)).optional(),
    upsell_ids: z.array(z.string().uuid()).optional(),
    cross_sell_ids: z.array(z.string().uuid()).optional(),
    seo_title: z.string().trim().max(160).nullable().optional(),
    seo_description: z.string().trim().max(320).nullable().optional(),
    is_active: z.boolean().optional(),
});

interface RouteContext {
    params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
    const { errorResponse } = await requireApiRole(['staff', 'admin']);
    if (errorResponse) return errorResponse;

    const { id } = await context.params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) {
        return NextResponse.json(
            { data: null, error: 'Neispravan identifikator proizvoda.' },
            { status: 400 }
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { data: null, error: 'Neispravan JSON format zahteva.' },
            { status: 400 }
        );
    }

    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                data: null,
                error: parsed.error.issues[0]?.message ?? 'Neispravni podaci.',
            },
            { status: 400 }
        );
    }

    const admin = createAdminClient();

    const { data: existing, error: fetchError } = await admin
        .from('products')
        .select('id, price, sale_price')
        .eq('id', parsedId.data)
        .maybeSingle();

    if (fetchError || !existing) {
        return NextResponse.json(
            { data: null, error: 'Proizvod nije pronađen.' },
            { status: 404 }
        );
    }

    const input = parsed.data;
    const effectivePrice = input.price ?? Number(existing.price);
    const effectiveSalePrice =
        input.sale_price !== undefined
            ? input.sale_price
            : existing.sale_price !== null
                ? Number(existing.sale_price)
                : null;

    if (effectiveSalePrice !== null && effectiveSalePrice >= effectivePrice) {
        return NextResponse.json(
            {
                data: null,
                error: 'Akcijska cena mora biti manja od redovne cene.',
            },
            { status: 400 }
        );
    }

    const updatePayload: ProductUpdate = { ...input };

    if (input.upsell_ids !== undefined) {
        updatePayload.upsell_ids = Array.from(
            new Set(input.upsell_ids.filter((uid) => uid !== parsedId.data))
        );
    }

    if (input.cross_sell_ids !== undefined) {
        updatePayload.cross_sell_ids = Array.from(
            new Set(input.cross_sell_ids.filter((cid) => cid !== parsedId.data))
        );
    }

    if (input.hair_type !== undefined) {
        updatePayload.hair_type =
            input.hair_type && input.hair_type.length > 0 ? input.hair_type : null;
    }

    if (input.seo_title !== undefined) {
        updatePayload.seo_title =
            input.seo_title && input.seo_title.length > 0 ? input.seo_title : null;
    }

    if (input.seo_description !== undefined) {
        updatePayload.seo_description =
            input.seo_description && input.seo_description.length > 0
                ? input.seo_description
                : null;
    }

    const { data: updated, error: updateError } = await admin
        .from('products')
        .update(updatePayload)
        .eq('id', parsedId.data)
        .select('*')
        .single();

    if (updateError) {
        if (updateError.code === '23505') {
            return NextResponse.json(
                { data: null, error: 'Proizvod sa ovim slug-om već postoji.' },
                { status: 409 }
            );
        }
        return NextResponse.json(
            { data: null, error: 'Greška pri ažuriranju proizvoda.' },
            { status: 500 }
        );
    }

    return NextResponse.json({ data: updated, error: null });
}

export async function DELETE(_request: Request, context: RouteContext) {
    const { errorResponse } = await requireApiRole(['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await context.params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) {
        return NextResponse.json(
            { data: null, error: 'Neispravan identifikator proizvoda.' },
            { status: 400 }
        );
    }

    const admin = createAdminClient();
    const { error } = await admin
        .from('products')
        .delete()
        .eq('id', parsedId.data);

    if (error) {
        return NextResponse.json(
            { data: null, error: 'Greška pri trajnom brisanju proizvoda.' },
            { status: 500 }
        );
    }

    return NextResponse.json({ data: { deleted: true, id: parsedId.data }, error: null });
}