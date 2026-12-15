"use client";

import * as React from "react";
import { RotateCcw, SlidersHorizontal, Star } from "lucide-react";
import type { CategoryRow } from "@/lib/data/products";
import { cn } from "@/lib/utils/format";
import { Badge, Button, Drawer, Input } from "@/components/ui";

export interface CatalogFilterState {
  categorySlug?: string;
  brand?: string;
  hairType?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  onSale?: boolean;
}

export interface FilterSidebarProps {
  categories: CategoryRow[];
  brands: string[];
  hairTypes: string[];
  value: CatalogFilterState;
  onChange: (nextFilters: CatalogFilterState) => void;
  onReset: () => void;
  activeFilterCount?: number;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  showCategoryFilter?: boolean;
  className?: string;
}

const RATING_PRESETS: readonly { value: number; label: string }[] = [
  { value: 4.5, label: "4.5 i više" },
  { value: 4.0, label: "4.0 i više" },
];

interface FilterControlsContentProps {
  categories: CategoryRow[];
  brands: string[];
  hairTypes: string[];
  draftFilters: CatalogFilterState;
  onUpdateDraft: (
    updater: (prev: CatalogFilterState) => CatalogFilterState,
  ) => void;
  onResetDraft: () => void;
  showCategoryFilter: boolean;
  idPrefix: string;
  footerAction?: React.ReactNode;
}

