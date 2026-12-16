"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Trash2 } from "lucide-react";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CartSummary } from "@/components/cart/CartSummary";
import { EmptyCart } from "@/components/cart/EmptyCart";
import { Container } from "@/components/layout/Container";
import { Button, Modal, Skeleton, useToast } from "@/components/ui";
import { calculateCartTotalsSummary, useCart } from "@/hooks/useCart";

function CartPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Učitavanje sadržaja korpe"
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
    >
      <div className="space-y-4 lg:col-span-8">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-[4px] border border-border/15 bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="flex flex-1 items-start gap-4">
              <Skeleton className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-10 w-10" />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6 lg:col-span-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-11 w-full" />
        <div className="space-y-2.5 border-t border-border/15 pt-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

export function CartPageClient() {
  const { toast } = useToast();
  const [clearConfirmOpen, setClearConfirmOpen] = React.useState(false);

  const items = useCart((state) => state.items);
  const appliedCoupon = useCart((state) => state.appliedCoupon);
  const hasHydrated = useCart((state) => state.hasHydrated);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const removeItem = useCart((state) => state.removeItem);
  const clearCart = useCart((state) => state.clearCart);
  const applyCoupon = useCart((state) => state.applyCoupon);
  const removeCoupon = useCart((state) => state.removeCoupon);

  const summary = React.useMemo(
    () => calculateCartTotalsSummary(items, appliedCoupon, "delivery"),
    [items, appliedCoupon],
  );

  const handleConfirmClearCart = () => {
    clearCart();
    setClearConfirmOpen(false);
    toast({
      title: "Korpa je ispražnjena",
      description: "Svi proizvodi su uklonjeni iz vaše korpe.",
      variant: "info",
    });
  };

  return (
    <section
      aria-labelledby="cart-page-heading"
      className="py-10 sm:py-14 lg:py-16"
    >
      <Container>
        {/* Breadcrumb navigacija */}
        <nav
          aria-label="Putanja stranice"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-foreground/65"
        >
          <Link
            href="/"
            className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Početna
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 text-foreground/40"
            aria-hidden="true"
          />
          <Link
            href="/proizvodi"
            className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Preparati
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 text-foreground/40"
            aria-hidden="true"
          />
          <span aria-current="page" className="font-medium text-foreground">
            Korpa
          </span>
        </nav>

        {/* Zaglavlje stranice */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border/15 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <h1
              id="cart-page-heading"
              className="text-section font-display tracking-tighter text-foreground"
            >
              Vaša korpa
            </h1>
            <p className="text-sm text-foreground/70 sm:text-base">
              Pregledajte odabrane preparate, unesite promo kod i nastavite ka
              završetku porudžbine.
            </p>
          </div>

          {hasHydrated && items.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setClearConfirmOpen(true)}
              className="self-start text-foreground/70 hover:text-danger sm:self-auto"
            >
              Isprazni korpu
            </Button>
          )}
        </div>

        {/* Sadržaj korpe */}
        {!hasHydrated ? (
          <CartPageSkeleton />
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Leva kolona: lista stavki u korpi */}
            <div className="space-y-4 lg:col-span-8">
              <div className="space-y-4">
                {items.map((item) => (
                  <CartItemRow
                    key={item.productId}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </div>

              <div className="pt-2">
                <Link
                  href="/proizvodi"
                  className="inline-flex items-center gap-2 rounded-[4px] py-1.5 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Nastavi kupovinu preparata</span>
                </Link>
              </div>
            </div>

            {/* Desna kolona: finansijski pregled i promo kod */}
            <div className="lg:col-span-4">
              <CartSummary
                summary={summary}
                appliedCoupon={appliedCoupon}
                onApplyCoupon={applyCoupon}
                onRemoveCoupon={removeCoupon}
              />
            </div>
          </div>
        )}
      </Container>

      {/* Modal potvrde pražnjenja korpe */}
      <Modal
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        title="Isprazniti celu korpu?"
        description="Svi odabrani proizvodi i primenjeni promo kod biće uklonjeni iz vaše korpe."
      >
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setClearConfirmOpen(false)}
          >
            Odustani
          </Button>
          <Button
            type="button"
            variant="danger"
            size="md"
            leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            onClick={handleConfirmClearCart}
          >
            Isprazni korpu
          </Button>
        </div>
      </Modal>
    </section>
  );
}
