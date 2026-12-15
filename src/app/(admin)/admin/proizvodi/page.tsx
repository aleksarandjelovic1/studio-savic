import type { Metadata } from 'next';
import Link from 'next/link';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { DeleteProductButton } from './DeleteProductButton';

export const metadata: Metadata = {
    title: 'Proizvodi | Admin — Savić Studio',
};

function formatPrice(value: number | string): string {
    return `${new Intl.NumberFormat('sr-RS').format(Number(value))} RSD`;
}

export default async function AdminProductsPage() {
    const { profile } = await requireRole(['staff', 'admin']);
    const isAdmin = profile.role === 'admin';
    const admin = createAdminClient();

    const { data: products } = await admin
        .from('products')
        .select('*, categories(name)')
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                        Katalog proizvoda
                    </h1>
                    <p className="mt-1 text-sm text-foreground/70">
                        Dodavanje novih preparata, izmena cena, preporuka i vidljivosti.
                    </p>
                </div>

                <Link
                    href="/admin/proizvodi/novo"
                    className="rounded-[4px] bg-brand px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-brand-light"
                >
                    + Novi proizvod
                </Link>
            </div>

            <div className="overflow-x-auto rounded-[4px] border border-border/15 bg-surface">
                <table className="w-full border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-border/15 bg-surface-2/60 text-xs uppercase tracking-wider text-foreground/60">
                            <th className="px-4 py-3">Proizvod</th>
                            <th className="px-4 py-3">Kategorija</th>
                            <th className="px-4 py-3">Cena</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Akcije</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/10">
                        {(products ?? []).map((product) => (
                            <tr key={product.id} className="hover:bg-surface-2/40">
                                <td className="px-4 py-3">
                                    <div className="font-medium text-foreground">
                                        {product.name}
                                    </div>
                                    <div className="text-xs text-foreground/60">
                                        {product.brand} · {product.size_label}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-foreground/80">
                                    {product.categories?.name ?? '—'}
                                </td>
                                <td className="px-4 py-3">
                                    {product.sale_price !== null ? (
                                        <div>
                                            <span className="font-semibold text-foreground">
                                                {formatPrice(product.sale_price)}
                                            </span>{' '}
                                            <span className="text-xs text-foreground/50 line-through">
                                                {formatPrice(product.price)}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="font-medium text-foreground">
                                            {formatPrice(product.price)}
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`rounded-[4px] px-2.5 py-0.5 text-xs font-medium ${product.is_active
                                                ? 'bg-success/20 text-foreground'
                                                : 'bg-surface-2 text-foreground/60'
                                            }`}
                                    >
                                        {product.is_active ? 'Aktivan' : 'Neaktivan'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link
                                            href={`/admin/proizvodi/${product.id}`}
                                            className="rounded-[4px] border border-border/25 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-2"
                                        >
                                            Izmeni
                                        </Link>
                                        {isAdmin && (
                                            <DeleteProductButton
                                                productId={product.id}
                                                productName={product.name}
                                            />
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}