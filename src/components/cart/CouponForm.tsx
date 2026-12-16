"use client";

import * as React from "react";
import { Tag, X } from "lucide-react";
import { Button, Input, useToast } from "@/components/ui";
import type { AppliedCoupon } from "@/hooks/useCart";
import type { DiscountType } from "@/lib/pricing/calculator";
import { cn, formatPriceRSD } from "@/lib/utils/format";

export interface CouponFormProps {
  subtotal: number;
  appliedCoupon: AppliedCoupon | null;
  onApplyCoupon: (
    coupon: Omit<AppliedCoupon, "discountAmount"> & { discountAmount?: number },
  ) => void;
  onRemoveCoupon: () => void;
  disabled?: boolean;
  className?: string;
}

interface ValidateCouponApiResponse {
  data: {
    valid: true;
    code: string;
    discountType: DiscountType;
    discountValue: number;
    discountAmount: number;
  } | null;
  error: string | null;
}

export function CouponForm({
  subtotal,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  disabled = false,
  className,
}: CouponFormProps) {
  const { toast } = useToast();
  const [code, setCode] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const lastValidatedSubtotalRef = React.useRef<number | null>(null);

  // Automatska tiha revalidacija aktivnog kupona kada se promeni osnovica (subtotal)
  React.useEffect(() => {
    if (!appliedCoupon || subtotal <= 0) {
      lastValidatedSubtotalRef.current = null;
      return;
    }

    if (lastValidatedSubtotalRef.current === subtotal) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: appliedCoupon.code,
            subtotal,
          }),
        });

        const payload = (await response.json()) as ValidateCouponApiResponse;

        if (cancelled) return;

        if (!response.ok || !payload.data) {
          lastValidatedSubtotalRef.current = null;
          onRemoveCoupon();
          setErrorMessage(
            payload.error ??
              "Uslovi za primenu promo koda više nisu ispunjeni.",
          );
          return;
        }

        lastValidatedSubtotalRef.current = subtotal;
        onApplyCoupon({
          code: payload.data.code,
          discountType: payload.data.discountType,
          discountValue: payload.data.discountValue,
          discountAmount: payload.data.discountAmount,
        });
      } catch {
        // Zadržavamo postojeći lokalni obračun ako je mreža trenutno nedostupna
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [appliedCoupon, subtotal, onApplyCoupon, onRemoveCoupon]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled || isSubmitting) return;

    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      setErrorMessage("Unesite promo kod.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: normalizedCode,
          subtotal,
        }),
      });

      const payload = (await response.json()) as ValidateCouponApiResponse;

      if (!response.ok || !payload.data) {
        setErrorMessage(payload.error ?? "Uneti promo kod nije važeći.");
        return;
      }

      lastValidatedSubtotalRef.current = subtotal;
      onApplyCoupon({
        code: payload.data.code,
        discountType: payload.data.discountType,
        discountValue: payload.data.discountValue,
        discountAmount: payload.data.discountAmount,
      });

      setCode("");
      setErrorMessage(null);

      toast({
        title: "Promo kod je primenjen",
        description: `${payload.data.code} — ušteda ${formatPriceRSD(
          payload.data.discountAmount,
        )}`,
        variant: "success",
      });
    } catch {
      setErrorMessage(
        "Došlo je do greške pri proveri promo koda. Pokušajte ponovo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = () => {
    lastValidatedSubtotalRef.current = null;
    setErrorMessage(null);
    onRemoveCoupon();
    toast({
      title: "Promo kod je uklonjen",
      variant: "info",
    });
  };

  if (appliedCoupon) {
    const discountLabel =
      appliedCoupon.discountType === "percent"
        ? `-${appliedCoupon.discountValue}% (${formatPriceRSD(
            appliedCoupon.discountAmount,
          )})`
        : `-${formatPriceRSD(appliedCoupon.discountAmount)}`;

    return (
      <div className={cn("space-y-2", className)}>
        <p className="text-sm font-medium text-foreground">Promo kod</p>

        <div className="flex items-center justify-between gap-3 rounded-[4px] border border-success/40 bg-surface-2 p-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Tag className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-semibold tracking-wider text-foreground">
                {appliedCoupon.code}
              </p>
              <p className="text-xs text-success">
                Primenjen popust: {discountLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Ukloni promo kod ${appliedCoupon.code}`}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-border/20 bg-surface text-foreground/75 transition-colors hover:border-danger/40 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <label
        htmlFor="cart-coupon-input"
        className="block text-sm font-medium text-foreground"
      >
        Promo kod
      </label>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2.5 sm:flex-row sm:items-start"
      >
        <div className="min-w-0 flex-1">
          <Input
            id="cart-coupon-input"
            type="text"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Unesite promo kod"
            autoComplete="off"
            spellCheck={false}
            disabled={disabled || isSubmitting}
            error={errorMessage ?? undefined}
            className="uppercase"
          />
        </div>

        <Button
          type="submit"
          variant="secondary"
          size="md"
          isLoading={isSubmitting}
          disabled={disabled || isSubmitting || code.trim().length === 0}
          className="h-11 shrink-0 sm:w-auto"
        >
          {isSubmitting ? "Provera..." : "Primeni"}
        </Button>
      </form>
    </div>
  );
}
