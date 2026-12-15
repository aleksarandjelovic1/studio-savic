import { PackageSearch, RotateCcw } from "lucide-react";
import type { ProductWithCategory } from "@/lib/data/products";
import { cn } from "@/lib/utils/format";
import { Button, Skeleton } from "@/components/ui";
import { ProductCard } from "./ProductCard";

export interface ProductGridProps {
  products: ProductWithCategory[];
  isLoading?: boolean;
  skeletonCount?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
  className?: string;
}

function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-[4px] border border-border/15 bg-surface"
    >
      <Skeleton className="aspect-square w-full rounded-none" />

      <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3.5 w-14" />
          </div>
          <Skeleton className="h-6 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>

        <div className="flex flex-col gap-3 border-t border-border/15 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({
  products,
  isLoading = false,
  skeletonCount = 6,
  emptyTitle = "Nema pronađenih proizvoda",
  emptyDescription = "Pokušajte sa drugim pojmom za pretragu ili resetujte aktivne filtere.",
  onResetFilters,
  className,
}: ProductGridProps) {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Učitavanje proizvoda"
        className={cn(
          "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
          className,
        )}
      >
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div
        role="status"
        className={cn(
          "flex flex-col items-center justify-center rounded-[4px] border border-border/15 bg-surface px-6 py-14 text-center",
          className,
        )}
      >
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-border/20 bg-surface-2 text-foreground/75">
          <PackageSearch className="h-6 w-6" aria-hidden="true" />
        </div>

        <h3 className="font-display text-xl font-medium tracking-tight text-foreground">
          {emptyTitle}
        </h3>

        <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground/70">
          {emptyDescription}
        </p>

        {onResetFilters && (
          <div className="mt-6">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              onClick={onResetFilters}
            >
              Resetuj filtere
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
