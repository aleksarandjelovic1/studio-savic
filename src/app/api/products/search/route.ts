import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') ?? '').trim();

    if (query.length > 100) {
        return NextResponse.json(
            { data: null, error: 'Upit za pretragu je predugačak.' },
            { status: 400 }
        );
    }

    const supabase = await createClient();

    const { data, error } = await supabase.rpc('search_products', {
        search_query: query,
    });

    if (error) {
        return NextResponse.json(
            { data: null, error: 'Greška pri pretrazi proizvoda.' },
            { status: 500 }
        );
    }

    const items = (data ?? []).map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        price: product.price,
        sale_price: product.sale_price,
        images: product.images,
    }));

    return NextResponse.json({ data: items, error: null });
}