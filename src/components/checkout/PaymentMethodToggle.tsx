"use client";

import * as React from "react";
import { Banknote, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui";
import type { DeliveryMethod } from "@/lib/pricing/calculator";
import { cn } from "@/lib/utils/format";

export type PaymentMethod = "card" | "cod";

export interface PaymentMethodToggleProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  deliveryMethod: DeliveryMethod;
  disabled?: boolean;
  className?: string;
}

export function PaymentMethodToggle({
  value,
  onChange,
  deliveryMethod,
  disabled = false,
  className,
}: PaymentMethodToggleProps) {
  const handleSelect = (method: PaymentMethod) => {
    if (disabled || method === value) return;
    onChange(method);
  };

  const codDescription =
    deliveryMethod === "pickup"
      ? "Plaćanje prilikom ličnog preuzimanja porudžbine u salonu."
      : "Plaćanje gotovinom kuriru prilikom isporuke paketa.";

  return (
    <div
      role="radiogroup"
      aria-label="Način plaćanja porudžbine"
      className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", className)}
    >
      {/* Opcija 1: Plaćanje karticom online */}
      <button
        type="button"
        role="radio"
        aria-checked={value === "card"}
        disabled={disabled}
        onClick={() => handleSelect("card")}
        className={cn(
          "flex flex-col justify-between gap-3 rounded-[4px] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60",
          value === "card"
            ? "border-brand bg-surface-2 ring-1 ring-brand/40"
            : "border-border/20 bg-surface hover:border-border/40 hover:bg-surface-2/60",
        )}
      >
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CreditCard
              className={cn(
                "h-5 w-5 shrink-0",
                value === "card" ? "text-brand-light" : "text-foreground/70",
              )}
              aria-hidden="true"
            />
            <span className="font-display text-base font-medium text-foreground">
              Plaćanje karticom
            </span>
          </div>

          <Badge variant="outline">Testni režim</Badge>
        </div>

        <p className="text-xs leading-relaxed text-foreground/70">
          Brzo i sigurno online plaćanje platnom karticom (Visa, Mastercard,
          Dina).
        </p>
      </button>

      {/* Opcija 2: Pouzećem / prilikom preuzimanja */}
      <button
        type="button"
        role="radio"
        aria-checked={value === "cod"}
        disabled={disabled}
        onClick={() => handleSelect("cod")}
        className={cn(
          "flex flex-col justify-between gap-3 rounded-[4px] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60",
          value === "cod"
            ? "border-brand bg-surface-2 ring-1 ring-brand/40"
            : "border-border/20 bg-surface hover:border-border/40 hover:bg-surface-2/60",
        )}
      >
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Banknote
              className={cn(
                "h-5 w-5 shrink-0",
                value === "cod" ? "text-brand-light" : "text-foreground/70",
              )}
              aria-hidden="true"
            />
            <span className="font-display text-base font-medium text-foreground">
              Pouzećem / pri preuzimanju
            </span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-foreground/70">
          {codDescription}
        </p>
      </button>
    </div>
  );
}
