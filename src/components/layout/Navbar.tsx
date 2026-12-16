"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, ShoppingBag } from "lucide-react";
import { Container } from "./Container";
import { MobileMenu, type NavItem } from "./MobileMenu";
import { Button } from "@/components/ui";
import { useCart } from "@/hooks/useCart";
import { SALON_INFO } from "@/lib/content/salon";

const NAV_ITEMS: NavItem[] = [
  { label: "Moj rad", href: "/#moj-rad" },
  { label: "Usluge", href: "/#usluge" },
  { label: "Cenovnik", href: "/#cenovnik" },
  { label: "O meni", href: "/#o-meni" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const items = useCart((state) => state.items);
  const hasHydrated = useCart((state) => state.hasHydrated);

  const cartCount = hasHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const cartAriaLabel =
    cartCount > 0 ? `Korpa (${cartCount} artikala)` : "Korpa";

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur-xs">
        <Container size="wide">
          <div className="flex h-20 items-center justify-between lg:h-24">
            {/* 1. Leva celina (1/3 širine na desktopu): Logo */}
            <div className="flex items-center lg:w-1/3 lg:justify-start">
              <Link
                href="/"
                aria-label={`${SALON_INFO.name} — Početna stranica`}
                className="inline-flex items-center rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <Image
                  src="/vectors/logo.svg"
                  alt={SALON_INFO.name}
                  width={132}
                  height={56}
                  priority
                  className="h-11 w-auto sm:h-12"
                />
              </Link>
            </div>

            {/* 2. Centralna celina (1/3 širine na desktopu): Centrirani navigacioni meni */}
            <nav
              aria-label="Glavna navigacija"
              className="hidden lg:flex lg:w-1/3 lg:items-center lg:justify-center lg:gap-8"
            >
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-[4px] px-1.5 py-1 text-[16px] font-normal text-foreground transition-colors duration-150 hover:text-foreground/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* 3. Desna celina (1/3 širine na desktopu): Korpa + CTA dugme + mobilni okidač */}
            <div className="flex items-center justify-end gap-3 lg:w-1/3">
              <Link
                href="/korpa"
                aria-label={cartAriaLabel}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-border/20 bg-surface text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                {cartCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-brand px-1 text-xs font-semibold text-foreground"
                  >
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              <Link
                href="/#preuzmi-aplikaciju"
                className="hidden sm:inline-flex rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={
                    <Image
                      src="/vectors/button-icon.svg"
                      width={24}
                      height={24}
                      alt=""
                      aria-hidden="true"
                    />
                  }
                >
                  Zakaži termin
                </Button>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Otvori navigacioni meni"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] border border-border/20 bg-surface text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Container>
      </header>

      <MobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navItems={NAV_ITEMS}
        cartCount={cartCount}
      />
    </>
  );
}
