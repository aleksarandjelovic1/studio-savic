"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { CrossSellBlock } from "@/components/product/CrossSellBlock";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductInfo } from "@/components/product/ProductInfo";
import { ReviewForm } from "@/components/product/ReviewForm";
import { ReviewList } from "@/components/product/ReviewList";
import { UpsellBlock } from "@/components/product/UpsellBlock";
import type { ProductRow, ProductWithCategory } from "@/lib/data/products";
import type { ReviewWithAuthor } from "@/lib/data/reviews";

export interface ProductDetailClientProps {
  product: ProductWithCategory;
  upsellProducts: ProductRow[];
  crossSellProducts: ProductRow[];
  reviews: ReviewWithAuthor[];
  isAuthenticated: boolean;
  currentUserReview?: {
    rating: number;
    comment: string | null;
  } | null;
}

export function ProductDetailClient({
  product,
  upsellProducts,
  crossSellProducts,
  reviews,
  isAuthenticated,
  currentUserReview = null,
}: ProductDetailClientProps) {
  const hasDiscount =
    product.sale_price !== null &&
    product.sale_price >= 0 &&
    product.sale_price < product.price;

  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(
          ((product.price - product.sale_price!) / product.price) * 100,
        )
      : null;

  const isOutOfStock = product.stock <= 0;

  const handleScrollToReviews = React.useCallback(() => {
    const reviewsSection = document.getElementById("recenzije");
    if (reviewsSection) {
      reviewsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <article className="py-8 sm:py-12 lg:py-16">
      <Container>
        {/* Breadcrumb navigacija */}
        <nav
          aria-label="Putanja stranice"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-foreground/65 sm:mb-8"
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
            href="/proizvodi"
            className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Proizvodi
          </Link>

          {product.categories && (
            <>
              <ChevronRight
                className="h-3.5 w-3.5 text-foreground/40"
                aria-hidden="true"
              />
              <Link
                href={`/kategorija/${product.categories.slug}`}
                className="rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {product.categories.name}
              </Link>
            </>
          )}

          <ChevronRight
            className="h-3.5 w-3.5 text-foreground/40"
            aria-hidden="true"
          />

          <span
            aria-current="page"
            className="line-clamp-1 font-medium text-foreground/90"
          >
            {product.name}
          </span>
        </nav>

        {/* Glavni prikaz proizvoda: Galerija (levo) + Informacije i kupovina (desno) */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <ProductGallery
              images={product.images}
              productName={product.name}
              brand={product.brand}
              discountPercent={discountPercent}
              isOutOfStock={isOutOfStock}
            />
          </div>

          <div className="lg:col-span-6">
            <ProductInfo
              product={product}
              checkWishlistOnMount={isAuthenticated}
              onReviewsAnchorClick={handleScrollToReviews}
            />
          </div>
        </div>

        {/* Upsell („Nadogradi“) i Cross-sell („Dopuni“) blokovi */}
        {(upsellProducts.length > 0 || crossSellProducts.length > 0) && (
          <div className="mt-12 space-y-10 border-t border-border/15 pt-10 sm:mt-16 sm:space-y-12 sm:pt-12">
            <UpsellBlock
              currentProduct={{
                id: product.id,
                name: product.name,
                price: product.price,
                sale_price: product.sale_price,
              }}
              upsellProducts={upsellProducts}
            />

            <CrossSellBlock crossSellProducts={crossSellProducts} />
          </div>
        )}

        {/* Recenzije i forma za ocenjivanje */}
        <section
          id="recenzije"
          aria-labelledby="product-reviews-heading"
          className="mt-12 scroll-mt-24 border-t border-border/15 pt-10 sm:mt-16 sm:pt-12"
        >
          <div className="mb-6 space-y-1">
            <h2
              id="product-reviews-heading"
              className="font-display text-xl font-medium text-foreground sm:text-2xl"
            >
              Recenzije i ocene kupaca
            </h2>
            <p className="text-sm text-foreground/70">
              Pročitajte iskustva korisnika ili ostavite svoju ocenu za{" "}
              <span className="text-foreground">{product.name}</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ReviewList
                reviews={reviews}
                averageRating={Number(product.avg_rating ?? 0)}
                totalCount={Number(product.review_count ?? 0)}
              />
            </div>

            <div className="lg:col-span-5">
              <ReviewForm
                productId={product.id}
                productSlug={product.slug}
                isAuthenticated={isAuthenticated}
                existingReview={currentUserReview}
              />
            </div>
          </div>
        </section>
      </Container>
    </article>
  );
}
