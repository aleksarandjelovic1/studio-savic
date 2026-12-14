import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireApiUser } from '@/lib/auth/guards';
import { hasVerifiedPurchase } from '@/lib/data/reviews';

const createReviewSchema = z.object({
    productId: z.string().uuid('Neispravan identifikator proizvoda.'),
    rating: z
        .number()
        .int('Ocena mora biti ceo broj.')
        .min(1, 'Minimalna ocena je 1.')
        .max(5, 'Maksimalna ocena je 5.'),
    comment: z
        .string()
        .trim()
        .max(1000, 'Komentar može imati najviše 1000 karaktera.')
        .optional(),
});

export async function POST(request: Request) {
    const { auth, errorResponse } = await requireApiUser();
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

    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { data: null, error: parsed.error.issues[0]?.message ?? 'Neispravni podaci.' },
            { status: 400 }
        );
    }

    const { productId, rating, comment } = parsed.data;
    const supabase = await createClient();

    // Provera da li proizvod postoji i da li je aktivan
    const { data: product } = await supabase
        .from('products')
        .select('id')
        .eq('id', productId)
        .eq('is_active', true)
        .maybeSingle();

    if (!product) {
        return NextResponse.json(
            { data: null, error: 'Proizvod nije pronađen.' },
            { status: 404 }
        );
    }

    const verified = await hasVerifiedPurchase(auth.user.id, productId);

    const { data: review, error } = await supabase
        .from('reviews')
        .upsert(
            {
                product_id: productId,
                user_id: auth.user.id,
                rating,
                comment: comment && comment.length > 0 ? comment : null,
                is_verified_purchase: verified,
            },
            {
                onConflict: 'product_id,user_id',
            }
        )
        .select('*')
        .single();

    if (error) {
        return NextResponse.json(
            { data: null, error: 'Greška pri čuvanju recenzije.' },
            { status: 500 }
        );
    }

    return NextResponse.json({ data: review, error: null });
}