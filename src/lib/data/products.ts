import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

export type ProductRow = Database['public']['Tables']['products']['Row'];
export type CategoryRow = Database['public']['Tables']['categories']['Row'];

export type ProductWithCategory = ProductRow & {
    categories: Pick<CategoryRow, 'id' | 'slug' | 'name'> | null;
};

export type ProductSortOption =
    | 'featured'
    | 'price_asc'
    | 'price_desc'
    | 'rating_desc'
    | 'newest';

export interface ProductFilterParams {
    categorySlug?: string;
    brand?: string;
    hairType?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    onSale?: boolean;
    sort?: ProductSortOption;
}

export async function getActiveCategories(): Promise<CategoryRow[]> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

    if (error) {
        throw new Error(`Greška pri učitavanju kategorija: ${error.message}`);
    }

    return data ?? [];
}

export async function getCategoryBySlug(slug: string): Promise<CategoryRow | null> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

    if (error || !data) {
        return null;
    }

    return data;
}

export async function getFilteredProducts(
    filters: ProductFilterParams = {}
): Promise<ProductWithCategory[]> {
    const supabase = await createClient();

    let categoryId: string | undefined;
    if (filters.categorySlug) {
        const category = await getCategoryBySlug(filters.categorySlug);
        if (!category) {
            return [];
        }
        categoryId = category.id;
    }

    let query = supabase
        .from('products')
        .select('*, categories(id, slug, name)')
        .eq('is_active', true);

    if (categoryId) {
        query = query.eq('category_id', categoryId);
    }

    if (filters.brand) {
        query = query.eq('brand', filters.brand);
    }

    if (filters.hairType) {
        query = query.eq('hair_type', filters.hairType);
    }

    if (typeof filters.minRating === 'number' && filters.minRating > 0) {
        query = query.gte('avg_rating', filters.minRating);
    }

    if (filters.onSale) {
        query = query.not('sale_price', 'is', null);
    }

    switch (filters.sort) {
        case 'price_asc':
            query = query.order('price', { ascending: true });
            break;
        case 'price_desc':
            query = query.order('price', { ascending: false });
            break;
        case 'rating_desc':
            query = query.order('avg_rating', { ascending: false });
            break;
        case 'newest':
            query = query.order('created_at', { ascending: false });
            break;
        default:
            query = query.order('created_at', { ascending: true });
            break;
    }

    const { data, error } = await query;

    if (error) {
        throw new Error(`Greška pri učitavanju proizvoda: ${error.message}`);
    }

    let results = (data ?? []) as ProductWithCategory[];

    if (typeof filters.minPrice === 'number') {
        results = results.filter((p) => (p.sale_price ?? p.price) >= filters.minPrice!);
    }

    if (typeof filters.maxPrice === 'number') {
        results = results.filter((p) => (p.sale_price ?? p.price) <= filters.maxPrice!);
    }

    if (filters.sort === 'price_asc') {
        results.sort((a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price));
    } else if (filters.sort === 'price_desc') {
        results.sort((a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price));
    }

    return results;
}

export async function getProductBySlug(
    slug: string
): Promise<ProductWithCategory | null> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('products')
        .select('*, categories(id, slug, name)')
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

    if (error || !data) {
        return null;
    }

    return data as ProductWithCategory;
}

export async function getRelatedProducts(
    upsellIds: string[],
    crossSellIds: string[]
): Promise<{
    upsellProducts: ProductRow[];
    crossSellProducts: ProductRow[];
}> {
    const uniqueIds = Array.from(new Set([...upsellIds, ...crossSellIds]));

    if (uniqueIds.length === 0) {
        return { upsellProducts: [], crossSellProducts: [] };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('products')
        .select('*')
        .in('id', uniqueIds)
        .eq('is_active', true);

    if (error || !data) {
        return { upsellProducts: [], crossSellProducts: [] };
    }

    const productMap = new Map(data.map((item) => [item.id, item]));

    const upsellProducts = upsellIds
        .map((id) => productMap.get(id))
        .filter((item): item is ProductRow => Boolean(item));

    const crossSellProducts = crossSellIds
        .map((id) => productMap.get(id))
        .filter((item): item is ProductRow => Boolean(item));

    return { upsellProducts, crossSellProducts };
}