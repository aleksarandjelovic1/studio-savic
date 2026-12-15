"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Loader2, Search, X } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { cn, formatPriceRSD } from "@/lib/utils/format";

const PLACEHOLDER_IMAGE = "/vectors/placeholder.svg";
const MAX_QUERY_LENGTH = 100;
const MAX_SUGGESTIONS = 6;

export interface SearchProductSuggestion {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  sale_price: number | null;
  images: string[];
}

export interface SearchBarProps {
  initialQuery?: string;
  onSearchSubmit?: (query: string) => void;
  onQueryChange?: (query: string) => void;
  placeholder?: string;
  fallbackItems?: SearchProductSuggestion[];
  className?: string;
}

export function normalizeSerbianSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function SearchBar({
  initialQuery = "",
  onSearchSubmit,
  onQueryChange,
  placeholder = "Pretraži preparate (npr. sampon, pomada, ulje)...",
  fallbackItems,
  className,
}: SearchBarProps) {
  const [query, setQuery] = React.useState<string>(initialQuery);
  const [results, setResults] = React.useState<SearchProductSuggestion[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isOpen, setIsOpen] = React.useState<boolean>(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const isInitialMountRef = React.useRef<boolean>(true);

  const debouncedQuery = useDebounce(query, 250);

  React.useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  React.useEffect(() => {
    const trimmed = debouncedQuery.trim();

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
    } else {
      onQueryChange?.(trimmed);
    }

    if (trimmed.length === 0) {
      setResults([]);
      setError(null);
      setIsLoading(false);
      setIsOpen(false);
      return;
    }

    if (trimmed.length > MAX_QUERY_LENGTH) {
      setResults([]);
      setIsLoading(false);
      setError(
        `Upit za pretragu može imati najviše ${MAX_QUERY_LENGTH} karaktera.`,
      );
      setIsOpen(true);
      return;
    }

    if (fallbackItems) {
      const normalizedNeedle = normalizeSerbianSearchText(trimmed);
      const matched = fallbackItems
        .filter((item) => {
          const haystack = normalizeSerbianSearchText(
            `${item.name} ${item.brand}`,
          );
          return haystack.includes(normalizedNeedle);
        })
        .slice(0, MAX_SUGGESTIONS);

      setResults(matched);
      setError(null);
      setIsLoading(false);
      setIsOpen(true);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetch(`/api/products/search?q=${encodeURIComponent(trimmed)}`, {
      method: "GET",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as {
          data: SearchProductSuggestion[] | null;
          error: string | null;
        };

        if (!response.ok || payload.error) {
          throw new Error(payload.error || "Greška pri pretrazi proizvoda.");
        }

        setResults(Array.isArray(payload.data) ? payload.data : []);
        setIsOpen(true);
      })
      .catch((fetchError: unknown) => {
        if (
          fetchError instanceof DOMException &&
          fetchError.name === "AbortError"
        ) {
          return;
        }
        setResults([]);
        setError("Trenutno nije moguće učitati predloge pretrage.");
        setIsOpen(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, fallbackItems, onQueryChange]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    setIsOpen(false);
    onSearchSubmit?.(trimmed);
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setError(null);
    setIsOpen(false);
    onSearchSubmit?.("");
    inputRef.current?.focus();
  };

  const trimmedDebounced = debouncedQuery.trim();
  const showDropdown = isOpen && query.trim().length > 0;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Pretraga proizvoda"
        className="relative flex items-center"
      >
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-foreground/50"
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            if (event.target.value.trim().length > 0) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            if (query.trim().length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          aria-label="Pretraži proizvode"
          aria-expanded={showDropdown}
          aria-controls="catalog-search-suggestions"
          autoComplete="off"
          className="h-11 w-full rounded-[4px] border border-border/20 bg-surface pl-10 pr-20 text-sm text-foreground placeholder:text-foreground/45 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 [&::-webkit-search-cancel-button]:hidden"
        />

        <div className="absolute right-2.5 flex items-center gap-1.5">
          {isLoading && (
            <Loader2
              className="h-4 w-4 animate-spin text-foreground/60"
              aria-label="Pretraživanje u toku"
            />
          )}

          {query.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Obriši unos pretrage"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] text-foreground/65 transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {showDropdown && (
        <div
          id="catalog-search-suggestions"
          role="listbox"
          aria-label="Predlozi proizvoda"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-[4px] border border-border/20 bg-surface shadow-xl"
        >
          {isLoading && results.length === 0 ? (
            <div className="px-4 py-5 text-center text-sm text-foreground/65">
              Pretraživanje preparata...
            </div>
          ) : error ? (
            <div className="px-4 py-4 text-sm text-danger" role="alert">
              {error}
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-5 text-center text-sm text-foreground/65">
              Nema pronađenih preparata za pojam{" "}
              <span className="font-medium text-foreground">
                „{trimmedDebounced}”
              </span>
              .
            </div>
          ) : (
            <>
              <ul className="divide-y divide-border/10">
                {results.map((item) => {
                  const firstImage = item.images?.[0]?.trim();
                  const imageSrc =
                    firstImage && firstImage.length > 0
                      ? firstImage
                      : PLACEHOLDER_IMAGE;
                  const isSvg = imageSrc.toLowerCase().endsWith(".svg");
                  const hasDiscount =
                    typeof item.sale_price === "number" &&
                    item.sale_price >= 0 &&
                    item.sale_price < item.price;
                  const effectivePrice = hasDiscount
                    ? item.sale_price!
                    : item.price;

                  return (
                    <li key={item.id}>
                      <Link
                        href={`/proizvodi/${item.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[4px] border border-border/15 bg-surface-2">
                            <Image
                              src={imageSrc}
                              alt={item.name}
                              width={44}
                              height={44}
                              unoptimized={isSvg}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {item.name}
                            </p>
                            <p className="truncate text-xs text-foreground/60">
                              {item.brand}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end">
                          <span className="font-display text-sm font-medium text-foreground">
                            {formatPriceRSD(effectivePrice)}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs text-foreground/45 line-through">
                              {formatPriceRSD(item.price)}
                            </span>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {onSearchSubmit && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onSearchSubmit(trimmedDebounced);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between border-t border-border/15 bg-surface-2/60 px-3.5 py-2.5 text-left text-xs font-medium text-foreground/85 transition-colors hover:bg-surface-2 hover:text-foreground"
                >
                  <span>Prikaži sve rezultate za „{trimmedDebounced}”</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
