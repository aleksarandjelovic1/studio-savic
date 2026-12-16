"use client";

import * as React from "react";
import { Store, Truck } from "lucide-react";
import { Badge } from "@/components/ui";
import { SALON_INFO } from "@/lib/content/salon";
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  type DeliveryMethod,
} from "@/lib/pricing/calculator";
import { cn, formatPriceRSD } from "@/lib/utils/format";

export interface DeliveryMethodToggleProps {
  value: DeliveryMethod;
  onChange: (method: DeliveryMethod) => void;
  amountAfterDiscount: number;
  disabled?: boolean;
  className?: string;
}

export function DeliveryMethodToggle({
  value,
  onChange,
  amountAfterDiscount,
  disabled = false,
  className,
}: DeliveryMethodToggleProps) {
  const isDeliveryFree = amountAfterDiscount >= FREE_DELIVERY_THRESHOLD;

  const handleSelect = (method: DeliveryMethod) => {
    if (disabled || method === value) return;
    onChange(method);
  };

  return (
    <div
      role="radiogroup"
      aria-label="Način preuzimanja porudžbine"
      className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", className)}
    >
      {/* Opcija 1: Kurirska dostava */}
      <button
        type="button"
        role="radio"
        aria-checked={value === "delivery"}
        disabled={disabled}
        onClick={() => handleSelect("delivery")}
        className={cn(
          "flex flex-col justify-between gap-3 rounded-[4px] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60",
          value === "delivery"
            ? "border-brand bg-surface-2 ring-1 ring-brand/40"
            : "border-border/20 bg-surface hover:border-border/40 hover:bg-surface-2/60",
        )}
      >
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Truck
              className={cn(
                "h-5 w-5 shrink-0",
                value === "delivery"
                  ? "text-brand-light"
                  : "text-foreground/70",
              )}
              aria-hidden="true"
            />
            <span className="font-display text-base font-medium text-foreground">
              Kurirska dostava
            </span>
          </div>

          {isDeliveryFree ? (
            <Badge variant="success">Besplatno</Badge>
          ) : (
            <span className="shrink-0 text-sm font-semibold text-foreground">
              {formatPriceRSD(STANDARD_DELIVERY_FEE)}
            </span>
          )}
        </div>

        <div className="space-y-1 text-xs leading-relaxed text-foreground/70">
          <p>Isporuka na kućnu adresu kurirskom službom (2–3 radna dana).</p>
          {!isDeliveryFree && (
            <p className="text-foreground/55">
              Besplatno za porudžbine od{" "}
              {formatPriceRSD(FREE_DELIVERY_THRESHOLD)}.
            </p>
          )}
        </div>
      </button>

      {/* Opcija 2: Lično preuzimanje u salonu */}
      <button
        type="button"
        role="radio"
        aria-checked={value === "pickup"}
        disabled={disabled}
        onClick={() => handleSelect("pickup")}
        className={cn(
          "flex flex-col justify-between gap-3 rounded-[4px] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60",
          value === "pickup"
            ? "border-brand bg-surface-2 ring-1 ring-brand/40"
            : "border-border/20 bg-surface hover:border-border/40 hover:bg-surface-2/60",
        )}
      >
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Store
              className={cn(
                "h-5 w-5 shrink-0",
                value === "pickup" ? "text-brand-light" : "text-foreground/70",
              )}
              aria-hidden="true"
            />
            <span className="font-display text-base font-medium text-foreground">
              Preuzimanje u salonu
            </span>
          </div>

          <Badge variant="success">Besplatno</Badge>
        </div>

        <div className="space-y-1 text-xs leading-relaxed text-foreground/70">
          <p>
            {SALON_INFO.name}, Pere Čodanovića 18, {SALON_INFO.city}
          </p>
          <p className="text-foreground/55">
            Spremno za preuzimanje po potvrdi salona.
          </p>
        </div>
      </button>
    </div>
  );
}
