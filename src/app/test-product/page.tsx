"use client";

import type { CategoryRow, ProductWithCategory } from "@/lib/data/products";
import { CategoryCatalogExplorer } from "@/app/(site)/kategorija/[slug]/CategoryCatalogExplorer";

const MOCK_CATEGORY: CategoryRow = {
  id: "cat-1",
  slug: "stilizovanje",
  name: "Stilizovanje kose",
  description:
    "Pomade, paste i preparati za postojanu formu, teksturu i prirodan izgled frizure.",
  sort_order: 1,
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
};

const MOCK_CATEGORY_PRODUCTS: ProductWithCategory[] = [
  {
    id: "cat-p-1",
    category_id: "cat-1",
    slug: "matt-pomada-100ml",
    name: "Matt pomada 100 ml",
    short_description: "Mat završnica i srednje do jako učvršćenje.",
    description: "Detaljan opis proizvoda.",
    price: 1490,
    sale_price: 1290,
    stock: 18,
    brand: "Barber Lab",
    hair_type: "Svi tipovi kose",
    size_label: "100 ml",
    images: [],
    upsell_ids: [],
    cross_sell_ids: [],
    avg_rating: 4.9,
    review_count: 12,
    seo_title: null,
    seo_description: null,
    is_active: true,
    created_at: "2026-01-04T10:00:00Z",
    updated_at: "2026-01-04T10:00:00Z",
    categories: {
      id: "cat-1",
      slug: "stilizovanje",
      name: "Stilizovanje kose",
    },
  },
];

export default function CategoryCatalogTestPreview() {
  return (
    <CategoryCatalogExplorer
      category={MOCK_CATEGORY}
      categories={[MOCK_CATEGORY]}
      initialProducts={MOCK_CATEGORY_PRODUCTS}
    />
  );
}
