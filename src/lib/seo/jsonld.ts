import type { JsonLdObject } from "@/components/seo/JsonLd";
import { SALON_INFO } from "@/lib/content/salon";
import { SALON_SERVICES, type SalonService } from "@/lib/content/services";

const DEFAULT_SITE_URL = "https://savicstudio.rs";
const DEFAULT_STREET_ADDRESS = "Pere Čodanovića 18";

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface ItemListEntry {
  name: string;
  url: string;
  image?: string | null;
  description?: string | null;
}

export interface BuildItemListOptions {
  id?: string;
  name?: string;
  description?: string;
  url?: string;
}

export interface BuildHairSalonOptions {
  siteUrl?: string;
  description?: string;
  streetAddress?: string | null;
  services?: ReadonlyArray<SalonService>;
  image?: string | null;
}

export interface ProductJsonLdInput {
  id?: string;
  slug: string;
  name: string;
  short_description?: string | null;
  description?: string | null;
  price: number;
  sale_price?: number | null;
  stock: number;
  brand?: string | null;
  images?: ReadonlyArray<string | null | undefined> | null;
  avg_rating?: number | null;
  review_count?: number | null;
  category?: {
    name: string;
    slug?: string;
  } | null;
}

export interface BuildProductOptions {
  siteUrl?: string;
  sku?: string;
}

export function getSiteUrl(rawUrl?: string): string {
  const candidate = (rawUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();

  if (!candidate) {
    return DEFAULT_SITE_URL;
  }

  const withProtocol = /^https?:\/\//i.test(candidate)
    ? candidate
    : `https://${candidate}`;

  try {
    const parsed = new URL(withProtocol);
    const cleanedPathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${cleanedPathname}`;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function toAbsoluteUrl(pathOrUrl: string, baseUrl?: string): string {
  const base = getSiteUrl(baseUrl);
  const trimmed = pathOrUrl.trim();

  if (!trimmed) {
    return base;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      return new URL(trimmed).toString();
    } catch {
      return base;
    }
  }

  // Odbaci nepodržane ili rizične šeme (npr. javascript:, data:)
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return base;
  }

  if (trimmed.startsWith("#")) {
    return `${base}/${trimmed}`;
  }

  const normalizedPath = `/${trimmed.replace(/^\/+/, "")}`;
  return normalizedPath === "/" ? base : `${base}${normalizedPath}`;
}

function isValidHttpUrl(value: string | undefined | null): value is string {
  if (!value) {
    return false;
  }
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function buildHairSalonJsonLd(
  options: BuildHairSalonOptions = {},
): JsonLdObject {
  const siteUrl = getSiteUrl(options.siteUrl);
  const salonId = `${siteUrl}/#hairsalon`;
  const services = options.services ?? SALON_SERVICES;
  const streetAddress =
    options.streetAddress === undefined
      ? DEFAULT_STREET_ADDRESS
      : options.streetAddress;

  const address: JsonLdObject = {
    "@type": "PostalAddress",
    addressLocality: SALON_INFO.city,
    addressCountry: "RS",
  };

  if (streetAddress && streetAddress.trim().length > 0) {
    address.streetAddress = streetAddress.trim();
  }

  const schema: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": salonId,
    name: SALON_INFO.name,
    url: siteUrl,
    description: (options.description ?? SALON_INFO.aboutStory).trim(),
    address,
    founder: {
      "@type": "Person",
      name: SALON_INFO.owner,
    },
    areaServed: {
      "@type": "City",
      name: SALON_INFO.city,
    },
  };

  if (options.image && options.image.trim().length > 0) {
    schema.image = toAbsoluteUrl(options.image, siteUrl);
  }

  if (isValidHttpUrl(SALON_INFO.instagramUrl)) {
    schema.sameAs = [SALON_INFO.instagramUrl.trim()];
  }

  if (services.length > 0) {
    schema.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: `Cenovnik usluga — ${SALON_INFO.name}`,
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        price: Number(service.price.toFixed(2)),
        priceCurrency: "RSD",
        itemOffered: {
          "@type": "Service",
          name: service.name,
          description: `Trajanje usluge: ${service.duration}`,
          provider: {
            "@id": salonId,
          },
        },
      })),
    };
  }

  return schema;
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<BreadcrumbItem>,
  siteUrl?: string,
): JsonLdObject | null {
  const base = getSiteUrl(siteUrl);
  const validItems = items
    .map((item) => ({
      name: item.name.trim(),
      url: item.url.trim(),
    }))
    .filter((item) => item.name.length > 0 && item.url.length > 0);

  if (validItems.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: validItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.url, base),
    })),
  };
}

