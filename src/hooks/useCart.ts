"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ProductRow } from "@/lib/data/products";
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  type AddedViaSource,
  type DeliveryMethod,
  type DiscountType,
} from "@/lib/pricing/calculator";

const CART_STORAGE_KEY = "savic-studio-cart-v1";
const FALLBACK_IMAGE = "/vectors/placeholder.svg";
const MAX_ITEM_QUANTITY_CAP = 10;

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  sizeLabel: string;
  image: string;
  price: number;
  salePrice: number | null;
  unitPrice: number;
  stock: number;
  quantity: number;
  addedVia: AddedViaSource;
}

export type AddCartProductInput = Pick<
  ProductRow,
  | "id"
  | "slug"
  | "name"
  | "brand"
  | "size_label"
  | "images"
  | "price"
  | "sale_price"
  | "stock"
>;

export interface AddCartItemInput {
  product: AddCartProductInput;
  quantity?: number;
  addedVia?: AddedViaSource;
}

export interface AppliedCoupon {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
}

export interface CartTotalsSummary {
  totalItems: number;
  subtotal: number;
  discountTotal: number;
  amountAfterDiscount: number;
  shippingTotal: number;
  total: number;
  remainingForFreeDelivery: number;
}

interface CartState {
  items: CartItem[];
  appliedCoupon: AppliedCoupon | null;
  hasHydrated: boolean;
}

interface CartActions {
  addItem: (input: AddCartItemInput) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  applyCoupon: (
    coupon: Omit<AppliedCoupon, "discountAmount"> & { discountAmount?: number },
  ) => void;
  removeCoupon: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export type CartStore = CartState & CartActions;

function resolveEffectiveUnitPrice(
  price: number,
  salePrice: number | null,
): { unitPrice: number; normalizedSalePrice: number | null } {
  const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;

  if (
    salePrice !== null &&
    Number.isFinite(salePrice) &&
    salePrice >= 0 &&
    salePrice < safePrice
  ) {
    return {
      unitPrice: salePrice,
      normalizedSalePrice: salePrice,
    };
  }

  return {
    unitPrice: safePrice,
    normalizedSalePrice: null,
  };
}

function resolvePrimaryImage(images: string[] | null | undefined): string {
  if (Array.isArray(images) && images.length > 0) {
    const first = images[0]?.trim();
    if (first) return first;
  }
  return FALLBACK_IMAGE;
}

export function getMaxAllowedQuantity(stock: number): number {
  if (!Number.isFinite(stock) || stock <= 0) {
    return 0;
  }
  return Math.min(Math.floor(stock), MAX_ITEM_QUANTITY_CAP);
}

export function calculateCartSubtotal(items: readonly CartItem[]): number {
  const rawSum = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  return Math.round(rawSum * 100) / 100;
}

export function calculateCartDiscount(
  subtotal: number,
  coupon: AppliedCoupon | null,
): number {
  if (!coupon || subtotal <= 0) {
    return 0;
  }

  if (coupon.discountType === "percent") {
    return Math.max(0, Math.round(subtotal * (coupon.discountValue / 100)));
  }

  return Math.max(0, Math.min(coupon.discountValue, subtotal));
}

export function calculateCartTotalsSummary(
  items: readonly CartItem[],
  coupon: AppliedCoupon | null,
  deliveryMethod: DeliveryMethod = "delivery",
): CartTotalsSummary {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = calculateCartSubtotal(items);
  const discountTotal = calculateCartDiscount(subtotal, coupon);
  const amountAfterDiscount = Math.max(0, subtotal - discountTotal);

  const shippingTotal =
    items.length === 0 || deliveryMethod === "pickup"
      ? 0
      : amountAfterDiscount >= FREE_DELIVERY_THRESHOLD
        ? 0
        : STANDARD_DELIVERY_FEE;

  const total = Math.max(0, amountAfterDiscount + shippingTotal);
  const remainingForFreeDelivery =
    deliveryMethod === "pickup"
      ? 0
      : Math.max(0, FREE_DELIVERY_THRESHOLD - amountAfterDiscount);

  return {
    totalItems,
    subtotal,
    discountTotal,
    amountAfterDiscount,
    shippingTotal,
    total,
    remainingForFreeDelivery,
  };
}

function recalculateAppliedCoupon(
  items: readonly CartItem[],
  coupon: AppliedCoupon | null,
): AppliedCoupon | null {
  if (!coupon || items.length === 0) {
    return null;
  }

  const subtotal = calculateCartSubtotal(items);
  const discountAmount = calculateCartDiscount(subtotal, coupon);

  return {
    ...coupon,
    discountAmount,
  };
}

export const useCart = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      appliedCoupon: null,
      hasHydrated: false,