function FilterControlsContent({
  categories,
  brands,
  hairTypes,
  draftFilters,
  onUpdateDraft,
  onResetDraft,
  showCategoryFilter,
  idPrefix,
  footerAction,
}: FilterControlsContentProps) {
  const minPriceId = `${idPrefix}-min-price`;
  const maxPriceId = `${idPrefix}-max-price`;
  const onSaleId = `${idPrefix}-on-sale`;

  const hasPriceRangeError =
    typeof draftFilters.minPrice === "number" &&
    typeof draftFilters.maxPrice === "number" &&
    draftFilters.minPrice > draftFilters.maxPrice;

  const parsePriceInput = (raw: string): number | undefined => {
    const cleaned = raw.replace(/[^\d]/g, "");
    if (!cleaned) return undefined;
    const parsed = Number.parseInt(cleaned, 10);
    return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
  };

  return (
    <div className="flex flex-col divide-y divide-border/15">
      {/* Kategorije */}
      {showCategoryFilter && (
        <div className="pb-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/65">
            Kategorija
          </p>
          <ul className="flex flex-col gap-0.5" role="list">
            <li>
              <button
                type="button"
                onClick={() =>
                  onUpdateDraft((prev) => ({
                    ...prev,
                    categorySlug: undefined,
                  }))
                }
                aria-pressed={!draftFilters.categorySlug}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  !draftFilters.categorySlug
                    ? "bg-surface-3 text-foreground font-medium"
                    : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <span>Sve kategorije</span>
              </button>
            </li>

            {categories.map((category) => {
              const isSelected = draftFilters.categorySlug === category.slug;
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        categorySlug: isSelected ? undefined : category.slug,
                      }))
                    }
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                      isSelected
                        ? "bg-surface-3 text-foreground font-medium"
                        : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
                    )}
                  >
                    <span className="truncate">{category.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Cena u RSD */}
      <div className={cn("py-4", !showCategoryFilter && "pt-0")}>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/65">
          Cena (RSD)
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <Input
            id={minPriceId}
            label="Od"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            placeholder="0"
            value={draftFilters.minPrice ?? ""}
            onChange={(event) =>
              onUpdateDraft((prev) => ({
                ...prev,
                minPrice: parsePriceInput(event.target.value),
              }))
            }
          />

          <Input
            id={maxPriceId}
            label="Do"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            placeholder="10000"
            value={draftFilters.maxPrice ?? ""}
            onChange={(event) =>
              onUpdateDraft((prev) => ({
                ...prev,
                maxPrice: parsePriceInput(event.target.value),
              }))
            }
          />
        </div>

        {hasPriceRangeError && (
          <p role="alert" className="mt-1.5 text-xs text-danger">
            Minimalna cena ne može biti veća od maksimalne.
          </p>
        )}
      </div>

      {/* Brendovi */}
      {brands.length > 0 && (
        <div className="py-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/65">
            Brend
          </p>
          <ul className="flex flex-col gap-0.5" role="list">
            <li>
              <button
                type="button"
                onClick={() =>
                  onUpdateDraft((prev) => ({ ...prev, brand: undefined }))
                }
                aria-pressed={!draftFilters.brand}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  !draftFilters.brand
                    ? "bg-surface-3 text-foreground font-medium"
                    : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <span>Svi brendovi</span>
              </button>
            </li>

            {brands.map((brand) => {
              const isSelected = draftFilters.brand === brand;
              return (
                <li key={brand}>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        brand: isSelected ? undefined : brand,
                      }))
                    }
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                      isSelected
                        ? "bg-surface-3 text-foreground font-medium"
                        : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
                    )}
                  >
                    <span className="truncate">{brand}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Tip kose */}
      {hairTypes.length > 0 && (
        <div className="py-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/65">
            Tip kose
          </p>
          <ul className="flex flex-col gap-0.5" role="list">
            <li>
              <button
                type="button"
                onClick={() =>
                  onUpdateDraft((prev) => ({ ...prev, hairType: undefined }))
                }
                aria-pressed={!draftFilters.hairType}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  !draftFilters.hairType
                    ? "bg-surface-3 text-foreground font-medium"
                    : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <span>Svi tipovi</span>
              </button>
            </li>

            {hairTypes.map((hairType) => {
              const isSelected = draftFilters.hairType === hairType;
              return (
                <li key={hairType}>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        hairType: isSelected ? undefined : hairType,
                      }))
                    }
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                      isSelected
                        ? "bg-surface-3 text-foreground font-medium"
                        : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
                    )}
                  >
                    <span className="truncate">{hairType}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Ocena kupaca */}
      <div className="py-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-foreground/65">
          Ocena kupaca
        </p>
        <ul className="flex flex-col gap-0.5" role="list">
          <li>
            <button
              type="button"
              onClick={() =>
                onUpdateDraft((prev) => ({ ...prev, minRating: undefined }))
              }
              aria-pressed={!draftFilters.minRating}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                !draftFilters.minRating
                  ? "bg-surface-3 text-foreground font-medium"
                  : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
              )}
            >
              <span>Sve ocene</span>
            </button>
          </li>

          {RATING_PRESETS.map((preset) => {
            const isSelected = draftFilters.minRating === preset.value;
            return (
              <li key={preset.value}>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      minRating: isSelected ? undefined : preset.value,
                    }))
                  }
                  aria-pressed={isSelected}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                    isSelected
                      ? "bg-surface-3 text-foreground font-medium"
                      : "text-foreground/80 hover:bg-surface-2 hover:text-foreground",
                  )}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Star
                      className="h-3.5 w-3.5 fill-star text-star"
                      aria-hidden="true"
                    />
                    <span>{preset.label}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Akcijske ponude */}
      <div className="pt-4">
        <label
          htmlFor={onSaleId}
          className="flex cursor-pointer items-center justify-between gap-3 rounded-[4px] px-2.5 py-2 text-sm text-foreground/85 transition-colors hover:bg-surface-2"
        >
          <span>Samo na akciji</span>
          <input
            id={onSaleId}
            type="checkbox"
            checked={Boolean(draftFilters.onSale)}
            onChange={(event) =>
              onUpdateDraft((prev) => ({
                ...prev,
                onSale: event.target.checked || undefined,
              }))
            }
            className="h-4 w-4 cursor-pointer rounded-[4px] border border-border/30 bg-surface-2 accent-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
        </label>
      </div>

      {/* Reset dugme (za desktop reaktivni režim) ili dodatne akcije (za mobilni drawer) */}
      <div className="mt-4 flex flex-col gap-2 pt-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          onClick={onResetDraft}
          className="w-full justify-center"
        >
          Resetuj filtere
        </Button>

        {footerAction}
      </div>
    </div>
  );
}

