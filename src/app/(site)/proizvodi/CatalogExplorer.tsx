"use client";

import * as React from "react";
import { RotateCcw, X } from "lucide-react";
import type {
  CategoryRow,
  ProductSortOption,
  ProductWithCategory,
} from "@/lib/data/products";
import { cn, formatPriceRSD } from "@/lib/utils/format";
import { Container } from "@/components/layout/Container";
import { Badge, Button } from "@/components/ui";
import {
  FilterSidebar,
  type CatalogFilterState,
} from "@/components/catalog/FilterSidebar";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import {
  SearchBar,
  normalizeSerbianSearchText,
} from "@/components/catalog/SearchBar";
import { SortSelect } from "@/components/catalog/SortSelect";

export interface CatalogExplorerProps {
  categories: CategoryRow[];
  initialProducts: ProductWithCategory[];
  initialLoadError?: string | null;
}

function sortProductsList(
  items: ProductWithCategory[],
  sort: ProductSortOption,
): ProductWithCategory[] {
  const copy = [...items];
  const effectivePrice = (p: ProductWithCategory) =>
    typeof p.sale_price === "number" &&
    p.sale_price >= 0 &&
    p.sale_price < p.price
      ? p.sale_price
      : p.price;

  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    case "price_desc":
      return copy.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    case "rating_desc":
      return copy.sort((a, b) => Number(b.avg_rating) - Number(a.avg_rating));
    case "newest":
      return copy.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    case "featured":
    default:
      return copy.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
  }
}

