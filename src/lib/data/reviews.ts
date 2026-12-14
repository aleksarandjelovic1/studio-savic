import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

export type ReviewRow = Database['public']['Tables']['reviews']['Row'];

export type ReviewWithAuthor = ReviewRow & {
    author_name: string;
    author_avatar: string | null;
};

export async function getProductReviews(
    productId: string
): Promise<ReviewWithAuthor[]> {
    const supabase = await createClient();

    const { data: reviews, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .eq('is_hidden', false)
        .order('created_at', { ascending: false });

    if (error || !reviews || reviews.length === 0) {
        return [];
    }

    const userIds = Array.from(new Set(reviews.map((r) => r.user_id)));

    const admin = createAdminClient();
    const { data: profiles } = await admin
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', userIds);

    const profileMap = new Map(
        (profiles ?? []).map((p) => [p.id, p])
    );

    return reviews.map((review) => {
        const author = profileMap.get(review.user_id);
        const cleanName = author?.full_name?.trim();
        return {
            ...review,
            author_name: cleanName && cleanName.length > 0 ? cleanName : 'Kupac salona',
            author_avatar: author?.avatar_url ?? null,
        };
    });
}

export async function hasVerifiedPurchase(
    userId: string,
    productId: string
): Promise<boolean> {
    const admin = createAdminClient();

    const { data, error } = await admin
        .from('orders')
        .select('id, order_items!inner(product_id)')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .eq('order_items.product_id', productId)
        .limit(1);

    if (error || !data) {
        return false;
    }

    return data.length > 0;
}