export function buildItemListJsonLd(
  items: ReadonlyArray<ItemListEntry>,
  options: BuildItemListOptions = {},
  siteUrl?: string,
): JsonLdObject | null {
  const base = getSiteUrl(siteUrl);
  const validItems = items
    .map((item) => ({
      name: item.name.trim(),
      url: item.url.trim(),
      image: item.image?.trim() || null,
      description: item.description?.trim() || null,
    }))
    .filter((item) => item.name.length > 0 && item.url.length > 0);

  if (validItems.length === 0) {
    return null;
  }

  const schema: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: validItems.length,
    itemListElement: validItems.map((item, index) => {
      const listItem: JsonLdObject = {
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: toAbsoluteUrl(item.url, base),
      };

      if (item.image) {
        listItem.image = toAbsoluteUrl(item.image, base);
      }

      if (item.description) {
        listItem.description = item.description;
      }

      return listItem;
    }),
  };

  if (options.id && options.id.trim().length > 0) {
    schema["@id"] = options.id.trim();
  }

  if (options.name && options.name.trim().length > 0) {
    schema.name = options.name.trim();
  }

  if (options.description && options.description.trim().length > 0) {
    schema.description = options.description.trim();
  }

  if (options.url && options.url.trim().length > 0) {
    schema.url = toAbsoluteUrl(options.url, base);
  }

  return schema;
}

export function buildProductJsonLd(
  product: ProductJsonLdInput,
  options: BuildProductOptions = {},
): JsonLdObject | null {
  const siteUrl = getSiteUrl(options.siteUrl);
  const cleanName = product.name.trim();
  const cleanSlug = product.slug.trim().replace(/^\/+|\/+$/g, "");

  if (!cleanName || !cleanSlug) {
    return null;
  }

  const productUrl = toAbsoluteUrl(
    `/proizvodi/${encodeURIComponent(cleanSlug)}`,
    siteUrl,
  );

  const schema: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: cleanName,
    url: productUrl,
    sku: options.sku?.trim() || cleanSlug,
    brand: {
      "@type": "Brand",
      name: product.brand?.trim() || SALON_INFO.name,
    },
  };

  const description =
    product.short_description?.trim() || product.description?.trim();
  if (description) {
    schema.description = description;
  }

  if (product.category?.name?.trim()) {
    schema.category = product.category.name.trim();
  }

  const imageUrls = (product.images ?? [])
    .map((img) => img?.trim() ?? "")
    .filter((img) => img.length > 0)
    .map((img) => toAbsoluteUrl(img, siteUrl));

  if (imageUrls.length > 0) {
    schema.image = imageUrls;
  }

  if (Number.isFinite(product.price) && product.price >= 0) {
    const hasValidSalePrice =
      typeof product.sale_price === "number" &&
      Number.isFinite(product.sale_price) &&
      product.sale_price >= 0 &&
      product.sale_price < product.price;

    const effectivePrice = hasValidSalePrice
      ? (product.sale_price as number)
      : product.price;

    schema.offers = {
      "@type": "Offer",
      url: productUrl,
      price: Number(effectivePrice.toFixed(2)),
      priceCurrency: "RSD",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: SALON_INFO.name,
        url: siteUrl,
      },
    };
  }

  const reviewCount = product.review_count;
  const avgRating = product.avg_rating;

  if (
    typeof reviewCount === "number" &&
    Number.isFinite(reviewCount) &&
    reviewCount > 0 &&
    typeof avgRating === "number" &&
    Number.isFinite(avgRating) &&
    avgRating > 0 &&
    avgRating <= 5
  ) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(avgRating.toFixed(2)),
      reviewCount: Math.round(reviewCount),
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}
