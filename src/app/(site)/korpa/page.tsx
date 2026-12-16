import type { Metadata } from "next";
import { CartPageClient } from "./CartPageClient";
import { ToastProvider } from "@/components/ui";

export const metadata: Metadata = {
  title: "Korpa",
  description:
    "Pregled odabranih preparata u korpi, primena promo koda i obračun troškova dostave — Savić Studio.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function CartPage() {
  return (
    <ToastProvider>
      <CartPageClient />
    </ToastProvider>
  );
}
