"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, CreditCard, Lock, Tag } from "lucide-react";
import { Button } from "@/components/ui";
import type {
  AppliedCoupon,
  CartItem,
  CartTotalsSummary,
} from "@/hooks/useCart";
import type { DeliveryMethod } from "@/lib/pricing/calculator";
import { cn, formatPriceRSD } from "@/lib/utils/format";
import type { PaymentMethod } from "./PaymentMethodToggle";

const FALLBACK_IMAGE = "/vectors/placeholder.svg";

export interface OrderReviewProps {
  items: readonly CartItem[];
  summary: CartTotalsSummary;
  appliedCoupon: AppliedCoupon | null;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  isSubmitting?: boolean;
  disabled?: boolean;
  formId?: string;
  className?: string;
}

export function OrderReview({
  items,
  summary,
  appliedCoupon,
  deliveryMethod,
  paymentMethod,
  isSubmitting = false,
  disabled = false,
  formId = "checkout-form",
  className,
}: OrderReviewProps) {
  const [failedImages, setFailedImages] = React.useState<
    Record<string, boolean>
  >({});

  const handleImageError = (productId: string) => {
    setFailedImages((prev) => {
      if (prev[productId]) return prev;
      return { ...prev, [productId]: true };
    });
  };

  const isSubmitDisabled = disabled || isSubmitting || items.length === 0;

  return (
    <aside
      aria-labelledby="order-review-heading"
      className={cn(
        "space-y-5 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6 lg:sticky lg:top-28",
        className,
      )}
    >
      {/* Zaglavlje pregleda porudžbine */}
      <div className="flex items-baseline justify-between gap-3 border-b border-border/15 pb-3.5">
        <h2
          id="order-review-heading"
          className="font-display text-xl font-medium text-foreground"
        >
          Pregled porudžbine
        </h2>

        <Link
          href="/korpa"
          className="rounded-[4px] text-xs font-medium text-brand-light transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Izmeni korpu
        </Link>
      </div>

      {/* Lista stavki u porudžbini */}
      <ul
        aria-label="Stavke u porudžbini"
        className="max-h-72 divide-y divide-border/10 overflow-y-auto pr-1"
      >
        {items.map((item) => {
          const rawSrc = item.image?.trim() || FALLBACK_IMAGE;
          const imageSrc = failedImages[item.productId]
            ? FALLBACK_IMAGE
            : rawSrc;
          const isSvg = imageSrc.toLowerCase().endsWith(".svg");
          const lineTotal = item.unitPrice * item.quantity;

          return (
            <li
              key={item.productId}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[4px] border border-border/15 bg-surface-2">
                  <Image
                    src={imageSrc}
                    alt={item.name}
                    fill
                    unoptimized={isSvg}
                    sizes="48px"
                    onError={() => handleImageError(item.productId)}
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 space-y-0.5">
                  <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                    {item.name}
                  </p>
                  <p className="text-xs text-foreground/65">
                    {item.quantity} &times; {formatPriceRSD(item.unitPrice)}
                    {item.sizeLabel ? ` • ${item.sizeLabel}` : ""}
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-sm font-semibold text-foreground">
                {formatPriceRSD(lineTotal)}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Primenjeni promo kod */}
      {appliedCoupon && (
        <div className="flex items-center justify-between gap-3 rounded-[4px] border border-success/35 bg-surface-2 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <Tag
              className="h-3.5 w-3.5 shrink-0 text-success"
              aria-hidden="true"
            />
            <span className="text-foreground/80">
              Promo kod:{" "}
              <span className="font-mono font-semibold text-foreground">
                {appliedCoupon.code}
              </span>
            </span>
          </div>

          <span className="font-medium text-success">
            -{formatPriceRSD(summary.discountTotal)}
          </span>
        </div>
      )}

      {/* Specifikacija troškova */}
      <dl className="space-y-2.5 border-t border-border/15 pt-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-foreground/75">Vrednost proizvoda</dt>
          <dd className="font-medium text-foreground">
            {formatPriceRSD(summary.subtotal)}
          </dd>
        </div>

        {summary.discountTotal > 0 && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-success">Popust</dt>
            <dd className="font-medium text-success">
              -{formatPriceRSD(summary.discountTotal)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <dt className="text-foreground/75">
            {deliveryMethod === "pickup"
              ? "Preuzimanje u salonu"
              : "Kurirska dostava"}
          </dt>
          <dd
            className={cn(
              "font-medium",
              summary.shippingTotal === 0 ? "text-success" : "text-foreground",
            )}
          >
            {summary.shippingTotal === 0
              ? "Besplatno"
              : formatPriceRSD(summary.shippingTotal)}
          </dd>
        </div>
      </dl>

      {/* Ukupan iznos za plaćanje */}
      <div className="border-t border-border/15 pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="font-display text-base font-medium text-foreground">
              Ukupno za plaćanje
            </p>
            <p className="text-xs text-foreground/60">Sa uračunatim PDV-om</p>
          </div>

          <p className="font-display text-2xl font-bold tracking-tight text-foreground">
            {formatPriceRSD(summary.total)}
          </p>
        </div>
      </div>

      {/* Završno CTA dugme povezano sa checkout formom */}
      <div className="space-y-2.5 pt-1">
        <Button
          type="submit"
          form={formId}
          variant="primary"
          size="lg"
          disabled={isSubmitDisabled}
          isLoading={isSubmitting}
          leftIcon={
            paymentMethod === "card" ? (
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            )
          }
          className="w-full"
        >
          {paymentMethod === "card"
            ? "Nastavi na plaćanje karticom"
            : "Potvrdi porudžbinu"}
        </Button>

        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-foreground/60">
          <Lock
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
            aria-hidden="true"
          />
          <span>
            Potvrdom porudžbine prihvatate uslove kupovine u webshop-u Savić
            Studio.
          </span>
        </p>
      </div>
    </aside>
  );
}
