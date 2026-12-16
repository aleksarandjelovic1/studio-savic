"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CreditCard,
  Lock,
  XCircle,
} from "lucide-react";
import { Badge, Button, useToast } from "@/components/ui";
import { useCart } from "@/hooks/useCart";
import type { DeliveryMethod } from "@/lib/pricing/calculator";
import { formatPriceRSD } from "@/lib/utils/format";

export type MockOutcome = "success" | "failed" | "cancelled";

export interface MockPaymentOrderSummary {
  id: string;
  orderNumber: string;
  customerName: string;
  deliveryMethod: DeliveryMethod;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  total: number;
  initialPaymentStatus: string;
}

export interface MockPaymentClientProps {
  order: MockPaymentOrderSummary;
}

interface SimulateApiResponse {
  data: {
    orderId: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    redirectUrl: string | null;
    message: string;
  } | null;
  error: string | null;
}

export function MockPaymentClient({ order }: MockPaymentClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const clearCart = useCart((state) => state.clearCart);

  const [activeOutcome, setActiveOutcome] = React.useState<MockOutcome | null>(
    null,
  );
  const [feedbackError, setFeedbackError] = React.useState<string | null>(
    order.initialPaymentStatus === "failed"
      ? "Prethodni pokušaj plaćanja karticom nije uspeo. Pokušajte ponovo ili otkažite plaćanje."
      : null,
  );

  const handleSimulate = async (outcome: MockOutcome) => {
    if (activeOutcome !== null) return;

    setActiveOutcome(outcome);
    setFeedbackError(null);

    try {
      const response = await fetch("/api/checkout/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          outcome,
        }),
      });

      const result = (await response.json()) as SimulateApiResponse;

      if (!response.ok || !result.data) {
        const errorMessage =
          result.error ??
          "Došlo je do greške prilikom simulacije plaćanja. Pokušajte ponovo.";
        setFeedbackError(errorMessage);
        toast({
          title: "Greška prilikom obrade",
          description: errorMessage,
          variant: "danger",
        });
        setActiveOutcome(null);
        return;
      }

      if (outcome === "success") {
        clearCart();
        toast({
          title: "Plaćanje je uspešno",
          description: result.data.message,
          variant: "success",
        });
        router.replace(
          result.data.redirectUrl ??
            `/checkout/uspeh?order=${encodeURIComponent(order.orderNumber)}`,
        );
        return;
      }

      if (outcome === "failed") {
        setFeedbackError(result.data.message);
        toast({
          title: "Plaćanje nije uspelo",
          description: result.data.message,
          variant: "danger",
        });
        setActiveOutcome(null);
        return;
      }

      // outcome === 'cancelled' — zadržavamo artikle u korpi
      router.replace(
        result.data.redirectUrl ??
          `/checkout/otkazano?order=${encodeURIComponent(order.orderNumber)}`,
      );
    } catch {
      const networkMessage =
        "Nije moguće uspostaviti vezu sa serverom za plaćanje. Pokušajte ponovo.";
      setFeedbackError(networkMessage);
      toast({
        title: "Greška u komunikaciji",
        description: networkMessage,
        variant: "danger",
      });
      setActiveOutcome(null);
    }
  };

  const isBusy = activeOutcome !== null;

  return (
    <section
      aria-labelledby="mock-payment-heading"
      className="mx-auto max-w-2xl space-y-6 rounded-[4px] border border-border/15 bg-surface p-6 sm:p-8"
    >
      {/* Gornja traka sa statusom testnog režima */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/15 pb-4">
        <Badge variant="outline">Testni režim plaćanja (MOCK)</Badge>

        <div className="inline-flex items-center gap-1.5 text-xs text-foreground/75">
          <Lock className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          <span>Zaštićena sesija naplate</span>
        </div>
      </div>

      {/* Naslov i objašnjenje */}
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <CreditCard
            className="h-6 w-6 shrink-0 text-brand-light"
            aria-hidden="true"
          />
          <h1
            id="mock-payment-heading"
            className="text-section font-display tracking-tighter text-foreground"
          >
            Simulacija plaćanja karticom
          </h1>
        </div>

        <p className="text-sm leading-relaxed text-foreground/75">
          Ovo je testni prolaz za online plaćanje platnom karticom. Odaberite
          jedan od tri ponuđena ishoda kako biste proverili tok porudžbine.
        </p>
      </div>

      {/* Kartica sa pregledom porudžbine */}
      <div className="space-y-4 rounded-[4px] border border-border/15 bg-surface-2 p-4 sm:p-5">
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-foreground/60">Broj porudžbine</dt>
            <dd className="mt-0.5 font-mono font-semibold text-foreground">
              {order.orderNumber}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-foreground/60">Kupac</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {order.customerName}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-foreground/60">Način preuzimanja</dt>
            <dd className="mt-0.5 text-foreground/85">
              {order.deliveryMethod === "pickup"
                ? "Preuzimanje u salonu (Stari Banovci)"
                : "Kurirska dostava na adresu"}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-foreground/60">Obračun</dt>
            <dd className="mt-0.5 text-xs text-foreground/75">
              Proizvodi: {formatPriceRSD(order.subtotal)}
              {order.discountTotal > 0
                ? ` • Popust: -${formatPriceRSD(order.discountTotal)}`
                : ""}
              {` • Dostava: ${order.shippingTotal === 0 ? "Besplatno" : formatPriceRSD(order.shippingTotal)}`}
            </dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between gap-4 border-t border-border/15 pt-3.5">
          <span className="font-display text-base font-medium text-foreground">
            Ukupno za naplatu
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-foreground">
            {formatPriceRSD(order.total)}
          </span>
        </div>
      </div>

      {/* Poruka u slučaju odbijene kartice / neuspelog pokušaja */}
      {feedbackError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[4px] border border-danger/40 bg-danger/10 p-4 text-sm text-foreground"
        >
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-danger"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-medium text-danger">Plaćanje nije izvršeno</p>
            <p className="text-foreground/85">{feedbackError}</p>
          </div>
        </div>
      )}

      {/* Kontrole za simulaciju 3 ishoda */}
      <div className="space-y-3 pt-1">
        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={isBusy}
          isLoading={activeOutcome === "success"}
          leftIcon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
          onClick={() => handleSimulate("success")}
          className="w-full"
        >
          Uspešno plaćanje
        </Button>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={isBusy}
            isLoading={activeOutcome === "failed"}
            leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
            onClick={() => handleSimulate("failed")}
            className="w-full"
          >
            Neuspešno plaćanje
          </Button>

          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={isBusy}
            isLoading={activeOutcome === "cancelled"}
            leftIcon={<Ban className="h-4 w-4" aria-hidden="true" />}
            onClick={() => handleSimulate("cancelled")}
            className="w-full"
          >
            Otkaži plaćanje
          </Button>
        </div>

        <p className="pt-1 text-center text-xs leading-relaxed text-foreground/60">
          Ukoliko otkažete plaćanje ili kartica bude odbijena, svi artikli
          ostaju sačuvani u vašoj korpi.
        </p>
      </div>
    </section>
  );
}
