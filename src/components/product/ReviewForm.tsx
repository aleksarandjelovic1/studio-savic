"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, Send, Star } from "lucide-react";
import { Button, useToast } from "@/components/ui";
import type { ReviewRow } from "@/lib/data/reviews";
import { cn } from "@/lib/utils/format";

export interface ReviewFormProps {
  productId: string;
  productSlug?: string;
  isAuthenticated: boolean;
  existingReview?: {
    rating: number;
    comment: string | null;
  } | null;
  onReviewSubmitted?: (review: ReviewRow) => void;
  className?: string;
}

const RATING_LABELS: Record<number, string> = {
  1: "1 — Loše",
  2: "2 — Zadovoljavajuće",
  3: "3 — Dobro",
  4: "4 — Vrlo dobro",
  5: "5 — Odlično",
};

const MAX_COMMENT_LENGTH = 1000;

export function ReviewForm({
  productId,
  productSlug,
  isAuthenticated,
  existingReview = null,
  onReviewSubmitted,
  className,
}: ReviewFormProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [rating, setRating] = React.useState<number>(
    existingReview?.rating ?? 0,
  );
  const [hoveredRating, setHoveredRating] = React.useState<number>(0);
  const [comment, setComment] = React.useState<string>(
    existingReview?.comment ?? "",
  );
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setComment(existingReview.comment ?? "");
    }
  }, [existingReview]);

  const loginHref = productSlug
    ? `/prijava?redirect=${encodeURIComponent(`/proizvodi/${productSlug}`)}`
    : "/prijava";

  if (!isAuthenticated) {
    return (
      <div
        className={cn(
          "rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6",
          className,
        )}
      >
        <h3 className="font-display text-lg font-medium text-foreground">
          Ocenite ovaj proizvod
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground/75">
          Prijavite se na svoj korisnički nalog kako biste ostavili ocenu i
          podelili utiske sa ostalim kupcima.
        </p>
        <div className="mt-4">
          <Link
            href={loginHref}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[4px] bg-brand px-4 text-sm font-medium text-foreground transition-colors hover:bg-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Prijavite se da biste ocenili</span>
          </Link>
        </div>
      </div>
    );
  }

  const activeStarValue = hoveredRating > 0 ? hoveredRating : rating;
  const trimmedLength = comment.trim().length;
  const isEditing = Boolean(existingReview);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);

    if (rating < 1 || rating > 5) {
      setErrorMessage("Izaberite ocenu od 1 do 5 zvezdica pre slanja.");
      return;
    }

    if (trimmedLength > MAX_COMMENT_LENGTH) {
      setErrorMessage(
        `Komentar može imati najviše ${MAX_COMMENT_LENGTH} karaktera.`,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          rating,
          comment: trimmedLength > 0 ? comment.trim() : undefined,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        data: ReviewRow | null;
        error: string | null;
      } | null;

      if (response.status === 401) {
        setErrorMessage(
          "Vaša sesija je istekla. Prijavite se ponovo da biste poslali recenziju.",
        );
        return;
      }

      if (!response.ok || !payload?.data) {
        setErrorMessage(
          payload?.error ||
            "Došlo je do greške pri čuvanju recenzije. Pokušajte ponovo.",
        );
        return;
      }

      onReviewSubmitted?.(payload.data);

      toast({
        title: isEditing ? "Recenzija je ažurirana" : "Recenzija je sačuvana",
        description: "Hvala što ste podelili svoje iskustvo sa preparatom.",
        variant: "success",
      });

      router.refresh();
    } catch {
      setErrorMessage(
        "Greška u vezi sa mrežom. Proverite konekciju i pokušajte ponovo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        "space-y-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:p-6",
        className,
      )}
    >
      <div className="space-y-1">
        <h3 className="font-display text-lg font-medium text-foreground">
          {isEditing ? "Izmenite svoju recenziju" : "Ocenite ovaj proizvod"}
        </h3>
        <p className="text-xs leading-relaxed text-foreground/70">
          {isEditing
            ? "Već ste ocenili ovaj proizvod. Možete ažurirati svoju ocenu ili komentar."
            : "Izaberite broj zvezdica i opciono napišite kratak komentar o korišćenju."}
        </p>
      </div>

      {/* Izbor ocene 1–5 */}
      <div className="space-y-2">
        <span
          id="review-rating-label"
          className="block text-sm font-medium text-foreground"
        >
          Vaša ocena <span className="text-danger">*</span>
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="radiogroup"
            aria-labelledby="review-rating-label"
            onMouseLeave={() => setHoveredRating(0)}
            className="inline-flex items-center gap-1"
          >
            {[1, 2, 3, 4, 5].map((starValue) => {
              const isSelected = rating === starValue;
              const isFilled = starValue <= activeStarValue;

              return (
                <button
                  key={starValue}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={RATING_LABELS[starValue]}
                  onMouseEnter={() => setHoveredRating(starValue)}
                  onClick={() => {
                    setRating(starValue);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-transparent transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <Star
                    className={cn(
                      "h-6 w-6 transition-colors",
                      isFilled ? "fill-star text-star" : "text-foreground/30",
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-foreground/75">
            {activeStarValue > 0
              ? RATING_LABELS[activeStarValue]
              : "Kliknite na zvezdicu za ocenu"}
          </span>
        </div>
      </div>

      {/* Opcioni komentar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`review-comment-${productId}`}
            className="text-sm font-medium text-foreground"
          >
            Komentar{" "}
            <span className="text-xs font-normal text-foreground/55">
              (opciono)
            </span>
          </label>
          <span
            className={cn(
              "text-xs",
              trimmedLength > MAX_COMMENT_LENGTH
                ? "text-danger"
                : "text-foreground/55",
            )}
          >
            {comment.length} / {MAX_COMMENT_LENGTH}
          </span>
        </div>

        <textarea
          id={`review-comment-${productId}`}
          rows={4}
          maxLength={MAX_COMMENT_LENGTH}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            if (errorMessage) setErrorMessage(null);
          }}
          placeholder="Napišite utiske o teksturi, mirisu, postojanosti ili nezi kose i brade..."
          className="w-full rounded-[4px] border border-border/25 bg-surface-2 p-3 text-sm leading-relaxed text-foreground placeholder:text-foreground/45 transition-colors focus:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        />
      </div>

      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-danger">
          {errorMessage}
        </p>
      )}

      <div className="pt-1">
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
        >
          {isEditing ? "Sačuvaj izmene recenzije" : "Pošalji recenziju"}
        </Button>
      </div>
    </form>
  );
}
