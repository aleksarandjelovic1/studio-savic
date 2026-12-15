import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { RemoveWishlistButton } from './RemoveWishlistButton';

export const metadata: Metadata = {
    title: 'Lista želja | Savić Studio',
};

function formatPrice(value: number | string): string {
    return `${new Intl.NumberFormat('sr-RS').format(Number(value))} RSD`;
}

export default async function AccountWishlistPage() {
    const { user } = await requireUser();
    const supabase = await createClient();

    const { data: wishlistRows } = await supabase
        .from('wishlist_items')
        .select(
            'product_id, created_at, products(id, slug, name, brand, size_label, price, sale_price, is_active)'
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    const items = (wishlistRows ?? [])
        .map((row) => row.products)
        .filter((p): p is NonNullable<typeof p> => p !== null && p.is_active);

    return (
        <div className="rounded-[4px] border border-border/15 bg-surface p-6">
            <div className="mb-6 border-b border-border/15 pb-4">
                <h1 className="font-display text-2xl font-medium text-foreground">
                    Lista želja
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Preparati koje ste sačuvali za kasniju kupovinu.
                </p>
            </div>

            {items.length === 0 ? (
                <div className="rounded-[4px] border border-border/15 bg-background p-8 text-center">
                    <p className="text-sm text-foreground/70">
                        Vaša lista želja je trenutno prazna.
                    </p>
                    <Link
                        href="/proizvodi"
                        className="mt-4 inline-block rounded-[4px] bg-brand px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-brand-light"
                    >
                        Pregledaj katalog
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {items.map((product) => {
                        const hasSale = product.sale_price !== null;
                        return (
                            <div
                                key={product.id}
                                className="flex flex-col justify-between gap-4 rounded-[4px] border border-border/15 bg-background p-4"
                            >
                                <div>
                                    <p className="text-xs uppercase tracking-wider text-foreground/50">
                                        {product.brand} · {product.size_label}
                                    </p>
                                    <Link
                                        href={`/proizvodi/${product.slug}`}
                                        className="mt-1 block font-display text-lg font-medium text-foreground transition hover:text-brand-light"
                                    >
                                        {product.name}
                                    </Link>
                                    <div className="mt-2 flex items-baseline gap-2">
                                        <span className="text-sm font-semibold text-foreground">
                                            {formatPrice(
                                                hasSale ? product.sale_price! : product.price
                                            )}
                                        </span>
                                        {hasSale && (
                                            <span className="text-xs text-foreground/50 line-through">
                                                {formatPrice(product.price)}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-border/15 pt-3">
                                    <Link
                                        href={`/proizvodi/${product.slug}`}
                                        className="rounded-[4px] bg-brand px-3.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-brand-light"
                                    >
                                        Pogledaj proizvod
                                    </Link>
                                    <RemoveWishlistButton productId={product.id} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}