import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  CheckoutForm,
  type CheckoutInitialProfile,
} from "@/components/checkout/CheckoutForm";
import { Container } from "@/components/layout/Container";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Završetak kupovine",
  description:
    "Izbor načina preuzimanja, adrese dostave i načina plaćanja u webshop-u Savić Studio.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CheckoutPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/prijava?redirect=/checkout");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  const metadataFullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  const initialProfile: CheckoutInitialProfile = {
    email: user.email,
    fullName: profile?.full_name ?? metadataFullName,
    phone: profile?.phone ?? null,
    defaultAddress: null,
  };

  return (
    <Container>
      {/* Breadcrumb navigacija */}
      <nav
        aria-label="Putanja navigacije"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-foreground/65"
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
          href="/korpa"
          className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Korpa
        </Link>

        <ChevronRight
          className="h-3.5 w-3.5 text-foreground/40"
          aria-hidden="true"
        />

        <span aria-current="page" className="font-medium text-foreground/90">
          Kupovina
        </span>
      </nav>

      {/* Zaglavlje stranice */}
      <header className="mb-8 space-y-2">
        <h1 className="text-section font-display tracking-tighter text-foreground">
          Završetak kupovine
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">
          Proverite stavke porudžbine, odaberite način preuzimanja i završite
          kupovinu u nekoliko jednostavnih koraka.
        </p>
      </header>

      {/* Klijentska forma kupovine i pregled porudžbine */}
      <CheckoutForm initialProfile={initialProfile} />
    </Container>
  );
}
