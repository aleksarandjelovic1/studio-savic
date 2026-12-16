import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RotateCcw, ShoppingBag, XCircle } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Badge, Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Plaćanje je otkazano",
  description:
    "Obaveštenje o otkazanom plaćanju porudžbine u webshop-u Savić Studio.",
  robots: {
    index: false,
    follow: false,
  },
};

interface CancelledPageProps {
  searchParams: Promise<{ order?: string | string[] }>;
}

export default async function CheckoutCancelledPage({
  searchParams,
}: CancelledPageProps) {
  const resolvedParams = await searchParams;
  const rawOrder = Array.isArray(resolvedParams.order)
    ? resolvedParams.order[0]
    : resolvedParams.order;
  const orderParam = rawOrder?.trim() ?? "";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && orderParam.length > 0) {
    const { data: order } = await supabase
      .from("orders")
      .select("order_number, payment_status")
      .eq("order_number", orderParam)
      .eq("user_id", user.id)
      .maybeSingle();

    if (order && order.payment_status === "paid") {
      redirect(
        `/checkout/uspeh?order=${encodeURIComponent(order.order_number)}`,
      );
    }
  }

  return (
    <Container>
      <section
        aria-labelledby="checkout-cancelled-heading"
        className="mx-auto max-w-2xl space-y-6 rounded-[4px] border border-border/15 bg-surface p-6 text-center sm:p-10"
      >
        {/* Bedž otkazanog plaćanja */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[4px] border border-danger/35 bg-danger/10 text-danger">
          <XCircle className="h-8 w-8" aria-hidden="true" />
        </div>

        {/* Naslov i objašnjenje */}
        <div className="space-y-2.5">
          <h1
            id="checkout-cancelled-heading"
            className="text-section font-display tracking-tighter text-foreground"
          >
            Plaćanje je otkazano
          </h1>

          <p className="mx-auto max-w-lg text-sm leading-relaxed text-foreground/75 sm:text-base">
            Vaše plaćanje nije izvršeno i račun nije zadužen. Svi artikli koje
            ste odabrali ostali su sačuvani u vašoj korpi kako biste mogli lako
            da pokušate ponovo.
          </p>
        </div>

        {/* Referentni broj porudžbine ako je dostupan */}
        {orderParam && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-border/15 bg-surface-2 p-4 text-left sm:p-5">
            <div>
              <p className="text-xs text-foreground/60">
                Referentni broj otkazane porudžbine
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-foreground sm:text-base">
                {orderParam}
              </p>
            </div>

            <Badge variant="danger">Otkazano</Badge>
          </div>
        )}

        {/* Akciona dugmad */}
        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <Link
            href="/checkout"
            className="w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
          >
            <Button
              variant="primary"
              size="lg"
              leftIcon={<RotateCcw className="h-5 w-5" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              Pokušaj ponovo
            </Button>
          </Link>

          <Link
            href="/korpa"
            className="w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
          >
            <Button
              variant="outline"
              size="lg"
              leftIcon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              Nazad u korpu
            </Button>
          </Link>
        </div>

        {/* Sekundarni link ka katalogu */}
        <div className="pt-1">
          <Link
            href="/proizvodi"
            className="rounded-[4px] text-xs font-medium text-foreground/65 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Nastavi pregled preparata
          </Link>
        </div>
      </section>
    </Container>
  );
}
