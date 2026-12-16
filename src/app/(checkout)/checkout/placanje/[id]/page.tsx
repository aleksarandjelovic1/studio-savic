import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { createClient } from "@/lib/supabase/server";
import {
  MockPaymentClient,
  type MockPaymentOrderSummary,
} from "./MockPaymentClient";

export const metadata: Metadata = {
  title: "Plaćanje karticom",
  description: "Simulacija online plaćanja platnom karticom — Savić Studio.",
  robots: {
    index: false,
    follow: false,
  },
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface MockPaymentPageProps {
  params: Promise<{ id: string }>;
}

export default async function MockPaymentPage({
  params,
}: MockPaymentPageProps) {
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/prijava?redirect=${encodeURIComponent(`/checkout/placanje/${id}`)}`,
    );
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, user_id, status, payment_method, payment_status, delivery_method, customer_name, subtotal, discount_total, shipping_total, total",
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !order) {
    notFound();
  }

  if (order.payment_method !== "card" || order.payment_status === "paid") {
    redirect(`/checkout/uspeh?order=${encodeURIComponent(order.order_number)}`);
  }

  if (order.status === "cancelled") {
    redirect(
      `/checkout/otkazano?order=${encodeURIComponent(order.order_number)}`,
    );
  }

  const orderSummary: MockPaymentOrderSummary = {
    id: order.id,
    orderNumber: order.order_number,
    customerName: order.customer_name,
    deliveryMethod: order.delivery_method,
    subtotal: Number(order.subtotal),
    discountTotal: Number(order.discount_total),
    shippingTotal: Number(order.shipping_total),
    total: Number(order.total),
    initialPaymentStatus: order.payment_status,
  };

  return (
    <Container>
      <MockPaymentClient order={orderSummary} />
    </Container>
  );
}
