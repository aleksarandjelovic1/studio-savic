"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { Button, useToast } from "@/components/ui";
import { cn } from "@/lib/utils/format";

export interface WishlistButtonProps {
  productId: string;
  initialWishlisted?: boolean;
  checkInitialOnMount?: boolean;
  variant?: "default" | "icon";
  onToggleSuccess?: (wishlisted: boolean) => void;
  className?: string;
}

export function WishlistButton({
  productId,
  initialWishlisted = false,
  checkInitialOnMount = false,
  variant = "default",
  onToggleSuccess,
  className,
}: WishlistButtonProps) {
  const { toast } = useToast();
  const [wishlisted, setWishlisted] =
    React.useState<boolean>(initialWishlisted);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);

  React.useEffect(() => {
    setWishlisted(initialWishlisted);
  }, [initialWishlisted]);

  React.useEffect(() => {
    if (!checkInitialOnMount || !productId) return;

    const controller = new AbortController();

    fetch("/api/wishlist", {
      method: "GET",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return;
        const payload = (await response.json()) as {
          data: { productIds: string[] } | null;
          error: string | null;
        };
        if (payload.data && Array.isArray(payload.data.productIds)) {
          setWishlisted(payload.data.productIds.includes(productId));
        }
      })
      .catch(() => {
        // Neprijavljen korisnik ili prekinut zahtev — ostaje podrazumevano stanje
      });

    return () => {
      controller.abort();
    };
  }, [checkInitialOnMount, productId]);

  const handleToggle = async () => {
    if (isSubmitting || !productId) return;

    const previousState = wishlisted;
    const optimisticNext = !previousState;

    setWishlisted(optimisticNext);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      if (response.status === 401) {
        setWishlisted(previousState);
        toast({
          title: "Potrebna je prijava",
          description:
            "Prijavite se na svoj nalog da biste sačuvali proizvod u listu želja.",
          variant: "info",
        });
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        data: { wishlisted: boolean; productId: string } | null;
        error: string | null;
      } | null;

      if (!response.ok || !payload?.data) {
        setWishlisted(previousState);
        toast({
          title: "Greška sa listom želja",
          description:
            payload?.error ||
            "Trenutno nije moguće ažurirati listu želja. Pokušajte ponovo.",
          variant: "danger",
        });
        return;
      }

      const confirmedWishlisted = Boolean(payload.data.wishlisted);
      setWishlisted(confirmedWishlisted);
      onToggleSuccess?.(confirmedWishlisted);

      toast({
        title: confirmedWishlisted
          ? "Dodato u listu želja"
          : "Uklonjeno iz liste želja",
        description: confirmedWishlisted
          ? "Proizvod je sačuvan na vašem korisničkom nalogu."
          : "Proizvod je uklonjen sa vaše liste želja.",
        variant: "success",
      });
    } catch {
      setWishlisted(previousState);
      toast({
        title: "Greška u vezi sa mrežom",
        description: "Proverite internet konekciju i pokušajte ponovo.",
        variant: "danger",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const accessibleLabel = wishlisted
    ? "Ukloni proizvod iz liste želja"
    : "Sačuvaj proizvod u listu želja";

  const heartIcon = (
    <Heart
      className={cn(
        "h-4 w-4 transition-colors",
        wishlisted ? "fill-brand text-brand" : "text-foreground/80",
      )}
      aria-hidden="true"
    />
  );

  if (variant === "icon") {
    return (
      <Button
        type="button"
        variant="outline"
        size="md"
        disabled={isSubmitting}
        aria-pressed={wishlisted}
        aria-label={accessibleLabel}
        title={accessibleLabel}
        onClick={handleToggle}
        className={cn(
          "w-12 shrink-0 px-0",
          wishlisted && "border-brand/50 bg-brand/10 hover:bg-brand/15",
          className,
        )}
      >
        {heartIcon}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="md"
      disabled={isSubmitting}
      aria-pressed={wishlisted}
      aria-label={accessibleLabel}
      leftIcon={heartIcon}
      onClick={handleToggle}
      className={cn(
        wishlisted && "border-brand/50 bg-brand/10 hover:bg-brand/15",
        className,
      )}
    >
      {wishlisted ? "Sačuvano u listi želja" : "Sačuvaj u listu želja"}
    </Button>
  );
}
