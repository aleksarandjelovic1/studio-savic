"use client";

import * as React from "react";
import type { ProductSortOption } from "@/lib/data/products";
import { cn } from "@/lib/utils/format";
import { Select, type SelectOption } from "@/components/ui";

export const PRODUCT_SORT_OPTIONS: readonly SelectOption[] = [
  { value: "featured", label: "Preporučeno" },
  { value: "price_asc", label: "Cena: niža ka višoj" },
  { value: "price_desc", label: "Cena: viša ka nižoj" },
  { value: "rating_desc", label: "Najbolje ocenjeno" },
  { value: "newest", label: "Najnovije" },
] as const;

export function isValidProductSortOption(
  value: string | null | undefined,
): value is ProductSortOption {
  return PRODUCT_SORT_OPTIONS.some((option) => option.value === value);
}

export interface SortSelectProps {
  value: ProductSortOption;
  onChange: (sort: ProductSortOption) => void;
  label?: string;
  hideLabel?: boolean;
  disabled?: boolean;
  className?: string;
}

export function SortSelect({
  value,
  onChange,
  label = "Sortiraj po",
  hideLabel = false,
  disabled = false,
  className,
}: SortSelectProps) {
  const safeValue: ProductSortOption = isValidProductSortOption(value)
    ? value
    : "featured";

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = event.target.value;
    onChange(isValidProductSortOption(selected) ? selected : "featured");
  };

  return (
    <div className={cn("w-full sm:w-auto sm:min-w-[220px]", className)}>
      <Select
        label={hideLabel ? undefined : label}
        aria-label={hideLabel ? label : undefined}
        value={safeValue}
        onChange={handleChange}
        disabled={disabled}
        options={[...PRODUCT_SORT_OPTIONS]}
      />
    </div>
  );
}
