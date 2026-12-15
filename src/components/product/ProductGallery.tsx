"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils/format";

const FALLBACK_IMAGE = "/vectors/placeholder.svg";

export interface ProductGalleryProps {
  images: string[];
  productName: string;
  brand?: string;
  discountPercent?: number | null;
  isOutOfStock?: boolean;
  className?: string;
}

export function ProductGallery({
  images,
  productName,
  brand,
  discountPercent = null,
  isOutOfStock = false,
  className,
}: ProductGalleryProps) {
  const validImages = React.useMemo(() => {
    const cleaned = (images ?? [])
      .map((src) => (typeof src === "string" ? src.trim() : ""))
      .filter((src) => src.length > 0);

    return cleaned.length > 0 ? cleaned : [FALLBACK_IMAGE];
  }, [images]);

  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [failedSources, setFailedSources] = React.useState<
    Record<string, boolean>
  >({});

  React.useEffect(() => {
    setSelectedIndex(0);
  }, [validImages]);

  const safeIndex = selectedIndex < validImages.length ? selectedIndex : 0;
  const hasMultipleImages = validImages.length > 1;

  const resolveImageSrc = React.useCallback(
    (rawSrc: string) => {
      if (failedSources[rawSrc]) {
        return FALLBACK_IMAGE;
      }
      return rawSrc;
    },
    [failedSources],
  );

  const handleImageError = React.useCallback((rawSrc: string) => {
    if (rawSrc === FALLBACK_IMAGE) return;
    setFailedSources((prev) => {
      if (prev[rawSrc]) return prev;
      return { ...prev, [rawSrc]: true };
    });
  }, []);

  const handlePrevious = React.useCallback(() => {
    if (!hasMultipleImages) return;
    setSelectedIndex((prev) =>
      prev === 0 ? validImages.length - 1 : prev - 1,
    );
  }, [hasMultipleImages, validImages.length]);

  const handleNext = React.useCallback(() => {
    if (!hasMultipleImages) return;
    setSelectedIndex((prev) =>
      prev === validImages.length - 1 ? 0 : prev + 1,
    );
  }, [hasMultipleImages, validImages.length]);

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!hasMultipleImages) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      }
    },
    [hasMultipleImages, handlePrevious, handleNext],
  );

  const activeRawSrc = validImages[safeIndex] ?? FALLBACK_IMAGE;
  const activeSrc = resolveImageSrc(activeRawSrc);
  const isActiveSvg = activeSrc.toLowerCase().endsWith(".svg");

  const showDiscountBadge =
    typeof discountPercent === "number" && discountPercent > 0;

  const baseAlt = brand ? `${brand} — ${productName}` : productName;

  return (
    <div
      role="region"
      aria-label={`Galerija fotografija proizvoda ${productName}`}
      tabIndex={hasMultipleImages ? 0 : undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        "w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand",
        className,
      )}
    >
      {/* Glavni prikaz fotografije */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[4px] border border-border/15 bg-surface">
        <Image
          src={activeSrc}
          alt={
            hasMultipleImages
              ? `${baseAlt} — fotografija ${safeIndex + 1} od ${validImages.length}`
              : baseAlt
          }
          fill
          priority={safeIndex === 0}
          unoptimized={isActiveSvg}
          sizes="(max-width: 1024px) 100vw, 560px"
          onError={() => handleImageError(activeRawSrc)}
          className={cn(
            "object-cover transition-opacity duration-200",
            isOutOfStock && "opacity-75",
          )}
        />

        {/* Bedževi u gornjem levom uglu */}
        {(showDiscountBadge || isOutOfStock) && (
          <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
            {showDiscountBadge && (
              <Badge variant="brand">-{Math.round(discountPercent)}%</Badge>
            )}
            {isOutOfStock && <Badge variant="danger">Rasprodato</Badge>}
          </div>
        )}

        {/* Navigacione strelice (prikazuju se samo kada ima 2+ fotografija) */}
        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={handlePrevious}
              aria-label="Prethodna fotografija"
              className="absolute top-1/2 left-3 z-10 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[4px] border border-border/20 bg-background/80 text-foreground backdrop-blur-xs transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Sledeća fotografija"
              className="absolute top-1/2 right-3 z-10 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[4px] border border-border/20 bg-background/80 text-foreground backdrop-blur-xs transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Brojač fotografija u donjem desnom uglu */}
            <div
              aria-hidden="true"
              className="absolute right-3 bottom-3 z-10 rounded-[4px] border border-border/15 bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground/85 backdrop-blur-xs"
            >
              {safeIndex + 1} / {validImages.length}
            </div>
          </>
        )}
      </div>

      {/* Traka sličica (thumbnails) */}
      {hasMultipleImages && (
        <div
          role="group"
          aria-label="Izbor fotografije proizvoda"
          className="mt-3 flex gap-2.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {validImages.map((rawSrc, index) => {
            const thumbSrc = resolveImageSrc(rawSrc);
            const isThumbSvg = thumbSrc.toLowerCase().endsWith(".svg");
            const isSelected = index === safeIndex;

            return (
              <button
                key={`${rawSrc}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-pressed={isSelected}
                aria-label={`Prikaži fotografiju ${index + 1} od ${validImages.length}`}
                className={cn(
                  "relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-[4px] border bg-surface transition-all sm:h-20 sm:w-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  isSelected
                    ? "border-brand opacity-100 ring-1 ring-brand"
                    : "border-border/20 opacity-70 hover:border-border/45 hover:opacity-100",
                )}
              >
                <Image
                  src={thumbSrc}
                  alt=""
                  fill
                  unoptimized={isThumbSvg}
                  sizes="80px"
                  onError={() => handleImageError(rawSrc)}
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
