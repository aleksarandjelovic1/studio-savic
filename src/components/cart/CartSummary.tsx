"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Truck } from "lucide-react";
import { Button } from "@/components/ui";
import type { AppliedCoupon, CartTotalsSummary } from "@/hooks/useCart";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/pricing/calculator";
import { cn, formatPriceRSD } from "@/lib/utils/format";
import { CouponForm } from "./CouponForm";

export interface CartSummaryProps {
  summary: CartTotalsSummary;
  appliedCoupon: AppliedCoupon | null;
  onApplyCoupon: (
    coupon: Omit<AppliedCoupon, "discountAmount"> & { discountAmount?: number },
  ) => void;
  onRemoveCoupon: () => void;
  disabled?: boolean;
  className?: string;
}

function formatItemsCountSR(count: number): string {
  if (count === 1) return "1 artikal";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} artikla`;
  }
  return `${count} artikala`;
}

export function CartSummary({
  summary,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  disabled = false,
  className,
}: CartSummaryProps) {
  const isFreeDeliveryUnlocked = summary.remainingForFreeDelivery === 0;
  const progressPercent = isFreeDeliveryUnlocked
    ? 100
    : Math.min(
        100,
        Math.max(
          0,
          Math.round(
            (summary.amountAfterDiscount / FREE_DELIVERY_THRESHOLD) * 100,
          ),
        ),
      );

  const isCheckoutDisabled = disabled || summary.totalItems === 0;

  return (
    <aside
      aria-labelledby="cart-summary-heading"
      className={cn(
        "space-y-5 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6 lg:sticky lg:top-28",
        className,
      )}
    >
      {/* Zaglavlje pregleda */}
      <div className="flex items-baseline justify-between gap-2 border-b border-border/15 pb-3.5">
        <h2
          id="cart-summary-heading"
          className="font-display text-xl font-medium text-foreground"
        >
          Pregled korpe
        </h2>
        <span className="text-xs text-foreground/65">
          {formatItemsCountSR(summary.totalItems)}
        </span>
      </div>

      {/* Indikator besplatne dostave */}
      <div className="space-y-2.5 rounded-[4px] border border-border/15 bg-surface-2 p-3.5">
        {isFreeDeliveryUnlocked ? (
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <p className="text-xs font-medium leading-relaxed text-success">
              Ostvarili ste besplatnu kurirsku dostavu!
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-2.5">
            <Truck
              className="mt-0.5 h-4 w-4 shrink-0 text-brand-light"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-foreground/85">
              Dodajte još{" "}
              <span className="font-semibold text-foreground">
                {formatPriceRSD(summary.remainingForFreeDelivery)}
              </span>{" "}
              za besplatnu kurirsku dostavu.
            </p>
          </div>
        )}

        <div
          role="progressbar"
          aria-label="Napredak do besplatne kurirske dostave"
          aria-valuemin={0}
          aria-valuemax={FREE_DELIVERY_THRESHOLD}
          aria-valuenow={Math.min(
            summary.amountAfterDiscount,
            FREE_DELIVERY_THRESHOLD,
          )}
          className="h-1.5 w-full overflow-hidden rounded-[4px] bg-surface-3"
        >
          <div
            style={{ width: `${progressPercent}%` }}
            className={cn(
              "h-full rounded-[4px] transition-all duration-300",
              isFreeDeliveryUnlocked ? "bg-success" : "bg-brand",
            )}
          />
        </div>
      </div>

      {/* Unos / prikaz promo koda */}
      <div className="border-t border-border/15 pt-4">
        <CouponForm
          subtotal={summary.subtotal}
          appliedCoupon={appliedCoupon}
          onApplyCoupon={onApplyCoupon}
          onRemoveCoupon={onRemoveCoupon}
          disabled={isCheckoutDisabled}
        />
      </div>

      {/* Obračun stavki */}
      <dl className="space-y-3 border-t border-border/15 pt-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-foreground/75">Vrednost proizvoda</dt>
          <dd className="font-medium text-foreground">
            {formatPriceRSD(summary.subtotal)}
          </dd>
        </div>

        {summary.discountTotal > 0 && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-success">
              Popust{appliedCoupon ? ` (${appliedCoupon.code})` : ""}
            </dt>
            <dd className="font-medium text-success">
              -{formatPriceRSD(summary.discountTotal)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <dt className="text-foreground/75">Kurirska dostava</dt>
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

        <p className="text-xs leading-relaxed text-foreground/60">
          Lično preuzimanje u salonu (Stari Banovci) je uvek besplatno (0 RSD).
        </p>
      </dl>

      {/* Ukupan iznos */}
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

      {/* CTA dugmad */}
      <div className="space-y-2.5 pt-1">
        {isCheckoutDisabled ? (
          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled
            rightIcon={<ArrowRight className="h-5 w-5" aria-hidden="true" />}
            className="w-full"
          >
            Nastavi na plaćanje
          </Button>
        ) : (
          <Link
            href="/checkout"
            className="block w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <Button
              type="button"
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-5 w-5" aria-hidden="true" />}
              className="w-full"
            >
              Nastavi na plaćanje
            </Button>
          </Link>
        )}

        <Link
          href="/proizvodi"
          className="inline-flex w-full items-center justify-center rounded-[4px] py-2 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Nastavi kupovinu
        </Link>
      </div>
    </aside>
  );
}
