"use client";

import * as React from "react";
import { CheckCircle2, MessageSquareText, Star } from "lucide-react";
import { Badge } from "@/components/ui";
import type { ReviewWithAuthor } from "@/lib/data/reviews";
import { cn, formatDateSR } from "@/lib/utils/format";

export interface ReviewListProps {
  reviews: ReviewWithAuthor[];
  averageRating?: number;
  totalCount?: number;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (parts.length === 0) return "KS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatReviewCountSR(count: number): string {
  if (count === 0) return "Još nema recenzija";
  if (count === 1) return "1 recenzija";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} recenzije`;
  }
  return `${count} recenzija`;
}

export function ReviewList({
  reviews,
  averageRating,
  totalCount,
  className,
}: ReviewListProps) {
  const [failedAvatars, setFailedAvatars] = React.useState<
    Record<string, boolean>
  >({});

  const visibleReviews = React.useMemo(
    () => (reviews ?? []).filter((review) => !review.is_hidden),
    [reviews],
  );

  const effectiveCount =
    typeof totalCount === "number" && totalCount >= visibleReviews.length
      ? totalCount
      : visibleReviews.length;

  const computedAverage = React.useMemo(() => {
    if (typeof averageRating === "number" && averageRating > 0) {
      return averageRating;
    }
    if (visibleReviews.length === 0) return 0;
    const sum = visibleReviews.reduce(
      (acc, item) => acc + Number(item.rating || 0),
      0,
    );
    return sum / visibleReviews.length;
  }, [averageRating, visibleReviews]);

  const roundedStars = Math.round(computedAverage);

  const handleAvatarError = (reviewId: string) => {
    setFailedAvatars((prev) => {
      if (prev[reviewId]) return prev;
      return { ...prev, [reviewId]: true };
    });
  };

  return (
    <div className={cn("space-y-5", className)}>
      {/* Sažetak ocena */}
      <div className="flex flex-col justify-between gap-4 rounded-[4px] border border-border/15 bg-surface p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-1 font-display">
            <span className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {effectiveCount > 0 ? computedAverage.toFixed(1) : "0.0"}
            </span>
            <span className="text-sm text-foreground/55">/ 5</span>
          </div>

          <div className="space-y-1">
            <div
              className="flex items-center gap-1"
              aria-label={
                effectiveCount > 0
                  ? `Prosečna ocena ${computedAverage.toFixed(1)} od 5`
                  : "Proizvod još nije ocenjen"
              }
            >
              {[1, 2, 3, 4, 5].map((starIndex) => (
                <Star
                  key={starIndex}
                  className={cn(
                    "h-4 w-4",
                    starIndex <= roundedStars
                      ? "fill-star text-star"
                      : "text-foreground/25",
                  )}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-xs font-medium text-foreground/75">
              {formatReviewCountSR(effectiveCount)}
            </p>
          </div>
        </div>

        <p className="max-w-sm text-xs leading-relaxed text-foreground/65 sm:text-right">
          Prikazani su utisci i ocene kupaca salona. Oznaka „Verifikovana
          kupovina” potvrđuje završenu porudžbinu ovog preparata.
        </p>
      </div>

      {/* Lista recenzija ili prazno stanje */}
      {visibleReviews.length === 0 ? (
        <div
          role="status"
          className="flex flex-col items-center justify-center rounded-[4px] border border-border/15 bg-surface px-6 py-12 text-center"
        >
          <div className="mb-3.5 inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-border/20 bg-surface-2 text-foreground/75">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-medium text-foreground">
            Još nema recenzija za ovaj proizvod
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-foreground/70">
            Budite prvi koji će podeliti svoje iskustvo i pomoći drugim kupcima
            pri izboru preparata.
          </p>
        </div>
      ) : (
        <ul className="space-y-4" role="list" aria-label="Recenzije kupaca">
          {visibleReviews.map((review) => {
            const hasAvatar =
              Boolean(review.author_avatar) && !failedAvatars[review.id];
            const cleanComment = review.comment?.trim() ?? "";

            return (
              <li
                key={review.id}
                className="rounded-[4px] border border-border/15 bg-surface p-4 sm:p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex items-center gap-3">
                    {hasAvatar ? (
                      <img
                        src={review.author_avatar!}
                        alt={review.author_name}
                        onError={() => handleAvatarError(review.id)}
                        className="h-10 w-10 shrink-0 rounded-[4px] border border-border/15 bg-surface-2 object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-border/20 bg-surface-2 text-xs font-semibold tracking-wider text-foreground/85"
                      >
                        {getInitials(review.author_name)}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {review.author_name}
                        </span>

                        {review.is_verified_purchase && (
                          <Badge variant="success">
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Verifikovana kupovina</span>
                          </Badge>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-1"
                        aria-label={`Ocena ${review.rating} od 5`}
                      >
                        {[1, 2, 3, 4, 5].map((starIndex) => (
                          <Star
                            key={starIndex}
                            className={cn(
                              "h-3.5 w-3.5",
                              starIndex <= review.rating
                                ? "fill-star text-star"
                                : "text-foreground/25",
                            )}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <time
                    dateTime={review.created_at}
                    className="text-xs text-foreground/55"
                  >
                    {formatDateSR(review.created_at)}
                  </time>
                </div>

                <div className="mt-3.5 border-t border-border/10 pt-3">
                  {cleanComment.length > 0 ? (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                      {cleanComment}
                    </p>
                  ) : (
                    <p className="text-xs italic text-foreground/55">
                      Kupac je ocenio proizvod bez dodatnog teksta komentara.
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
