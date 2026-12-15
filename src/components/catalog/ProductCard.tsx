import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { ProductWithCategory } from "@/lib/data/products";
import { cn, formatPriceRSD } from "@/lib/utils/format";
import { Badge, buttonVariants } from "@/components/ui";

const PLACEHOLDER_IMAGE = "/vectors/placeholder.svg";

export interface ProductCardProps {
  product: ProductWithCategory;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const firstImage = product.images?.[0]?.trim();
  const imageSrc =
    firstImage && firstImage.length > 0 ? firstImage : PLACEHOLDER_IMAGE;
  const isSvg = imageSrc.toLowerCase().endsWith(".svg");

  const hasDiscount =
    typeof product.sale_price === "number" &&
    product.sale_price >= 0 &&
    product.sale_price < product.price;

  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(
          ((product.price - product.sale_price!) / product.price) * 100,
        )
      : 0;

  const effectivePrice = hasDiscount ? product.sale_price! : product.price;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <article className={cn("group h-full", className)}>
      <Link
        href={`/proizvodi/${product.slug}`}
        aria-label={`Pogledaj detalje proizvoda ${product.name}`}
        className="flex h-full flex-col overflow-hidden rounded-[4px] border border-border/15 bg-surface text-foreground transition-colors duration-200 hover:border-border/35 hover:bg-surface-2/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {/* Fotografija proizvoda i statusni bedževi */}
        <div className="relative aspect-square w-full overflow-hidden border-b border-border/10 bg-surface-2">
          <Image
            src={imageSrc}
            alt={`${product.name} — ${product.brand}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={isSvg}
            className={cn(
              "object-cover transition-transform duration-300 group-hover:scale-[1.03]",
              isOutOfStock && "opacity-65",
            )}
          />

          {/* Gornji levi bedževi: popust i zalihe */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
            {hasDiscount && discountPercent > 0 && (
              <Badge variant="brand">-{discountPercent}%</Badge>
            )}

            {isOutOfStock ? (
              <Badge variant="danger">Rasprodato</Badge>
            ) : (
              isLowStock && <Badge variant="star">Poslednji komadi</Badge>
            )}
          </div>

          {/* Gornji desni bedž: zapremina / pakovanje */}
          {product.size_label && (
            <div className="absolute top-3 right-3">
              <Badge
                variant="default"
                className="bg-background/85 backdrop-blur-xs"
              >
                {product.size_label}
              </Badge>
            </div>
          )}
        </div>

        {/* Sadržaj kartice */}
        <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-2">
            {/* Brend, kategorija i prosečna ocena */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-medium uppercase tracking-wider text-foreground/70">
                {product.brand}
                {product.categories?.name
                  ? ` • ${product.categories.name}`
                  : ""}
              </span>

              {product.review_count > 0 ? (
                <span
                  className="inline-flex shrink-0 items-center gap-1 text-foreground/85"
                  aria-label={`Prosečna ocena ${Number(product.avg_rating).toFixed(1)} od 5 na osnovu ${product.review_count} recenzija`}
                >
                  <Star
                    className="h-3.5 w-3.5 fill-star text-star"
                    aria-hidden="true"
                  />
                  <span className="font-medium">
                    {Number(product.avg_rating).toFixed(1)}
                  </span>
                  <span className="text-foreground/55">
                    ({product.review_count})
                  </span>
                </span>
              ) : (
                <span className="shrink-0 text-foreground/50">Novo</span>
              )}
            </div>

            {/* Naziv preparata */}
            <h3 className="line-clamp-2 font-display text-lg font-medium leading-snug tracking-tight text-foreground">
              {product.name}
            </h3>

            {/* Kratak opis */}
            <p className="line-clamp-2 text-sm leading-relaxed text-foreground/70">
              {product.short_description}
            </p>

            {/* Tip kose (ako postoji) */}
            {product.hair_type && (
              <p className="pt-0.5 text-xs text-foreground/55">
                Tip kose:{" "}
                <span className="text-foreground/80">{product.hair_type}</span>
              </p>
            )}
          </div>

          {/* Cena i dugme za detalje */}
          <div className="mt-auto flex flex-col gap-3 border-t border-border/15 pt-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-xl font-medium tracking-tight text-foreground">
                  {formatPriceRSD(effectivePrice)}
                </span>

                {hasDiscount && (
                  <span className="text-xs text-foreground/45 line-through">
                    {formatPriceRSD(product.price)}
                  </span>
                )}
              </div>

              {isOutOfStock ? (
                <span className="text-xs font-medium text-danger">
                  Nema na stanju
                </span>
              ) : (
                <span className="text-xs text-foreground/60">Na stanju</span>
              )}
            </div>

            <span
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "w-full justify-between transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-foreground",
              )}
            >
              <span>Detaljnije o proizvodu</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