export function CatalogExplorer({
  categories,
  initialProducts,
  initialLoadError = null,
}: CatalogExplorerProps) {
  // Početno stanje pri ulasku na stranicu je uvek resetovano
  const [filters, setFilters] = React.useState<CatalogFilterState>({});
  const [sort, setSort] = React.useState<ProductSortOption>("featured");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const syncUrlParams = React.useCallback(
    (
      nextFilters: CatalogFilterState,
      nextSort: ProductSortOption,
      nextQuery: string,
    ) => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams();

      if (nextFilters.categorySlug) {
        params.set("kategorija", nextFilters.categorySlug);
      }
      if (nextFilters.brand) {
        params.set("brend", nextFilters.brand);
      }
      if (nextFilters.hairType) {
        params.set("tipKose", nextFilters.hairType);
      }
      if (typeof nextFilters.minPrice === "number") {
        params.set("minCena", String(nextFilters.minPrice));
      }
      if (typeof nextFilters.maxPrice === "number") {
        params.set("maxCena", String(nextFilters.maxPrice));
      }
      if (typeof nextFilters.minRating === "number") {
        params.set("minOcena", String(nextFilters.minRating));
      }
      if (nextFilters.onSale) {
        params.set("naAkciji", "true");
      }
      if (nextSort && nextSort !== "featured") {
        params.set("sort", nextSort);
      }
      if (nextQuery.trim().length > 0) {
        params.set("q", nextQuery.trim());
      }

      const queryString = params.toString();
      const nextUrl = queryString
        ? `${window.location.pathname}?${queryString}`
        : window.location.pathname;
      window.history.replaceState(null, "", nextUrl);
    },
    [],
  );

  // Pri svakom ulasku na /proizvodi resetujemo eventualne stare query parametre iz URL-a
  React.useEffect(() => {
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const brands = React.useMemo(() => {
    const unique = new Set<string>();
    for (const item of initialProducts) {
      if (item.brand?.trim()) {
        unique.add(item.brand.trim());
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "sr"));
  }, [initialProducts]);

  const hairTypes = React.useMemo(() => {
    const unique = new Set<string>();
    for (const item of initialProducts) {
      if (item.hair_type?.trim()) {
        unique.add(item.hair_type.trim());
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "sr"));
  }, [initialProducts]);

  const categoryIdBySlug = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.slug, cat.id);
    }
    return map;
  }, [categories]);

  const categoryNameBySlug = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.slug, cat.name);
    }
    return map;
  }, [categories]);

  const handleFiltersChange = React.useCallback(
    (nextFilters: CatalogFilterState) => {
      setFilters(nextFilters);
      syncUrlParams(nextFilters, sort, searchQuery);
    },
    [sort, searchQuery, syncUrlParams],
  );

  const handleSortChange = React.useCallback(
    (nextSort: ProductSortOption) => {
      setSort(nextSort);
      syncUrlParams(filters, nextSort, searchQuery);
    },
    [filters, searchQuery, syncUrlParams],
  );

  const handleSearchSubmit = React.useCallback(
    (nextQuery: string) => {
      const trimmed = nextQuery.trim();
      setSearchQuery(trimmed);
      syncUrlParams(filters, sort, trimmed);
    },
    [filters, sort, syncUrlParams],
  );

  const handleResetAll = React.useCallback(() => {
    setFilters({});
    setSort("featured");
    setSearchQuery("");
    syncUrlParams({}, "featured", "");
  }, [syncUrlParams]);

  const filteredProducts = React.useMemo(() => {
    const normalizedNeedle = searchQuery.trim()
      ? normalizeSerbianSearchText(searchQuery)
      : "";

    const filtered = initialProducts.filter((product) => {
      if (!product.is_active) return false;

      if (filters.categorySlug) {
        const expectedCatId = categoryIdBySlug.get(filters.categorySlug);
        const matchesCatId = expectedCatId
          ? product.category_id === expectedCatId
          : false;
        const matchesCatSlug =
          product.categories?.slug === filters.categorySlug;
        if (!matchesCatId && !matchesCatSlug) return false;
      }

      if (filters.brand && product.brand !== filters.brand) {
        return false;
      }

      if (filters.hairType && product.hair_type !== filters.hairType) {
        return false;
      }

      const hasDiscount =
        typeof product.sale_price === "number" &&
        product.sale_price >= 0 &&
        product.sale_price < product.price;
      const effectivePrice = hasDiscount ? product.sale_price! : product.price;

      if (
        typeof filters.minPrice === "number" &&
        effectivePrice < filters.minPrice
      ) {
        return false;
      }

      if (
        typeof filters.maxPrice === "number" &&
        effectivePrice > filters.maxPrice
      ) {
        return false;
      }

      if (
        typeof filters.minRating === "number" &&
        filters.minRating > 0 &&
        Number(product.avg_rating) < filters.minRating
      ) {
        return false;
      }

      if (filters.onSale && !hasDiscount) {
        return false;
      }

      if (normalizedNeedle) {
        const haystack = normalizeSerbianSearchText(
          `${product.name} ${product.brand} ${product.short_description} ${product.hair_type ?? ""} ${product.categories?.name ?? ""}`,
        );
        if (!haystack.includes(normalizedNeedle)) {
          return false;
        }
      }

      return true;
    });

    return sortProductsList(filtered, sort);
  }, [initialProducts, filters, sort, searchQuery, categoryIdBySlug]);

  const activeChips = React.useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];

    if (searchQuery.trim()) {
      chips.push({
        key: "q",
        label: `Pretraga: „${searchQuery.trim()}”`,
        onRemove: () => handleSearchSubmit(""),
      });
    }

    if (filters.categorySlug) {
      const catLabel =
        categoryNameBySlug.get(filters.categorySlug) ?? filters.categorySlug;
      chips.push({
        key: "category",
        label: `Kategorija: ${catLabel}`,
        onRemove: () =>
          handleFiltersChange({ ...filters, categorySlug: undefined }),
      });
    }

    if (filters.brand) {
      chips.push({
        key: "brand",
        label: `Brend: ${filters.brand}`,
        onRemove: () => handleFiltersChange({ ...filters, brand: undefined }),
      });
    }

    if (filters.hairType) {
      chips.push({
        key: "hairType",
        label: `Tip kose: ${filters.hairType}`,
        onRemove: () =>
          handleFiltersChange({ ...filters, hairType: undefined }),
      });
    }

    if (typeof filters.minPrice === "number") {
      chips.push({
        key: "minPrice",
        label: `Od: ${formatPriceRSD(filters.minPrice)}`,
        onRemove: () =>
          handleFiltersChange({ ...filters, minPrice: undefined }),
      });
    }

    if (typeof filters.maxPrice === "number") {
      chips.push({
        key: "maxPrice",
        label: `Do: ${formatPriceRSD(filters.maxPrice)}`,
        onRemove: () =>
          handleFiltersChange({ ...filters, maxPrice: undefined }),
      });
    }

    if (typeof filters.minRating === "number") {
      chips.push({
        key: "minRating",
        label: `Ocena: ${filters.minRating.toFixed(1)}+`,
        onRemove: () =>
          handleFiltersChange({ ...filters, minRating: undefined }),
      });
    }

    if (filters.onSale) {
      chips.push({
        key: "onSale",
        label: "Samo na akciji",
        onRemove: () => handleFiltersChange({ ...filters, onSale: undefined }),
      });
    }

    return chips;
  }, [
    searchQuery,
    filters,
    categoryNameBySlug,
    handleFiltersChange,
    handleSearchSubmit,
  ]);

  const sidebarFilterCount = [
    filters.categorySlug,
    filters.brand,
    filters.hairType,
    typeof filters.minPrice === "number",
    typeof filters.maxPrice === "number",
    typeof filters.minRating === "number",
    filters.onSale,
  ].filter(Boolean).length;

  return (
    <section
      aria-labelledby="catalog-heading"
      className="py-10 sm:py-14 lg:py-16"
    >
      <Container>
        {/* Zaglavlje kataloga i pretraga */}
        <div className="flex flex-col gap-6 border-b border-border/15 pb-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1
                id="catalog-heading"
                className="text-section mt-1 tracking-tighter text-foreground"
              >
                Katalog proizvoda
              </h1>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-foreground/75">
              Profesionalni preparati za negu i stilizovanje kose i brade.
              Filteri su na početku resetovani kako biste ponudu prilagodili
              sebi.
            </p>
          </div>

          <SearchBar
            initialQuery={searchQuery}
            onSearchSubmit={handleSearchSubmit}
            className="max-w-2xl"
          />
        </div>

        {/* Kontrolna traka (broj rezultata i sortiranje) */}
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p aria-live="polite" className="text-sm text-foreground/75">
            Prikazano{" "}
            <span className="font-medium text-foreground">
              {filteredProducts.length}
            </span>{" "}
            {filteredProducts.length === 1 ? "proizvod" : "proizvoda"}
          </p>

          <SortSelect
            value={sort}
            onChange={handleSortChange}
            hideLabel
            aria-label="Sortiraj proizvode"
          />
        </div>

        {/* Aktivni filteri čipovi */}
        {activeChips.length > 0 && (
          <div
            aria-label="Aktivni filteri"
            className="mt-4 flex flex-wrap items-center gap-2"
          >
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-border/25 bg-surface-2 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span>{chip.label}</span>
                <X
                  className="h-3.5 w-3.5 text-foreground/70"
                  aria-hidden="true"
                />
              </button>
            ))}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              }
              onClick={handleResetAll}
              className="h-7 px-2 text-xs"
            >
              Resetuj sve
            </Button>
          </div>
        )}

        {/* Obaveštenje o serverskoj grešci ako postoji */}
        {initialLoadError && initialProducts.length === 0 && (
          <div
            role="alert"
            className="mt-6 rounded-[4px] border border-danger/40 bg-surface p-4 text-sm text-danger"
          >
            {initialLoadError}
          </div>
        )}

        {/* Glavni grid: jedan FilterSidebar (mobilni drawer + desktop panel) + mreža proizvoda */}
        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <FilterSidebar
              categories={categories}
              brands={brands}
              hairTypes={hairTypes}
              value={filters}
              onChange={handleFiltersChange}
              onReset={handleResetAll}
              activeFilterCount={sidebarFilterCount}
              mobileOpen={mobileFiltersOpen}
              onMobileOpenChange={setMobileFiltersOpen}
            />
          </div>

          <div className={cn("lg:col-span-9")}>
            <ProductGrid
              products={filteredProducts}
              onResetFilters={handleResetAll}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
