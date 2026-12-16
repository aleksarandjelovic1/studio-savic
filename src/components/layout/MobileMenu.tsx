"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Scissors, ShoppingBag, Store } from "lucide-react";
import { Drawer, Button } from "@/components/ui";
import { SALON_INFO } from "@/lib/content/salon";
import { cn } from "@/lib/utils/format";

export interface NavItem {
  label: string;
  href: string;
}

export interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
  cartCount?: number;
}

export function MobileMenu({
  open,
  onClose,
  navItems,
  cartCount = 0,
}: MobileMenuProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="right"
      title={SALON_INFO.name}
      description={SALON_INFO.fullLocation}
    >
      <div className="flex h-full flex-col justify-between gap-8">
        <nav aria-label="Mobilna navigacija" className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="rounded-[4px] px-3 py-3 text-base font-normal text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/proizvodi"
            onClick={onClose}
            className="mt-2 flex items-center gap-2.5 rounded-[4px] border border-border/15 bg-surface-2/60 px-3 py-3 text-base font-normal text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <Store className="h-4 w-4 text-star" aria-hidden="true" />
            <span>Preparati (Webshop)</span>
          </Link>

          <Link
            href="/korpa"
            onClick={onClose}
            className="mt-1.5 flex items-center justify-between rounded-[4px] border border-border/15 bg-surface-2/60 px-3 py-3 text-base font-normal text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <span className="flex items-center gap-2.5">
              <ShoppingBag
                className="h-4 w-4 text-foreground/80"
                aria-hidden="true"
              />
              <span>Korpa</span>
            </span>

            <span
              className={cn(
                "inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] px-1.5 text-xs font-semibold",
                cartCount > 0
                  ? "bg-brand text-foreground"
                  : "border border-border/20 bg-surface text-foreground/75",
              )}
            >
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          </Link>
        </nav>

        <div className="flex flex-col gap-4 border-t border-border/15 pt-5">
          <a href="/#preuzmi-aplikaciju" onClick={onClose} className="w-full">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Scissors className="h-5 w-5" />}
              className="w-full"
            >
              Zakaži termin
            </Button>
          </a>

          <a
            href={SALON_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-[4px] border border-border/20 px-4 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <Image
              src="/vectors/instagram.svg"
              alt=""
              width={16}
              height={16}
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
            />
            <span>{SALON_INFO.instagramHandle}</span>
          </a>
        </div>
      </div>
    </Drawer>
  );
}
