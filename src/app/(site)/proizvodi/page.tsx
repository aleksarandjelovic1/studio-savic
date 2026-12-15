import type { Metadata } from "next";
import {
  getActiveCategories,
  getFilteredProducts,
  type CategoryRow,
  type ProductWithCategory,
} from "@/lib/data/products";
import { CatalogExplorer } from "./CatalogExplorer";

export const metadata: Metadata = {
  title: "Katalog proizvoda",
  description:
    "Pretražite i filtrirajte profesionalne preparate za negu i stilizovanje kose i brade u webshop-u Savić Studio.",
};

export default async function ProductsCatalogPage() {
  let categories: CategoryRow[] = [];
  let initialProducts: ProductWithCategory[] = [];
  let loadError: string | null = null;

  try {
    const [fetchedCategories, fetchedProducts] = await Promise.all([
      getActiveCategories(),
      getFilteredProducts({ sort: "featured" }),
    ]);
    categories = fetchedCategories;
    initialProducts = fetchedProducts;
  } catch {
    loadError =
      "Trenutno nije moguće učitati proizvode sa servera. Proverite vezu sa bazom ili pokušajte ponovo.";
  }

  return (
    <CatalogExplorer
      categories={categories}
      initialProducts={initialProducts}
      initialLoadError={loadError}
    />
  );
}