      addItem: ({ product, quantity = 1, addedVia = "direct" }) => {
        const maxAllowed = getMaxAllowedQuantity(product.stock);
        if (maxAllowed <= 0) {
          return;
        }

        const requestedQty = Number.isFinite(quantity)
          ? Math.max(1, Math.floor(quantity))
          : 1;

        const { unitPrice, normalizedSalePrice } = resolveEffectiveUnitPrice(
          product.price,
          product.sale_price,
        );
        const primaryImage = resolvePrimaryImage(product.images);

        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.productId === product.id,
          );

          let nextItems: CartItem[];

          if (existingIndex >= 0) {
            const existing = state.items[existingIndex];
            const nextQuantity = Math.min(
              maxAllowed,
              existing.quantity + requestedQty,
            );
            const nextAddedVia: AddedViaSource =
              existing.addedVia === "direct" && addedVia !== "direct"
                ? addedVia
                : existing.addedVia;

            const updatedItem: CartItem = {
              ...existing,
              slug: product.slug,
              name: product.name,
              brand: product.brand,
              sizeLabel: product.size_label,
              image: primaryImage,
              price: product.price,
              salePrice: normalizedSalePrice,
              unitPrice,
              stock: product.stock,
              quantity: nextQuantity,
              addedVia: nextAddedVia,
            };

            nextItems = state.items.map((item, idx) =>
              idx === existingIndex ? updatedItem : item,
            );
          } else {
            const newItem: CartItem = {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              brand: product.brand,
              sizeLabel: product.size_label,
              image: primaryImage,
              price: product.price,
              salePrice: normalizedSalePrice,
              unitPrice,
              stock: product.stock,
              quantity: Math.min(maxAllowed, requestedQty),
              addedVia,
            };

            nextItems = [...state.items, newItem];
          }

          return {
            items: nextItems,
            appliedCoupon: recalculateAppliedCoupon(
              nextItems,
              state.appliedCoupon,
            ),
          };
        });
      },

      updateQuantity: (productId, quantity) => {
        set((state) => {
          const existing = state.items.find(
            (item) => item.productId === productId,
          );
          if (!existing) {
            return state;
          }

          if (!Number.isFinite(quantity) || quantity <= 0) {
            const nextItems = state.items.filter(
              (item) => item.productId !== productId,
            );
            return {
              items: nextItems,
              appliedCoupon: recalculateAppliedCoupon(
                nextItems,
                state.appliedCoupon,
              ),
            };
          }

          const maxAllowed = Math.max(1, getMaxAllowedQuantity(existing.stock));
          const clampedQuantity = Math.min(
            maxAllowed,
            Math.max(1, Math.floor(quantity)),
          );

          const nextItems = state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: clampedQuantity }
              : item,
          );

          return {
            items: nextItems,
            appliedCoupon: recalculateAppliedCoupon(
              nextItems,
              state.appliedCoupon,
            ),
          };
        });
      },

      removeItem: (productId) => {
        set((state) => {
          const nextItems = state.items.filter(
            (item) => item.productId !== productId,
          );
          return {
            items: nextItems,
            appliedCoupon: recalculateAppliedCoupon(
              nextItems,
              state.appliedCoupon,
            ),
          };
        });
      },

      clearCart: () => {
        set({
          items: [],
          appliedCoupon: null,
        });
      },

      applyCoupon: (coupon) => {
        set((state) => {
          if (state.items.length === 0) {
            return { appliedCoupon: null };
          }

          const subtotal = calculateCartSubtotal(state.items);
          const calculatedDiscount =
            typeof coupon.discountAmount === "number" &&
            Number.isFinite(coupon.discountAmount)
              ? Math.max(0, Math.min(coupon.discountAmount, subtotal))
              : calculateCartDiscount(subtotal, {
                  code: coupon.code,
                  discountType: coupon.discountType,
                  discountValue: coupon.discountValue,
                  discountAmount: 0,
                });

          return {
            appliedCoupon: {
              code: coupon.code.trim().toUpperCase(),
              discountType: coupon.discountType,
              discountValue: coupon.discountValue,
              discountAmount: calculatedDiscount,
            },
          };
        });
      },

      removeCoupon: () => {
        set({ appliedCoupon: null });
      },

      setHasHydrated: (hydrated) => {
        set({ hasHydrated: hydrated });
      },
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        appliedCoupon: state.appliedCoupon,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
