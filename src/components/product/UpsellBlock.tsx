"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { Badge, Button, useToast } from "@/components/ui";
import { useCart } from "@/hooks/useCart";
import type { ProductRow } from "@/lib/data/products";
import { cn, formatPriceRSD } from "@/lib/utils/format";

const FALLBACK_IMAGE = "/vectors/placeholder.svg";

export interface UpsellBlockProps {
  currentProduct: Pick<ProductRow, "id" | "name" | "price" | "sale_price">;
  upsellProducts: ProductRow[];
  onAddToCart?: (payload: {
    product: ProductRow;
    quantity: number;
    addedVia: "upsell";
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

export function UpsellBlock({
  currentProduct,
  upsellProducts,
  onAddToCart,
  className,
}: UpsellBlockProps) {
  const { toast } = useToast();
  const addItem = useCart((state) => state.addItem);
  const [failedImages, setFailedImages] = React.useState<
    Record<string, boolean>
  >({});

  if (!upsellProducts || upsellProducts.length === 0) {
    return null;
  }

  const currentEffectivePrice = getEffectivePrice(currentProduct);

  const handleImageError = (productId: string) => {
    setFailedImages((prev) => {
      if (prev[productId]) return prev;
      return { ...prev, [productId]: true };
    });
  };

  const handleAddUpsell = (item: ProductRow) => {
    if (item.stock <= 0) return;

    const itemPrice = getEffectivePrice(item);

    addItem({
      product: item,
      quantity: 1,
      addedVia: "upsell",
    });

    onAddToCart?.({
      product: item,
      quantity: 1,
      addedVia: "upsell",
    });

    toast({
      title: "Nadogradnja dodata u korpu",
      description: `${item.name} (${formatPriceRSD(itemPrice)})`,
      variant: "success",
    });
  };

  return (
    <section
      aria-labelledby="upsell-block-heading"
      className={cn(
        "rounded-[4px] border border-brand/35 bg-surface p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="brand">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nadogradi</span>
            </Badge>
            <h2
              id="upsell-block-heading"
              className="font-display text-lg font-medium text-foreground sm:text-xl"
            >
              Preporučeno veće ili naprednije pakovanje
            </h2>
          </div>
          <p className="text-sm text-foreground/70">
            Ostvari bolju vrednost prelaskom na izdašnije pakovanje ili
            kompletan paket nege.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {upsellProducts.map((item) => {
          const itemEffectivePrice = getEffectivePrice(item);
          const hasItemDiscount = itemEffectivePrice < item.price;
          const priceDiff = itemEffectivePrice - currentEffectivePrice;
          const isOutOfStock = item.stock <= 0;

          const rawSrc =
            Array.isArray(item.images) && item.images.length > 0
              ? item.images[0]?.trim() || FALLBACK_IMAGE
              : FALLBACK_IMAGE;
          const imageSrc = failedImages[item.id] ? FALLBACK_IMAGE : rawSrc;
          const isSvg = imageSrc.toLowerCase().endsWith(".svg");

          return (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-[4px] border border-border/15 bg-surface-2 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <Link
                  href={`/proizvodi/${item.slug}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[4px] border border-border/15 bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-24 sm:w-24"
                >
                  <Image
                    src={imageSrc}
                    alt={item.name}
                    fill
                    unoptimized={isSvg}
                    sizes="96px"
                    onError={() => handleImageError(item.id)}
                    className="object-cover"
                  />
                </Link>

                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium tracking-wider text-brand-light uppercase">
                      {item.brand}
                    </span>
                    {item.size_label && (
                      <span className="rounded-[4px] border border-border/15 bg-surface px-2 py-0.5 text-xs text-foreground/75">
                        {item.size_label}
                      </span>
                    )}
                    {priceDiff > 0 ? (
                      <Badge variant="outline">
                        +{formatPriceRSD(priceDiff)} u odnosu na ovaj artikal
                      </Badge>
                    ) : priceDiff === 0 ? (
                      <Badge variant="success">Ista cena</Badge>
                    ) : (
                      <Badge variant="success">
                        Povoljnije za {formatPriceRSD(Math.abs(priceDiff))}
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-display text-base font-medium text-foreground sm:text-lg">
                    <Link
                      href={`/proizvodi/${item.slug}`}
                      className="rounded-[4px] transition-colors hover:text-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      {item.name}
                    </Link>
                  </h3>

                  {item.short_description && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-foreground/75 sm:text-sm">
                      {item.short_description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
                    <span className="font-display text-lg font-semibold text-foreground">
                      {formatPriceRSD(itemEffectivePrice)}
                    </span>
                    {hasItemDiscount && (
                      <span className="text-xs text-foreground/50 line-through">
                        {formatPriceRSD(item.price)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-row items-center gap-2 sm:flex-col sm:items-stretch">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isOutOfStock}
                  leftIcon={
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  }
                  onClick={() => handleAddUpsell(item)}
                >
                  {isOutOfStock ? "Rasprodato" : "Dodaj nadogradnju"}
                </Button>

                <Link
                  href={`/proizvodi/${item.slug}`}
                  className="inline-flex h-9 items-center justify-center rounded-[4px] border border-border/20 bg-transparent px-3 text-xs font-medium text-foreground/85 transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Pogledaj detalje
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