export function FilterSidebar({
  categories,
  brands,
  hairTypes,
  value,
  onChange,
  onReset,
  activeFilterCount = 0,
  mobileOpen: controlledMobileOpen,
  onMobileOpenChange,
  showCategoryFilter = true,
  className,
}: FilterSidebarProps) {
  const [internalMobileOpen, setInternalMobileOpen] = React.useState(false);
  const [mobileDraft, setMobileDraft] =
    React.useState<CatalogFilterState>(value);

  const isMobileOpen =
    controlledMobileOpen !== undefined
      ? controlledMobileOpen
      : internalMobileOpen;

  const setMobileOpen = React.useCallback(
    (open: boolean) => {
      if (controlledMobileOpen === undefined) {
        setInternalMobileOpen(open);
      }
      onMobileOpenChange?.(open);
    },
    [controlledMobileOpen, onMobileOpenChange],
  );

  // Sinhronizuj mobilni nacrt filtera kada se drawer otvori ili promeni spoljašnje stanje
  React.useEffect(() => {
    if (isMobileOpen) {
      setMobileDraft(value);
    }
  }, [isMobileOpen, value]);

  const handleDesktopUpdate = (
    updater: (prev: CatalogFilterState) => CatalogFilterState,
  ) => {
    onChange(updater(value));
  };

  const handleMobileDraftUpdate = (
    updater: (prev: CatalogFilterState) => CatalogFilterState,
  ) => {
    setMobileDraft((prev) => updater(prev));
  };

  const handleApplyMobileFilters = () => {
    onChange(mobileDraft);
    setMobileOpen(false);
  };

  const handleMobileReset = () => {
    setMobileDraft({});
    onReset();
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobilno dugme za otvaranje filtera (< lg) */}
      <div className="lg:hidden">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          }
          rightIcon={
            activeFilterCount > 0 ? (
              <Badge variant="brand">{activeFilterCount}</Badge>
            ) : undefined
          }
          onClick={() => setMobileOpen(true)}
        >
          Filteri
        </Button>
      </div>

      {/* Desktop bočni panel (lg+): reaktivna promena odmah */}
      <aside
        aria-label="Filteri proizvoda"
        className={cn(
          "hidden rounded-[4px] border border-border/15 bg-surface p-4 lg:block",
          className,
        )}
      >
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-border/15 pb-3">
          <h2 className="font-display text-base font-medium text-foreground">
            Filteri
          </h2>
          {activeFilterCount > 0 && (
            <Badge variant="brand">{activeFilterCount} aktivno</Badge>
          )}
        </div>

        <FilterControlsContent
          categories={categories}
          brands={brands}
          hairTypes={hairTypes}
          draftFilters={value}
          onUpdateDraft={handleDesktopUpdate}
          onResetDraft={onReset}
          showCategoryFilter={showCategoryFilter}
          idPrefix="desktop-filter"
        />
      </aside>

      {/* Mobilni Drawer (< lg): primena preko dugmeta */}
      <Drawer
        open={isMobileOpen}
        onClose={() => setMobileOpen(false)}
        side="left"
        title="Filteri proizvoda"
        description="Izaberite kriterijume i kliknite na Primeni filtere."
      >
        <FilterControlsContent
          categories={categories}
          brands={brands}
          hairTypes={hairTypes}
          draftFilters={mobileDraft}
          onUpdateDraft={handleMobileDraftUpdate}
          onResetDraft={handleMobileReset}
          showCategoryFilter={showCategoryFilter}
          idPrefix="mobile-filter"
          footerAction={
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleApplyMobileFilters}
              className="w-full"
            >
              Primeni filtere
            </Button>
          }
        />
      </Drawer>
    </>
  );
}
