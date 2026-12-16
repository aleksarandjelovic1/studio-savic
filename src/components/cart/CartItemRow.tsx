"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Badge, useToast } from "@/components/ui";
import { getMaxAllowedQuantity, type CartItem } from "@/hooks/useCart";
import { cn, formatPriceRSD } from "@/lib/utils/format";

const FALLBACK_IMAGE = "/vectors/placeholder.svg";

export interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  className?: string;
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
  className,
}: CartItemRowProps) {
  const { toast } = useToast();
  const [imageFailed, setImageFailed] = React.useState(false);

  const rawSrc = item.image?.trim() || FALLBACK_IMAGE;
  const imageSrc = imageFailed ? FALLBACK_IMAGE : rawSrc;
  const isSvg = imageSrc.toLowerCase().endsWith(".svg");

  const hasDiscount =
    item.salePrice !== null &&
    item.salePrice >= 0 &&
    item.salePrice < item.price;

  const maxAllowed = Math.max(1, getMaxAllowedQuantity(item.stock));
  const lineTotal = item.unitPrice * item.quantity;

  const handleDecrease = () => {
    if (item.quantity <= 1) return;
    onUpdateQuantity(item.productId, item.quantity - 1);
  };

  const handleIncrease = () => {
    if (item.quantity >= maxAllowed) return;
    onUpdateQuantity(item.productId, item.quantity + 1);
  };

  const handleRemove = () => {
    onRemove(item.productId);
    toast({
      title: "Stavka uklonjena iz korpe",
      description: item.name,
      variant: "info",
    });
  };

  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-[4px] border border-border/15 bg-surface p-4 transition-colors hover:border-border/30 sm:flex-row sm:items-center sm:justify-between sm:p-5",
        className,
      )}
    >
      {/* Leva celina: fotografija i informacije o proizvodu */}
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <Link
          href={`/proizvodi/${item.slug}`}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[4px] border border-border/15 bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-24 sm:w-24"
        >
          <Image
            src={imageSrc}
            alt={item.name}
            fill
            unoptimized={isSvg}
            sizes="96px"
            onError={() => setImageFailed(true)}
            className="object-cover"
          />
        </Link>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-wider text-brand-light uppercase">
              {item.brand}
            </span>

            {item.sizeLabel && (
              <span className="text-xs text-foreground/65">
                • {item.sizeLabel}
              </span>
            )}

            {item.addedVia === "upsell" && (
              <Badge variant="brand">Nadogradnja</Badge>
            )}

            {item.addedVia === "cross_sell" && (
              <Badge variant="outline">Dopuna</Badge>
            )}
          </div>

          <h3 className="font-display text-base font-medium leading-snug text-foreground sm:text-lg">
            <Link
              href={`/proizvodi/${item.slug}`}
              className="rounded-[4px] transition-colors hover:text-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {item.name}
            </Link>
          </h3>

          <div className="flex flex-wrap items-baseline gap-2 text-xs sm:text-sm">
            <span className="text-foreground/75">
              {formatPriceRSD(item.unitPrice)} / kom
            </span>
            {hasDiscount && (
              <span className="text-xs text-foreground/45 line-through">
                {formatPriceRSD(item.price)}
              </span>
            )}
          </div>

          {item.stock > 0 && item.stock <= 5 && (
            <p className="text-xs text-star">
              Preostalo još {item.stock} kom. na stanju
            </p>
          )}
        </div>
      </div>

      {/* Desna celina: steper količine, ukupna cena stavke i uklanjanje */}
      <div className="flex items-center justify-between gap-4 border-t border-border/10 pt-3 sm:shrink-0 sm:justify-end sm:border-t-0 sm:pt-0">
        <div
          role="group"
          aria-label={`Količina za ${item.name}`}
          className="inline-flex h-10 items-center rounded-[4px] border border-border/20 bg-surface-2 px-1"
        >
          <button
            type="button"
            onClick={handleDecrease}
            disabled={item.quantity <= 1}
            aria-label={`Smanji količinu za ${item.name}`}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] text-foreground/80 transition-colors hover:bg-surface-3 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <span
            aria-live="polite"
            className="min-w-8 text-center text-sm font-semibold text-foreground"
          >
            {item.quantity}
          </span>

          <button
            type="button"
            onClick={handleIncrease}
            disabled={item.quantity >= maxAllowed}
            aria-label={`Povećaj količinu za ${item.name}`}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] text-foreground/80 transition-colors hover:bg-surface-3 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-display text-base font-semibold text-foreground sm:min-w-28 sm:text-right sm:text-lg">
            {formatPriceRSD(lineTotal)}
          </span>

          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Ukloni ${item.name} iz korpe`}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border border-border/15 bg-surface-2 text-foreground/70 transition-colors hover:border-danger/40 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
