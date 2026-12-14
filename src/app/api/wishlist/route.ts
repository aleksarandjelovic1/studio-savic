import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireApiUser } from '@/lib/auth/guards';

const toggleWishlistSchema = z.object({
    productId: z.string().uuid('Neispravan identifikator proizvoda.'),
});

export async function GET() {
    const { auth, errorResponse } = await requireApiUser();
    if (errorResponse) return errorResponse;

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('wishlist_items')
        .select('product_id')
        .eq('user_id', auth.user.id);

    if (error) {
        return NextResponse.json(
            { data: null, error: 'Greška pri učitavanju liste želja.' },
            { status: 500 }
        );
    }

    return NextResponse.json({
        data: { productIds: (data ?? []).map((item) => item.product_id) },
        error: null,
    });
}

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

    const parsed = toggleWishlistSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { data: null, error: parsed.error.issues[0]?.message ?? 'Neispravni podaci.' },
            { status: 400 }
        );
    }

    const { productId } = parsed.data;
    const supabase = await createClient();

    const { data: existing } = await supabase
        .from('wishlist_items')
        .select('product_id')
        .eq('user_id', auth.user.id)
        .eq('product_id', productId)
        .maybeSingle();

    if (existing) {
        const { error: deleteError } = await supabase
            .from('wishlist_items')
            .delete()
            .eq('user_id', auth.user.id)
            .eq('product_id', productId);

        if (deleteError) {
            return NextResponse.json(
                { data: null, error: 'Greška pri uklanjanju proizvoda sa liste želja.' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            data: { wishlisted: false, productId },
            error: null,
        });
    }

    const { error: insertError } = await supabase
        .from('wishlist_items')
        .insert({
            user_id: auth.user.id,
            product_id: productId,
        });

    if (insertError) {
        return NextResponse.json(
            { data: null, error: 'Greška pri dodavanju proizvoda na listu želja.' },
            { status: 500 }
        );
    }

    return NextResponse.json({
        data: { wishlisted: true, productId },
        error: null,
    });
}