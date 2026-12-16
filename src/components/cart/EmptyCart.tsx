import Link from "next/link";
import { ShoppingBag, Store } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils/format";

export interface EmptyCartProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

export function EmptyCart({
  title = "Vaša korpa je trenutno prazna",
  description = "Istražite našu ponudu profesionalnih preparata za negu i stilizovanje kose i brade i dodajte omiljene proizvode u korpu.",
  ctaLabel = "Istraži preparate",
  ctaHref = "/proizvodi",
  className,
}: EmptyCartProps) {
  return (
    <section
      aria-labelledby="empty-cart-heading"
      className={cn(
        "mx-auto max-w-2xl rounded-[4px] border border-border/15 bg-surface px-6 py-14 text-center sm:px-10 sm:py-20",
        className,
      )}
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[4px] border border-border/20 bg-surface-2 text-foreground/75">
        <ShoppingBag className="h-7 w-7" aria-hidden="true" />
      </div>

      <h2
        id="empty-cart-heading"
        className="mt-6 font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
      >
        {title}
      </h2>

      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-foreground/70 sm:text-base">
        {description}
      </p>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
        <Link
          href={ctaHref}
          className="w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
        >
          <Button
            type="button"
            variant="primary"
            size="lg"
            leftIcon={<Store className="h-5 w-5" aria-hidden="true" />}
            className="w-full sm:w-auto"
          >
            {ctaLabel}
          </Button>
        </Link>

        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center rounded-[4px] px-4 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Nazad na početnu
        </Link>
      </div>
    </section>
  );
}
