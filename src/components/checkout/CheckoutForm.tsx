"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, MapPin, ShoppingBag, Store } from "lucide-react";
import { Button, Input, Skeleton, useToast } from "@/components/ui";
import { calculateCartTotalsSummary, useCart } from "@/hooks/useCart";
import { SALON_INFO } from "@/lib/content/salon";
import type { DeliveryMethod } from "@/lib/pricing/calculator";
import { cn } from "@/lib/utils/format";
import { DeliveryMethodToggle } from "./DeliveryMethodToggle";
import { OrderReview } from "./OrderReview";
import { PaymentMethodToggle, type PaymentMethod } from "./PaymentMethodToggle";

export interface CheckoutDefaultAddress {
  street?: string | null;
  city?: string | null;
  postalCode?: string | null;
  apartment?: string | null;
}

export interface CheckoutInitialProfile {
  email: string;
  fullName?: string | null;
  phone?: string | null;
  defaultAddress?: CheckoutDefaultAddress | null;
}

export interface CheckoutFormProps {
  initialProfile: CheckoutInitialProfile;
  className?: string;
}

interface FieldErrors {
  customerName?: string;
  customerPhone?: string;
  street?: string;
  city?: string;
  postalCode?: string;
  notes?: string;
}

interface CheckoutApiResponse {
  data: {
    orderId: string;
    orderNumber: string;
    redirectUrl: string;
  } | null;
  error: string | null;
}

const CHECKOUT_FORM_ID = "checkout-form";
const MAX_NOTES_LENGTH = 500;

