'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Database } from '@/types/database';

type ProductRow = Database['public']['Tables']['products']['Row'];
type CategoryRow = Pick<Database['public']['Tables']['categories']['Row'], 'id' | 'name'>;
type ProductOption = Pick<ProductRow, 'id' | 'name' | 'price' | 'sale_price'>;

interface ProductFormProps {
    mode: 'create' | 'edit';
    categories: CategoryRow[];
    allProducts: ProductOption[];
    initialProduct?: ProductRow;
}

function slugifySerbian(text: string): string {
    return text
        .toLowerCase()
        .replace(/đ/g, 'dj')
        .replace(/ž/g, 'z')
        .replace(/č/g, 'c')
        .replace(/ć/g, 'c')
        .replace(/š/g, 's')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function ProductForm({
    mode,
    categories,
    allProducts,
    initialProduct,
}: ProductFormProps) {
    const router = useRouter();

    const [name, setName] = useState(initialProduct?.name ?? '');
    const [slug, setSlug] = useState(initialProduct?.slug ?? '');
    const [categoryId, setCategoryId] = useState(
        initialProduct?.category_id ?? categories[0]?.id ?? ''
    );
    const [brand, setBrand] = useState(
        initialProduct?.brand ?? 'Savić Studio Pro'
    );
    const [sizeLabel, setSizeLabel] = useState(
        initialProduct?.size_label ?? '100 ml'
    );
    const [hairType, setHairType] = useState(initialProduct?.hair_type ?? '');
    const [price, setPrice] = useState(
        initialProduct ? String(initialProduct.price) : ''
    );
    const [salePrice, setSalePrice] = useState(
        initialProduct?.sale_price !== null &&
            initialProduct?.sale_price !== undefined
            ? String(initialProduct.sale_price)
            : ''
    );
    const [stock, setStock] = useState(
        initialProduct ? String(initialProduct.stock) : '10'
    );
    const [shortDescription, setShortDescription] = useState(
        initialProduct?.short_description ?? ''
    );
    const [description, setDescription] = useState(
        initialProduct?.description ?? ''
    );
    const [imagesText, setImagesText] = useState(
        (initialProduct?.images ?? []).join('\n')
    );
    const [upsellIds, setUpsellIds] = useState<string[]>(
        initialProduct?.upsell_ids ?? []
    );
    const [crossSellIds, setCrossSellIds] = useState<string[]>(
        initialProduct?.cross_sell_ids ?? []
    );
    const [seoTitle, setSeoTitle] = useState(initialProduct?.seo_title ?? '');
    const [seoDescription, setSeoDescription] = useState(
        initialProduct?.seo_description ?? ''
    );
    const [isActive, setIsActive] = useState(initialProduct?.is_active ?? true);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const candidateProducts = allProducts.filter(
        (p) => p.id !== initialProduct?.id
    );

    function toggleRelation(
        list: string[],
        setList: (next: string[]) => void,
        targetId: string
    ) {
        if (list.includes(targetId)) {
            setList(list.filter((id) => id !== targetId));
        } else {
            setList([...list, targetId]);
        }
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSaving(true);
        setError(null);

        const parsedPrice = Number(price);
        const parsedSalePrice =
            salePrice.trim().length > 0 ? Number(salePrice) : null;
        const parsedStock = Number.parseInt(stock, 10);

        const images = imagesText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

        const payload = {
            category_id: categoryId,
            slug: slug.trim(),
            name: name.trim(),
            short_description: shortDescription.trim(),
            description: description.trim(),
            price: parsedPrice,
            sale_price: parsedSalePrice,
            stock: Number.isNaN(parsedStock) ? 10 : parsedStock,
            brand: brand.trim(),
            hair_type: hairType.trim() || null,
            size_label: sizeLabel.trim(),
            images,
            upsell_ids: upsellIds,
            cross_sell_ids: crossSellIds,
            seo_title: seoTitle.trim() || null,
            seo_description: seoDescription.trim() || null,
            is_active: isActive,
        };

        const url =
            mode === 'create'
                ? '/api/admin/products'
                : `/api/admin/products/${initialProduct!.id}`;
        const method = mode === 'create' ? 'POST' : 'PATCH';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const json = (await res.json()) as { error: string | null };
        setSaving(false);

        if (!res.ok || json.error) {
            setError(json.error ?? 'Greška pri čuvanju proizvoda.');
            return;
        }

        router.push('/admin/proizvodi');
        router.refresh();
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-[4px] border border-border/15 bg-surface p-6"
        >
            {error && (
                <div
                    role="alert"
                    className="rounded-[4px] border border-danger/50 bg-danger/15 px-4 py-3 text-sm text-foreground"
                >
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Naziv proizvoda *
                    </label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                            const val = e.target.value;
                            setName(val);
                            if (mode === 'create') {
                                setSlug(slugifySerbian(val));
                            }
                        }}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        URL Slug *
                    </label>
                    <input
                        type="text"
                        required
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Kategorija *
                    </label>
                    <select
                        required
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    >
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Brend *
                    </label>
                    <input
                        type="text"
                        required
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Pakovanje (size_label) *
                    </label>
                    <input
                        type="text"
                        required
                        value={sizeLabel}
                        onChange={(e) => setSizeLabel(e.target.value)}
                        placeholder="npr. 100 ml, 250 ml, Set"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Tip kose / brade
                    </label>
                    <input
                        type="text"
                        value={hairType}
                        onChange={(e) => setHairType(e.target.value)}
                        placeholder="npr. Svi tipovi kose"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Redovna cena (RSD) *
                    </label>
                    <input
                        type="number"
                        required
                        min={0}
                        step="1"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Akcijska cena (RSD, opciono)
                    </label>
                    <input
                        type="number"
                        min={0}
                        step="1"
                        value={salePrice}
                        onChange={(e) => setSalePrice(e.target.value)}
                        placeholder="Ostavite prazno ako nije na akciji"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        Stanje zaliha (informativno)
                    </label>
                    <input
                        type="number"
                        min={0}
                        step="1"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div className="flex items-center pt-6">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            className="h-4 w-4 rounded-[4px] border-border/30 bg-background accent-brand"
                        />
                        Proizvod je aktivan i vidljiv u katalogu
                    </label>
                </div>
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                    Kratak opis *
                </label>
                <input
                    type="text"
                    required
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                />
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                    Detaljan opis *
                </label>
                <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                />
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                    Putanje slika (jedna putanja po redu)
                </label>
                <textarea
                    rows={2}
                    value={imagesText}
                    onChange={(e) => setImagesText(e.target.value)}
                    placeholder="/images/products/naziv-proizvoda.jpg"
                    className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-[4px] border border-border/15 bg-background p-4">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/60">
                        Upsell preporuke („Nadogradi“)
                    </p>
                    <div className="max-h-44 space-y-1.5 overflow-y-auto text-sm">
                        {candidateProducts.map((p) => (
                            <label
                                key={`upsell-${p.id}`}
                                className="flex cursor-pointer items-center gap-2 text-foreground/85"
                            >
                                <input
                                    type="checkbox"
                                    checked={upsellIds.includes(p.id)}
                                    onChange={() =>
                                        toggleRelation(upsellIds, setUpsellIds, p.id)
                                    }
                                    className="accent-brand"
                                />
                                <span>{p.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="rounded-[4px] border border-border/15 bg-background p-4">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/60">
                        Cross-sell preporuke („Dopuni“)
                    </p>
                    <div className="max-h-44 space-y-1.5 overflow-y-auto text-sm">
                        {candidateProducts.map((p) => (
                            <label
                                key={`cross-${p.id}`}
                                className="flex cursor-pointer items-center gap-2 text-foreground/85"
                            >
                                <input
                                    type="checkbox"
                                    checked={crossSellIds.includes(p.id)}
                                    onChange={() =>
                                        toggleRelation(crossSellIds, setCrossSellIds, p.id)
                                    }
                                    className="accent-brand"
                                />
                                <span>{p.name}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        SEO naslov (opciono)
                    </label>
                    <input
                        type="text"
                        value={seoTitle}
                        onChange={(e) => setSeoTitle(e.target.value)}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground/90">
                        SEO opis (opciono)
                    </label>
                    <input
                        type="text"
                        value={seoDescription}
                        onChange={(e) => setSeoDescription(e.target.value)}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-[4px] bg-brand px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-brand-light disabled:opacity-60"
                >
                    {saving
                        ? 'Čuvanje...'
                        : mode === 'create'
                            ? 'Kreiraj proizvod'
                            : 'Sačuvaj izmene'}
                </button>
                <button
                    type="button"
                    onClick={() => router.push('/admin/proizvodi')}
                    className="rounded-[4px] border border-border/25 bg-background px-4 py-2.5 text-sm font-medium text-foreground/80 transition hover:bg-surface-2"
                >
                    Otkaži
                </button>
            </div>
        </form>
    );
}