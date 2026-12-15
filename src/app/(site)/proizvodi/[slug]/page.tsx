import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getProductReviews } from "@/lib/data/reviews";
import { createClient } from "@/lib/supabase/server";
import { ProductDetailClient } from "../ProductDetailClient";
import { ToastProvider } from "@/components/ui";

export interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const product = await getProductBySlug(slug);

    if (!product) {
      return {
        title: "Proizvod nije pronađen",
        description: "Traženi preparat nije dostupan u webshop-u Savić Studio.",
      };
    }

    const title =
      product.seo_title?.trim() || `${product.name} — ${product.brand}`;
    const description =
      product.seo_description?.trim() ||
      product.short_description?.trim() ||
      `Poručite ${product.name} (${product.brand}) u webshop-u Savić Studio.`;

    const primaryImage =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images[0]?.trim()
        : undefined;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: "website",
        locale: "sr_RS",
        ...(primaryImage ? { images: [{ url: primaryImage }] } : {}),
      },
    };
  } catch {
    return {
      title: "Detalji proizvoda",
      description: "Pregled profesionalnih preparata u webshop-u Savić Studio.",
    };
  }
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const supabase = await createClient();

  const [relatedProducts, reviews, authResult] = await Promise.all([
    getRelatedProducts(product.upsell_ids ?? [], product.cross_sell_ids ?? []),
    getProductReviews(product.id),
    supabase.auth.getUser(),
  ]);

  const currentUser = authResult.data.user ?? null;
  const isAuthenticated = Boolean(currentUser);

  const existingUserReviewRow = currentUser
    ? (reviews.find((review) => review.user_id === currentUser.id) ?? null)
    : null;

  const currentUserReview = existingUserReviewRow
    ? {
        rating: existingUserReviewRow.rating,
        comment: existingUserReviewRow.comment,
      }
    : null;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://savicstudio.rs";
  const productUrl = `${siteUrl}/proizvodi/${product.slug}`;

  const effectivePrice =
    product.sale_price !== null &&
    product.sale_price >= 0 &&
    product.sale_price < product.price
      ? product.sale_price
      : product.price;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Početna",
        item: `${siteUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Proizvodi",
        item: `${siteUrl}/proizvodi`,
      },
      ...(product.categories
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: product.categories.name,
              item: `${siteUrl}/kategorija/${product.categories.slug}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: product.name,
              item: productUrl,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: productUrl,
            },
          ]),
    ],
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.short_description ||
      product.description ||
      `${product.name} — ${product.brand}`,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    sku: product.slug,
    ...(Array.isArray(product.images) && product.images.length > 0
      ? { image: product.images }
      : {}),
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "RSD",
      price: effectivePrice,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(Number(product.review_count ?? 0) > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(product.avg_rating),
            reviewCount: Number(product.review_count),
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  return (
    <>
      <ToastProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productJsonLd),
          }}
        />

        <ProductDetailClient
          product={product}
          upsellProducts={relatedProducts.upsellProducts}
          crossSellProducts={relatedProducts.crossSellProducts}
          reviews={reviews}
          isAuthenticated={isAuthenticated}
          currentUserReview={currentUserReview}
        />
      </ToastProvider>
    </>
  );
}
