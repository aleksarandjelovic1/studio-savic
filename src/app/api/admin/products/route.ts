import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const createProductSchema = z
    .object({
        category_id: z.string().uuid('Izaberite validnu kategoriju.'),
        slug: z
            .string()
            .trim()
            .min(2, 'Slug mora imati najmanje 2 karaktera.')
            .max(120)
            .regex(
                slugRegex,
                'Slug može sadržati samo mala engleska slova, brojeve i crtice.'
            ),
        name: z.string().trim().min(2, 'Naziv proizvoda je obavezan.').max(160),
        short_description: z
            .string()
            .trim()
            .min(5, 'Kratak opis je obavezan.')
            .max(300),
        description: z
            .string()
            .trim()
            .min(10, 'Detaljan opis je obavezan.')
            .max(5000),
        price: z.number().min(0, 'Cena ne može biti negativna.'),
        sale_price: z.number().min(0).nullable().optional(),
        stock: z.number().int().min(0).default(10),
        brand: z.string().trim().min(1, 'Brend je obavezan.').max(100),
        hair_type: z.string().trim().max(100).nullable().optional(),
        size_label: z
            .string()
            .trim()
            .min(1, 'Oznaka pakovanja je obavezna.')
            .max(60),
        images: z.array(z.string().trim().min(1)).default([]),
        upsell_ids: z.array(z.string().uuid()).default([]),
        cross_sell_ids: z.array(z.string().uuid()).default([]),
        seo_title: z.string().trim().max(160).nullable().optional(),
        seo_description: z.string().trim().max(320).nullable().optional(),
        is_active: z.boolean().default(true),
    })
    .superRefine((val, ctx) => {
        if (
            val.sale_price !== null &&
            val.sale_price !== undefined &&
            val.sale_price >= val.price
        ) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['sale_price'],
                message: 'Akcijska cena mora biti manja od redovne cene.',
            });
        }
    });

export async function POST(request: Request) {
    const { errorResponse } = await requireApiRole(['staff', 'admin']);
    if (errorResponse) return errorResponse;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { data: null, error: 'Neispravan JSON format zahteva.' },
            { status: 400 }
        );
    }

    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                data: null,
                error: parsed.error.issues[0]?.message ?? 'Neispravni podaci proizvoda.',
            },
            { status: 400 }
        );
    }

    const input = parsed.data;
    const admin = createAdminClient();

    const { data: created, error } = await admin
        .from('products')
        .insert({
            category_id: input.category_id,
            slug: input.slug,
            name: input.name,
            short_description: input.short_description,
            description: input.description,
            price: input.price,
            sale_price: input.sale_price ?? null,
            stock: input.stock,
            brand: input.brand,
            hair_type:
                input.hair_type && input.hair_type.length > 0 ? input.hair_type : null,
            size_label: input.size_label,
            images: input.images,
            upsell_ids: Array.from(new Set(input.upsell_ids)),
            cross_sell_ids: Array.from(new Set(input.cross_sell_ids)),
            seo_title:
                input.seo_title && input.seo_title.length > 0 ? input.seo_title : null,
            seo_description:
                input.seo_description && input.seo_description.length > 0
                    ? input.seo_description
                    : null,
            is_active: input.is_active,
        })
        .select('*')
        .single();

    if (error) {
        if (error.code === '23505') {
            return NextResponse.json(
                { data: null, error: 'Proizvod sa ovim slug-om već postoji.' },
                { status: 409 }
            );
        }
        return NextResponse.json(
            { data: null, error: 'Greška pri kreiranju proizvoda.' },
            { status: 500 }
        );
    }

    return NextResponse.json({ data: created, error: null }, { status: 201 });
}