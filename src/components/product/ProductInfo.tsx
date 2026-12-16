"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { Badge, Button, useToast } from "@/components/ui";
import { useCart } from "@/hooks/useCart";
import type { ProductWithCategory } from "@/lib/data/products";
import { cn, formatPriceRSD } from "@/lib/utils/format";
import { ShareButtons } from "./ShareButtons";
import { WishlistButton } from "./WishlistButton";

export interface ProductInfoProps {
  product: ProductWithCategory;
  initialWishlisted?: boolean;
  checkWishlistOnMount?: boolean;
  onAddToCart?: (payload: {
    product: ProductWithCategory;
    quantity: number;
    addedVia: "direct";
  }) => void;
  onReviewsAnchorClick?: () => void;
  className?: string;
}

export function ProductInfo({
  product,
  initialWishlisted,
  checkWishlistOnMount,
  onAddToCart,
  onReviewsAnchorClick,
  className,
}: ProductInfoProps) {
  const { toast } = useToast();
  const addItem = useCart((state) => state.addItem);
  const [quantity, setQuantity] = React.useState<number>(1);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const maxQuantity = isOutOfStock ? 1 : Math.min(product.stock, 10);

  React.useEffect(() => {
    setQuantity(1);
  }, [product.id]);

  const hasDiscount =
    product.sale_price !== null && product.sale_price < product.price;
  const effectivePrice = hasDiscount ? product.sale_price! : product.price;
  const savingsAmount = hasDiscount ? product.price - product.sale_price! : 0;

  const ratingValue = Number(product.avg_rating ?? 0);
  const roundedStars = Math.round(ratingValue);
  const reviewCount = Number(product.review_count ?? 0);

  const shouldCheckWishlistOnMount =
    checkWishlistOnMount ?? initialWishlisted === undefined;

  const handleDecreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncreaseQuantity = () => {
    setQuantity((prev) => Math.min(maxQuantity, prev + 1));
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addItem({
      product,
      quantity,
      addedVia: "direct",
    });

    onAddToCart?.({
      product,
      quantity,
      addedVia: "direct",
    });

    toast({
      title: "Dodato u korpu",
      description: `${quantity} × ${product.name} (${formatPriceRSD(
        effectivePrice * quantity,
      )})`,
      variant: "success",
    });
  };

  const handleReviewsClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onReviewsAnchorClick) {
      event.preventDefault();
      onReviewsAnchorClick();
    }
  };

  const specItems: { label: string; value: string }[] = [
    ...(product.size_label
      ? [{ label: "Pakovanje / zapremina", value: product.size_label }]
      : []),
    ...(product.hair_type
      ? [{ label: "Tip kose", value: product.hair_type }]
      : []),
    ...(product.brand ? [{ label: "Brend", value: product.brand }] : []),
  ];

  const getReviewCountLabel = (count: number): string => {
    if (count === 0) return "Još nema recenzija";
    if (count === 1) return "1 recenzija";
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return `${count} recenzije`;
    }
    return `${count} recenzija`;
  };

  return (
    <div className={cn("flex flex-col space-y-5", className)}>
      {/* Brend i kategorija */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-semibold tracking-wider text-brand-light uppercase">
          {product.brand}
        </span>

        {product.categories && (
          <>
            <span aria-hidden="true" className="text-foreground/30">
              •
            </span>
            <Link
              href={`/kategorija/${product.categories.slug}`}
              className="rounded-[4px] border border-border/15 bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-foreground/80 transition-colors hover:border-border/35 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {product.categories.name}
            </Link>
          </>
        )}
      </div>

      {/* Naslov proizvoda */}
      <div className="space-y-2">
        <h1 className="text-section font-display tracking-tighter text-foreground">
          {product.name}
        </h1>

        {/* Ocena i status zaliha */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="#recenzije"
            onClick={handleReviewsClick}
            className="inline-flex items-center gap-1.5 rounded-[4px] text-sm text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <span
              className="inline-flex items-center gap-0.5"
              aria-hidden="true"
            >
              {[1, 2, 3, 4, 5].map((starIndex) => (
                <Star
                  key={starIndex}
                  className={cn(
                    "h-4 w-4",
                    starIndex <= roundedStars
                      ? "fill-star text-star"
                      : "text-foreground/25",
                  )}
                />
              ))}
            </span>
            {reviewCount > 0 && (
              <span className="font-semibold text-foreground">
                {ratingValue.toFixed(1)}
              </span>
            )}
            <span className="text-foreground/65">
              ({getReviewCountLabel(reviewCount)})
            </span>
          </a>

          <span aria-hidden="true" className="text-foreground/25">
            |
          </span>

          {isOutOfStock ? (
            <Badge variant="danger">Rasprodato</Badge>
          ) : isLowStock ? (
            <Badge variant="outline">Poslednji komadi na stanju</Badge>
          ) : (
            <Badge variant="success">Na stanju</Badge>
          )}
        </div>
      </div>

      {/* Cena i ušteda */}
      <div className="rounded-[4px] border border-border/15 bg-surface p-4">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {formatPriceRSD(effectivePrice)}
          </span>

          {hasDiscount && (
            <>
              <span className="text-base text-foreground/50 line-through">
                {formatPriceRSD(product.price)}
              </span>
              <Badge variant="brand">
                Ušteda {formatPriceRSD(savingsAmount)}
              </Badge>
            </>
          )}
        </div>
        <p className="mt-1 text-xs text-foreground/60">
          Cena je izražena u dinarima (RSD) sa uračunatim PDV-om.
        </p>
      </div>

      {/* Kratak i detaljan opis */}
      {(product.short_description || product.description) && (
        <div className="space-y-2.5">
          {product.short_description && (
            <p className="text-base leading-relaxed text-foreground/90">
              {product.short_description}
            </p>
          )}

          {product.description &&
            product.description.trim() !==
              (product.short_description ?? "").trim() && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/75">
                {product.description}
              </p>
            )}
        </div>
      )}

      {/* Specifikacije proizvoda */}
      {specItems.length > 0 && (
        <dl className="grid grid-cols-1 gap-2.5 rounded-[4px] border border-border/15 bg-surface p-4 sm:grid-cols-2">
          {specItems.map((item) => (
            <div key={item.label} className="space-y-0.5">
              <dt className="text-xs text-foreground/60">{item.label}</dt>
              <dd className="text-sm font-medium text-foreground">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {/* Izbor količine, Dodaj u korpu i Lista želja */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          {/* Steper količine */}
          <div
            role="group"
            aria-label="Izbor količine"
            className={cn(
              "inline-flex h-12 items-center justify-between rounded-[4px] border border-border/20 bg-surface px-1 sm:w-36",
              isOutOfStock && "opacity-50",
            )}
          >
            <button
              type="button"
              onClick={handleDecreaseQuantity}
              disabled={isOutOfStock || quantity <= 1}
              aria-label="Smanji količinu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] text-foreground/80 transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>

            <span
              aria-live="polite"
              className="min-w-8 text-center text-sm font-semibold text-foreground"
            >
              {quantity}
            </span>

            <button
              type="button"
              onClick={handleIncreaseQuantity}
              disabled={isOutOfStock || quantity >= maxQuantity}
              aria-label="Povećaj količinu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] text-foreground/80 transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Glavno dugme Dodaj u korpu */}
          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={isOutOfStock}
            leftIcon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
            onClick={handleAddToCart}
            className="flex-1"
          >
            {isOutOfStock ? "Trenutno nedostupno" : "Dodaj u korpu"}
          </Button>
        </div>

        {/* Dugme za listu želja */}
        <div>
          <WishlistButton
            productId={product.id}
            initialWishlisted={initialWishlisted}
            checkInitialOnMount={shouldCheckWishlistOnMount}
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      {/* Deljenje proizvoda */}
      <div className="border-t border-border/15 pt-4">
        <ShareButtons productName={product.name} productSlug={product.slug} />
      </div>
    </div>
  );
}
