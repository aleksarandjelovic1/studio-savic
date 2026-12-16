"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { PlusCircle, ShoppingBag, Star } from "lucide-react";
import { Badge, Button, useToast } from "@/components/ui";
import { useCart } from "@/hooks/useCart";
import type { ProductRow } from "@/lib/data/products";
import { cn, formatPriceRSD } from "@/lib/utils/format";

const FALLBACK_IMAGE = "/vectors/placeholder.svg";

export interface CrossSellBlockProps {
  crossSellProducts: ProductRow[];
  onAddToCart?: (payload: {
    product: ProductRow;
    quantity: number;
    addedVia: "cross_sell";
  }) => void;
  className?: string;
}

function getEffectivePrice(
  item: Pick<ProductRow, "price" | "sale_price">,
): number {
  if (
    item.sale_price !== null &&
    item.sale_price >= 0 &&
    item.sale_price < item.price
  ) {
    return item.sale_price;
  }
  return item.price;
}

export function CrossSellBlock({
  crossSellProducts,
  onAddToCart,
  className,
}: CrossSellBlockProps) {
  const { toast } = useToast();
  const addItem = useCart((state) => state.addItem);
  const [failedImages, setFailedImages] = React.useState<
    Record<string, boolean>
  >({});

  if (!crossSellProducts || crossSellProducts.length === 0) {
    return null;
  }

  const handleImageError = (productId: string) => {
    setFailedImages((prev) => {
      if (prev[productId]) return prev;
      return { ...prev, [productId]: true };
    });
  };

  const handleAddCrossSell = (item: ProductRow) => {
    if (item.stock <= 0) return;

    const effectivePrice = getEffectivePrice(item);

    addItem({
      product: item,
      quantity: 1,
      addedVia: "cross_sell",
    });

    onAddToCart?.({
      product: item,
      quantity: 1,
      addedVia: "cross_sell",
    });

    toast({
      title: "Dodato u korpu",
      description: `${item.name} (${formatPriceRSD(effectivePrice)})`,
      variant: "success",
    });
  };

  return (
    <section
      aria-labelledby="cross-sell-block-heading"
      className={cn("space-y-5", className)}
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="outline">
            <PlusCircle
              className="h-3.5 w-3.5 text-brand-light"
              aria-hidden="true"
            />
            <span>Dopuni</span>
          </Badge>
          <h2
            id="cross-sell-block-heading"
            className="font-display text-xl font-medium text-foreground sm:text-2xl"
          >
            Dopuni svoju rutinu nege
          </h2>
        </div>
        <p className="text-sm text-foreground/70">
          Komplementarni preparati koji se odlično kombinuju sa odabranim
          proizvodom.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {crossSellProducts.map((item) => {
          const effectivePrice = getEffectivePrice(item);
          const hasDiscount = effectivePrice < item.price;
          const discountPercent = hasDiscount
            ? Math.round(((item.price - effectivePrice) / item.price) * 100)
            : 0;
          const isOutOfStock = item.stock <= 0;

          const ratingValue = Number(item.avg_rating ?? 0);
          const reviewCount = Number(item.review_count ?? 0);

          const rawSrc =
            Array.isArray(item.images) && item.images.length > 0
              ? item.images[0]?.trim() || FALLBACK_IMAGE
              : FALLBACK_IMAGE;
          const imageSrc = failedImages[item.id] ? FALLBACK_IMAGE : rawSrc;
          const isSvg = imageSrc.toLowerCase().endsWith(".svg");

          return (
            <article
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-[4px] border border-border/15 bg-surface transition-colors hover:border-border/35"
            >
              <div>
                <Link
                  href={`/proizvodi/${item.slug}`}
                  className="relative block aspect-square w-full overflow-hidden bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <Image
                    src={imageSrc}
                    alt={item.name}
                    fill
                    unoptimized={isSvg}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    onError={() => handleImageError(item.id)}
                    className={cn(
                      "object-cover transition-transform duration-300 group-hover:scale-[1.03]",
                      isOutOfStock && "opacity-70",
                    )}
                  />

                  {(discountPercent > 0 || isOutOfStock) && (
                    <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
                      {discountPercent > 0 && (
                        <Badge variant="brand">-{discountPercent}%</Badge>
                      )}
                      {isOutOfStock && (
                        <Badge variant="danger">Rasprodato</Badge>
                      )}
                    </div>
                  )}
                </Link>

                <div className="space-y-2 p-4 pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold tracking-wider text-brand-light uppercase">
                      {item.brand}
                    </span>

                    {reviewCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-foreground/75">
                        <Star
                          className="h-3.5 w-3.5 fill-star text-star"
                          aria-hidden="true"
                        />
                        <span className="font-medium text-foreground">
                          {ratingValue.toFixed(1)}
                        </span>
                        <span className="text-foreground/55">
                          ({reviewCount})
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display text-base font-medium leading-snug text-foreground">
                      <Link
                        href={`/proizvodi/${item.slug}`}
                        className="rounded-[4px] transition-colors hover:text-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        {item.name}
                      </Link>
                    </h3>

                    {item.size_label && (
                      <p className="text-xs text-foreground/60">
                        Pakovanje: {item.size_label}
                      </p>
                    )}
                  </div>

                  {item.short_description && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-foreground/75">
                      {item.short_description}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-border/10 p-4 pt-3">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-lg font-semibold text-foreground">
                    {formatPriceRSD(effectivePrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs text-foreground/50 line-through">
                      {formatPriceRSD(item.price)}
                    </span>
                  )}
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isOutOfStock}
                  leftIcon={
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  }
                  onClick={() => handleAddCrossSell(item)}
                  className="w-full"
                >
                  {isOutOfStock ? "Rasprodato" : "Dodaj u korpu"}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
