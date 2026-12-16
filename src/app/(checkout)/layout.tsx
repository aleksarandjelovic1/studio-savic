import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ToastProvider } from "@/components/ui";
import { SALON_INFO } from "@/lib/content/salon";

export const metadata: Metadata = {
  title: {
    default: "Kupovina",
    template: "%s | Savić Studio",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const currentYear = new Date().getFullYear();

  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        {/* Fokusirani Checkout Header */}
        <header className="sticky top-0 z-30 border-b border-border/15 bg-surface/95 backdrop-blur-sm">
          <Container>
            <div className="flex h-16 items-center justify-between gap-4 sm:h-20">
              <div className="flex items-center gap-3 sm:gap-4">
                <Link
                  href="/"
                  aria-label="Savić Studio — Početna stranica"
                  className="rounded-[4px] font-display text-xl font-medium tracking-tight text-foreground transition-colors hover:text-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-2xl"
                >
                  Savić<span className="text-brand-light">Studio</span>
                </Link>

                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px bg-border/20 sm:inline-block"
                />

                <div className="hidden items-center gap-1.5 text-xs text-foreground/75 sm:inline-flex">
                  <Lock
                    className="h-3.5 w-3.5 text-success"
                    aria-hidden="true"
                  />
                  <span>Sigurna kupovina</span>
                </div>
              </div>

              <Link
                href="/korpa"
                className="inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Nazad u korpu</span>
              </Link>
            </div>
          </Container>
        </header>

        {/* Glavni sadržaj toka naplate */}
        <main className="flex-1 py-8 sm:py-12">{children}</main>

        {/* Kompaktni Checkout Footer */}
        <footer className="border-t border-border/15 bg-surface py-6 text-xs text-foreground/65">
          <Container>
            <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
              <p>
                © {currentYear} {SALON_INFO.name} • {SALON_INFO.fullLocation}
              </p>

              <nav
                aria-label="Brzi linkovi kupovine"
                className="flex flex-wrap items-center justify-center gap-4"
              >
                <Link
                  href="/proizvodi"
                  className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Preparati
                </Link>
                <Link
                  href="/korpa"
                  className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Korpa
                </Link>
                <Link
                  href="/"
                  className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Početna
                </Link>
              </nav>
            </div>
          </Container>
        </footer>
      </div>
    </ToastProvider>
  );
}
