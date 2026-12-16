import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Package,
  ShoppingBag,
  Store,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Badge, Button } from "@/components/ui";
import { SALON_INFO } from "@/lib/content/salon";
import { createClient } from "@/lib/supabase/server";
import { formatPriceRSD } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Porudžbina je uspešna",
  description: "Potvrda uspešno kreirane porudžbine u webshop-u Savić Studio.",
  robots: {
    index: false,
    follow: false,
  },
};

interface SuccessPageProps {
  searchParams: Promise<{ order?: string | string[] }>;
}

interface ParsedShippingAddress {
  street?: string;
  apartment?: string;
  city?: string;
  postalCode?: string;
}

function parseShippingAddress(raw: unknown): ParsedShippingAddress | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  return {
    street: typeof obj.street === "string" ? obj.street : undefined,
    apartment: typeof obj.apartment === "string" ? obj.apartment : undefined,
    city: typeof obj.city === "string" ? obj.city : undefined,
    postalCode: typeof obj.postalCode === "string" ? obj.postalCode : undefined,
  };
}

export default async function CheckoutSuccessPage({
  searchParams,
}: SuccessPageProps) {
  const resolvedParams = await searchParams;
  const rawOrder = Array.isArray(resolvedParams.order)
    ? resolvedParams.order[0]
    : resolvedParams.order;
  const orderParam = rawOrder?.trim() ?? "";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let orderDetails: {
    id: string;
    orderNumber: string;
    status: string;
    paymentMethod: "card" | "cod";
    paymentStatus: string;
    deliveryMethod: "delivery" | "pickup";
    shippingAddress: ParsedShippingAddress | null;
    total: number;
  } | null = null;

  if (user && orderParam.length > 0) {
    const { data: order } = await supabase
      .from("orders")
      .select(
        "id, order_number, status, payment_method, payment_status, delivery_method, shipping_address, total",
      )
      .eq("order_number", orderParam)
      .eq("user_id", user.id)
      .maybeSingle();

    if (order) {
      if (
        order.payment_method === "card" &&
        order.payment_status !== "paid" &&
        order.status !== "cancelled"
      ) {
        redirect(`/checkout/placanje/${order.id}`);
      }

      if (order.status === "cancelled") {
        redirect(
          `/checkout/otkazano?order=${encodeURIComponent(order.order_number)}`,
        );
      }

      orderDetails = {
        id: order.id,
        orderNumber: order.order_number,
        status: order.status,
        paymentMethod: order.payment_method,
        paymentStatus: order.payment_status,
        deliveryMethod: order.delivery_method,
        shippingAddress: parseShippingAddress(order.shipping_address),
        total: Number(order.total),
      };
    }
  }

  const displayOrderNumber = orderDetails?.orderNumber ?? orderParam;
  const isCod = orderDetails?.paymentMethod === "cod";

  return (
    <Container>
      <section
        aria-labelledby="checkout-success-heading"
        className="mx-auto max-w-2xl space-y-6 rounded-[4px] border border-border/15 bg-surface p-6 text-center sm:p-10"
      >
        {/* Bedž uspešne kupovine */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[4px] border border-success/35 bg-success/15 text-success">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>

        {/* Naslov i poruka potvrde */}
        <div className="space-y-2.5">
          <h1
            id="checkout-success-heading"
            className="text-section font-display tracking-tighter text-foreground"
          >
            Hvala na porudžbini!
          </h1>

          <p className="mx-auto max-w-lg text-sm leading-relaxed text-foreground/75 sm:text-base">
            {isCod
              ? "Vaša porudžbina je uspešno evidentirana. Plaćanje se vrši prilikom preuzimanja pošiljke."
              : "Vaša porudžbina je uspešno evidentirana i potvrđena. Detalje o daljem toku obrade možete pratiti u svom nalogu."}
          </p>
        </div>

        {/* Pregled detalja porudžbine */}
        {displayOrderNumber && (
          <div className="space-y-4 rounded-[4px] border border-border/15 bg-surface-2 p-5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/15 pb-3.5">
              <div>
                <p className="text-xs text-foreground/60">Broj porudžbine</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-foreground">
                  {displayOrderNumber}
                </p>
              </div>

              <Badge variant="success">
                {orderDetails
                  ? orderDetails.paymentStatus === "paid"
                    ? "Plaćeno karticom"
                    : "Potvrđeno — pouzećem"
                  : "Porudžbina potvrđena"}
              </Badge>
            </div>

            {orderDetails && (
              <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-foreground/60">
                    Način preuzimanja
                  </dt>
                  <dd className="mt-1 flex items-start gap-1.5 text-foreground/85">
                    {orderDetails.deliveryMethod === "pickup" ? (
                      <>
                        <Store
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand-light"
                          aria-hidden="true"
                        />
                        <span>
                          Preuzimanje u salonu ({SALON_INFO.name}, Pere
                          Čodanovića 18, {SALON_INFO.city})
                        </span>
                      </>
                    ) : (
                      <>
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand-light"
                          aria-hidden="true"
                        />
                        <span>
                          {orderDetails.shippingAddress?.street
                            ? `${orderDetails.shippingAddress.street}${
                                orderDetails.shippingAddress.apartment
                                  ? `, ${orderDetails.shippingAddress.apartment}`
                                  : ""
                              }, ${orderDetails.shippingAddress.postalCode ?? ""} ${
                                orderDetails.shippingAddress.city ?? ""
                              }`.trim()
                            : "Kurirska dostava na adresu"}
                        </span>
                      </>
                    )}
                  </dd>
                </div>

                <div className="sm:text-right">
                  <dt className="text-xs text-foreground/60">
                    Ukupan iznos porudžbine
                  </dt>
                  <dd className="mt-1 font-display text-xl font-bold text-foreground">
                    {formatPriceRSD(orderDetails.total)}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        )}

        {/* Akciona dugmad */}
        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <Link
            href="/nalog/porudzbine"
            className="w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
          >
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Package className="h-5 w-5" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              Moje porudžbine
            </Button>
          </Link>

          <Link
            href="/proizvodi"
            className="w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
          >
            <Button
              variant="outline"
              size="lg"
              leftIcon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              Nastavi kupovinu
            </Button>
          </Link>
        </div>
      </section>
    </Container>
  );
}
