import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { ProductForm } from '@/components/admin/ProductForm';

export const metadata: Metadata = {
    title: 'Izmena proizvoda | Admin — Savić Studio',
};

interface AdminEditProductPageProps {
    params: Promise<{ id: string }>;
}

export default async function AdminEditProductPage({
    params,
}: AdminEditProductPageProps) {
    await requireRole(['staff', 'admin']);
    const { id } = await params;
    const admin = createAdminClient();

    const [{ data: product }, { data: categories }, { data: products }] =
        await Promise.all([
            admin.from('products').select('*').eq('id', id).maybeSingle(),
            admin.from('categories').select('id, name').order('sort_order'),
            admin.from('products').select('id, name, price, sale_price').order('name'),
        ]);

    if (!product) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/admin/proizvodi"
                    className="text-xs text-foreground/60 transition hover:text-foreground"
                >
                    ← Nazad na katalog proizvoda
                </Link>
                <h1 className="mt-1 font-display text-2xl font-medium text-foreground">
                    Izmena: {product.name}
                </h1>
            </div>

            <ProductForm
                mode="edit"
                categories={categories ?? []}
                allProducts={products ?? []}
                initialProduct={product}
            />
        </div>
    );
}