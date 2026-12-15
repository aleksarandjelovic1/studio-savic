import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getActiveCategories,
  getCategoryBySlug,
  getFilteredProducts,
  type CategoryRow,
  type ProductWithCategory,
} from "@/lib/data/products";
import { CategoryCatalogExplorer } from "./CategoryCatalogExplorer";

export interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const category = await getCategoryBySlug(slug);
    if (!category) {
      return {
        title: "Kategorija nije pronađena",
        description:
          "Tražena kategorija proizvoda ne postoji u katalogu Savić Studio.",
      };
    }

    return {
      title: category.name,
      description:
        category.description ||
        `Pregled i filtriranje proizvoda u kategoriji ${category.name} — Savić Studio webshop.`,
    };
  } catch {
    return {
      title: "Kategorija proizvoda",
      description: "Pregled proizvoda po kategoriji u webshop-u Savić Studio.",
    };
  }
}

export default async function CategoryCatalogPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;

  let category: CategoryRow | null = null;
  let categories: CategoryRow[] = [];
  let initialProducts: ProductWithCategory[] = [];
  let loadError: string | null = null;

  try {
    const [fetchedCategory, fetchedCategories, fetchedProducts] =
      await Promise.all([
        getCategoryBySlug(slug),
        getActiveCategories(),
        getFilteredProducts({ categorySlug: slug, sort: "featured" }),
      ]);

    if (!fetchedCategory) {
      notFound();
    }

    category = fetchedCategory;
    categories = fetchedCategories;
    initialProducts = fetchedProducts;
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
    loadError =
      "Trenutno nije moguće učitati proizvode za ovu kategoriju. Proverite vezu sa bazom ili pokušajte ponovo.";
  }

  if (!category && !loadError) {
    notFound();
  }

  const fallbackCategory: CategoryRow = category ?? {
    id: slug,
    slug,
    name: slug,
    description: null,
    sort_order: 0,
    is_active: true,
    created_at: new Date(0).toISOString(),
  };

  return (
    <CategoryCatalogExplorer
      category={fallbackCategory}
      categories={categories}
      initialProducts={initialProducts}
      initialLoadError={loadError}
    />
  );
}
