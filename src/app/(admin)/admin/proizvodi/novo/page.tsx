import type { Metadata } from 'next';
import Link from 'next/link';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { ProductForm } from '@/components/admin/ProductForm';

export const metadata: Metadata = {
    title: 'Novi proizvod | Admin — Savić Studio',
};

export default async function AdminNewProductPage() {
    await requireRole(['staff', 'admin']);
    const admin = createAdminClient();

    const [{ data: categories }, { data: products }] = await Promise.all([
        admin.from('categories').select('id, name').order('sort_order'),
        admin.from('products').select('id, name, price, sale_price').order('name'),
    ]);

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
                    Dodaj novi proizvod
                </h1>
            </div>

            <ProductForm
                mode="create"
                categories={categories ?? []}
                allProducts={products ?? []}
            />
        </div>
    );
}