export function CheckoutForm({ initialProfile, className }: CheckoutFormProps) {
  const router = useRouter();
  const { toast } = useToast();

  const items = useCart((state) => state.items);
  const appliedCoupon = useCart((state) => state.appliedCoupon);
  const hasHydrated = useCart((state) => state.hasHydrated);
  const clearCart = useCart((state) => state.clearCart);

  const [deliveryMethod, setDeliveryMethod] =
    React.useState<DeliveryMethod>("delivery");
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>("card");

  const [customerName, setCustomerName] = React.useState(
    initialProfile.fullName?.trim() ?? "",
  );
  const [customerPhone, setCustomerPhone] = React.useState(
    initialProfile.phone?.trim() ?? "",
  );

  const [street, setStreet] = React.useState(
    initialProfile.defaultAddress?.street?.trim() ?? "",
  );
  const [apartment, setApartment] = React.useState(
    initialProfile.defaultAddress?.apartment?.trim() ?? "",
  );
  const [city, setCity] = React.useState(
    initialProfile.defaultAddress?.city?.trim() ?? "",
  );
  const [postalCode, setPostalCode] = React.useState(
    initialProfile.defaultAddress?.postalCode?.trim() ?? "",
  );
  const [notes, setNotes] = React.useState("");

  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const isRedirectingRef = React.useRef(false);

  const summary = React.useMemo(
    () => calculateCartTotalsSummary(items, appliedCoupon, deliveryMethod),
    [items, appliedCoupon, deliveryMethod],
  );

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleDeliveryMethodChange = (method: DeliveryMethod) => {
    setDeliveryMethod(method);
    if (method === "pickup") {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.street;
        delete next.city;
        delete next.postalCode;
        return next;
      });
    }
  };

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (customerName.trim().length < 2) {
      errors.customerName = "Unesite ime i prezime (najmanje 2 karaktera).";
    }

    if (customerPhone.trim().length < 6) {
      errors.customerPhone =
        "Unesite ispravan broj telefona (najmanje 6 cifara).";
    }

    if (deliveryMethod === "delivery") {
      if (street.trim().length < 2) {
        errors.street = "Unesite ulicu i broj.";
      }
      if (city.trim().length < 2) {
        errors.city = "Unesite grad ili mesto.";
      }
      if (postalCode.trim().length < 3) {
        errors.postalCode = "Unesite poštanski broj.";
      }
    }

    if (notes.trim().length > MAX_NOTES_LENGTH) {
      errors.notes = `Napomena može imati najviše ${MAX_NOTES_LENGTH} karaktera.`;
    }

    return errors;
  };

  const focusFirstInvalidField = (errors: FieldErrors) => {
    const orderedIds: Array<[keyof FieldErrors, string]> = [
      ["customerName", "checkout-customer-name"],
      ["customerPhone", "checkout-customer-phone"],
      ["street", "checkout-street"],
      ["city", "checkout-city"],
      ["postalCode", "checkout-postal-code"],
      ["notes", "checkout-notes"],
    ];

    for (const [key, elementId] of orderedIds) {
      if (errors[key]) {
        const element = document.getElementById(elementId);
        element?.focus();
        break;
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || items.length === 0) return;

    setSubmitError(null);

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      focusFirstInvalidField(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const trimmedApartment = apartment.trim();
    const trimmedNotes = notes.trim();

    const payload = {
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        addedVia: item.addedVia,
      })),
      deliveryMethod,
      paymentMethod,
      shippingAddress:
        deliveryMethod === "delivery"
          ? {
              street: street.trim(),
              city: city.trim(),
              postalCode: postalCode.trim(),
              ...(trimmedApartment.length > 0
                ? { apartment: trimmedApartment }
                : {}),
            }
          : null,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      couponCode: appliedCoupon?.code ?? null,
      notes: trimmedNotes.length > 0 ? trimmedNotes : null,
    };

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as CheckoutApiResponse;

      if (!response.ok || !result.data?.redirectUrl) {
        const message =
          result.error ??
          "Došlo je do greške prilikom kreiranja porudžbine. Pokušajte ponovo.";
        setSubmitError(message);
        toast({
          title: "Porudžbina nije kreirana",
          description: message,
          variant: "danger",
        });
        setIsSubmitting(false);
        return;
      }

      isRedirectingRef.current = true;

      if (paymentMethod === "cod") {
        clearCart();
        toast({
          title: "Porudžbina je uspešno kreirana",
          description: `Broj porudžbine: ${result.data.orderNumber}`,
          variant: "success",
        });
        router.replace(result.data.redirectUrl);
      } else {
        router.push(result.data.redirectUrl);
      }
    } catch {
      const networkMessage =
        "Nije moguće uspostaviti vezu sa serverom. Proverite internet konekciju i pokušajte ponovo.";
      setSubmitError(networkMessage);
      toast({
        title: "Greška u komunikaciji",
        description: networkMessage,
        variant: "danger",
      });
      setIsSubmitting(false);
    }
  };

  // SSR Hydration skeleton
  if (!hasHydrated) {
    return (
      <div
        aria-busy="true"
        aria-label="Učitavanje podataka za kupovinu"
        className={cn(
          "grid grid-cols-1 items-start gap-8 lg:grid-cols-12",
          className,
        )}
      >
        <div className="space-y-6 lg:col-span-7">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  // Prazna korpa
  if (items.length === 0 && !isRedirectingRef.current) {
    return (
      <section
        aria-labelledby="empty-checkout-heading"
        className={cn(
          "mx-auto max-w-2xl rounded-[4px] border border-border/15 bg-surface px-6 py-14 text-center sm:px-10 sm:py-20",
          className,
        )}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[4px] border border-border/20 bg-surface-2 text-foreground/75">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>

        <h2
          id="empty-checkout-heading"
          className="mt-6 font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
        >
          Vaša korpa je trenutno prazna
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-foreground/70 sm:text-base">
          Dodajte željene preparate u korpu pre nego što nastavite na završetak
          kupovine.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/proizvodi"
            className="rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <Button variant="primary" size="lg">
              Istraži preparate
            </Button>
          </Link>

          <Link
            href="/korpa"
            className="rounded-[4px] px-4 py-2.5 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Nazad u korpu
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 items-start gap-8 lg:grid-cols-12",
        className,
      )}
    >
      {/* Leva kolona: Formular kupovine */}
      <form
        id={CHECKOUT_FORM_ID}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 lg:col-span-7"
      >
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-[4px] border border-danger/40 bg-danger/10 p-4 text-sm text-foreground"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-danger"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-medium text-danger">
                Porudžbina nije mogla biti završena
              </p>
              <p className="text-foreground/85">{submitError}</p>
            </div>
          </div>
        )}

        {/* Sekcija 1: Način preuzimanja */}
        <section
          aria-labelledby="checkout-step-delivery"
          className="space-y-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-brand text-xs font-semibold text-foreground">
              1
            </span>
            <h2
              id="checkout-step-delivery"
              className="font-display text-lg font-medium text-foreground sm:text-xl"
            >
              Način preuzimanja
            </h2>
          </div>

          <DeliveryMethodToggle
            value={deliveryMethod}
            onChange={handleDeliveryMethodChange}
            amountAfterDiscount={summary.amountAfterDiscount}
            disabled={isSubmitting}
          />
        </section>

        {/* Sekcija 2: Podaci o kupcu */}
        <section
          aria-labelledby="checkout-step-customer"
          className="space-y-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-brand text-xs font-semibold text-foreground">
              2
            </span>
            <h2
              id="checkout-step-customer"
              className="font-display text-lg font-medium text-foreground sm:text-xl"
            >
              Podaci o kupcu
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="checkout-customer-name"
              label="Ime i prezime *"
              type="text"
              autoComplete="name"
              required
              value={customerName}
              onChange={(event) => {
                setCustomerName(event.target.value);
                clearFieldError("customerName");
              }}
              placeholder="Unesite ime i prezime"
              disabled={isSubmitting}
              error={fieldErrors.customerName}
            />

            <Input
              id="checkout-customer-phone"
              label="Broj telefona *"
              type="tel"
              autoComplete="tel"
              required
              value={customerPhone}
              onChange={(event) => {
                setCustomerPhone(event.target.value);
                clearFieldError("customerPhone");
              }}
              placeholder="npr. 064 123 4567"
              disabled={isSubmitting}
              error={fieldErrors.customerPhone}
            />
          </div>

          <Input
            id="checkout-customer-email"
            label="Email adresa"
            type="email"
            value={initialProfile.email}
            readOnly
            disabled
            helperText="Potvrda porudžbine i status isporuke šalju se na email vašeg naloga."
          />
        </section>

        {/* Sekcija 3: Adresa dostave ili informacija o salonu */}
        <section
          aria-labelledby="checkout-step-address"
          className="space-y-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-brand text-xs font-semibold text-foreground">
              3
            </span>
            <h2
              id="checkout-step-address"
              className="font-display text-lg font-medium text-foreground sm:text-xl"
            >
              {deliveryMethod === "delivery"
                ? "Adresa dostave"
                : "Mesto preuzimanja"}
            </h2>
          </div>

          {deliveryMethod === "delivery" ? (
            <div className="space-y-4">
              <Input
                id="checkout-street"
                label="Ulica i broj *"
                type="text"
                autoComplete="street-address"
                required
                value={street}
                onChange={(event) => {
                  setStreet(event.target.value);
                  clearFieldError("street");
                }}
                placeholder="npr. Kralja Petra I 24"
                disabled={isSubmitting}
                error={fieldErrors.street}
              />

              <Input
                id="checkout-apartment"
                label="Stan, sprat ili interfon (opciono)"
                type="text"
                autoComplete="address-line2"
                value={apartment}
                onChange={(event) => setApartment(event.target.value)}
                placeholder="npr. Stan 12, II sprat"
                disabled={isSubmitting}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="checkout-city"
                  label="Grad / mesto *"
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={city}
                  onChange={(event) => {
                    setCity(event.target.value);
                    clearFieldError("city");
                  }}
                  placeholder="npr. Stari Banovci"
                  disabled={isSubmitting}
                  error={fieldErrors.city}
                />

                <Input
                  id="checkout-postal-code"
                  label="Poštanski broj *"
                  type="text"
                  autoComplete="postal-code"
                  required
                  value={postalCode}
                  onChange={(event) => {
                    setPostalCode(event.target.value);
                    clearFieldError("postalCode");
                  }}
                  placeholder="npr. 22305"
                  disabled={isSubmitting}
                  error={fieldErrors.postalCode}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3.5 rounded-[4px] border border-border/20 bg-surface-2 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-border/15 bg-surface text-brand-light">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="space-y-1 text-sm">
                <p className="font-display font-medium text-foreground">
                  {SALON_INFO.name}
                </p>
                <p className="flex items-center gap-1.5 text-foreground/80">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-brand-light"
                    aria-hidden="true"
                  />
                  <span>Pere Čodanovića 18, {SALON_INFO.city} (22305)</span>
                </p>
                <p className="pt-1 text-xs leading-relaxed text-foreground/65">
                  Obavestićemo vas telefonom ili emailom čim vaš paket bude
                  spakovan i spreman za preuzimanje u salonu.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Sekcija 4: Način plaćanja i napomena */}
        <section
          aria-labelledby="checkout-step-payment"
          className="space-y-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-brand text-xs font-semibold text-foreground">
              4
            </span>
            <h2
              id="checkout-step-payment"
              className="font-display text-lg font-medium text-foreground sm:text-xl"
            >
              Način plaćanja i napomena
            </h2>
          </div>

          <PaymentMethodToggle
            value={paymentMethod}
            onChange={setPaymentMethod}
            deliveryMethod={deliveryMethod}
            disabled={isSubmitting}
          />

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="checkout-notes"
                className="block text-sm font-medium text-foreground"
              >
                Napomena za porudžbinu (opciono)
              </label>
              <span className="text-xs text-foreground/55">
                {notes.length}/{MAX_NOTES_LENGTH}
              </span>
            </div>

            <textarea
              id="checkout-notes"
              rows={3}
              maxLength={MAX_NOTES_LENGTH}
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                clearFieldError("notes");
              }}
              disabled={isSubmitting}
              placeholder="Dodatne instrukcije za kurira ili napomena za salon..."
              className={cn(
                "w-full rounded-[4px] border bg-surface-2 px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/45 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60",
                fieldErrors.notes
                  ? "border-danger"
                  : "border-border/25 hover:border-border/45",
              )}
            />

            {fieldErrors.notes && (
              <p role="alert" className="text-xs text-danger">
                {fieldErrors.notes}
              </p>
            )}
          </div>
        </section>
      </form>

      {/* Desna kolona: Pregled porudžbine i završna potvrda */}
      <div className="lg:col-span-5">
        <OrderReview
          items={items}
          summary={summary}
          appliedCoupon={appliedCoupon}
          deliveryMethod={deliveryMethod}
          paymentMethod={paymentMethod}
          isSubmitting={isSubmitting}
          disabled={!hasHydrated || items.length === 0}
          formId={CHECKOUT_FORM_ID}
        />
      </div>
    </div>
  );
}
