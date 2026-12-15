import { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

export type DeliveryMethod = Database['public']['Enums']['delivery_method'];
export type AddedViaSource = Database['public']['Enums']['added_via_source'];
export type DiscountType = Database['public']['Enums']['discount_type'];

export interface CheckoutCartItemInput {
    productId: string;
    quantity: number;
    addedVia?: AddedViaSource;
}

export interface CalculatedOrderItem {
    product_id: string;
    product_name: string;
    unit_price: number;
    quantity: number;
    line_total: number;
    added_via: AddedViaSource;
}

export interface CouponValidationSuccess {
    valid: true;
    couponId: string;
    code: string;
    discountType: DiscountType;
    discountValue: number;
    discountAmount: number;
}

export interface CouponValidationFailure {
    valid: false;
    error: string;
}

export type CouponValidationResult =
    | CouponValidationSuccess
    | CouponValidationFailure;

export interface OrderCalculationResult {
    items: CalculatedOrderItem[];
    subtotal: number;
    discountTotal: number;
    shippingTotal: number;
    total: number;
    appliedCoupon: CouponValidationSuccess | null;
}

export const FREE_DELIVERY_THRESHOLD = 4000;
export const STANDARD_DELIVERY_FEE = 450;

function formatRsdPlain(amount: number): string {
    return `${new Intl.NumberFormat('sr-RS').format(amount)} RSD`;
}

/**
 * Validira promo kod na serveru i izračunava iznos popusta za datu osnovicu (subtotal).
 */
export async function validateCouponForSubtotal(
    rawCode: string,
    subtotal: number
): Promise<CouponValidationResult> {
    const normalizedCode = rawCode.trim().toUpperCase();

    if (!normalizedCode) {
        return { valid: false, error: 'Unesite promo kod.' };
    }

    const admin = createAdminClient();
    const { data: coupon, error } = await admin
        .from('coupons')
        .select('*')
        .eq('code', normalizedCode)
        .maybeSingle();

    if (error) {
        return {
            valid: false,
            error: 'Greška prilikom provere promo koda. Pokušajte ponovo.',
        };
    }

    if (!coupon) {
        return { valid: false, error: 'Uneti promo kod ne postoji.' };
    }

    if (!coupon.is_active) {
        return { valid: false, error: 'Promo kod više nije aktivan.' };
    }

    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    if (validFrom > now) {
        return { valid: false, error: 'Promo kod još uvek nije aktivan.' };
    }

    if (coupon.valid_until && new Date(coupon.valid_until) < now) {
        return { valid: false, error: 'Promo kod je istekao.' };
    }

    if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
        return {
            valid: false,
            error: 'Promo kod je dostigao maksimalan broj korišćenja.',
        };
    }

    const minAmount = Number(coupon.min_order_amount);
    if (subtotal < minAmount) {
        return {
            valid: false,
            error: `Minimalni iznos porudžbine za ovaj kupon je ${formatRsdPlain(minAmount)}.`,
        };
    }

    const discountValue = Number(coupon.discount_value);
    const discountAmount =
        coupon.discount_type === 'percent'
            ? Math.round(subtotal * (discountValue / 100))
            : Math.min(discountValue, subtotal);

    return {
        valid: true,
        couponId: coupon.id,
        code: coupon.code,
        discountType: coupon.discount_type,
        discountValue,
        discountAmount: Math.max(0, discountAmount),
    };
}

export function calculateShippingTotal(
    deliveryMethod: DeliveryMethod,
    amountAfterDiscount: number
): number {
    if (deliveryMethod === 'pickup') {
        return 0;
    }

    return amountAfterDiscount >= FREE_DELIVERY_THRESHOLD
        ? 0
        : STANDARD_DELIVERY_FEE;
}

export async function calculateOrderTotals(params: {
    items: CheckoutCartItemInput[];
    deliveryMethod: DeliveryMethod;
    couponCode?: string | null;
}): Promise<OrderCalculationResult> {
    const { items, deliveryMethod, couponCode } = params;

    if (!items || items.length === 0) {
        throw new Error('Korpa je prazna.');
    }

    for (const item of items) {
        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
            throw new Error('Količina proizvoda mora biti pozitivan ceo broj.');
        }
    }

    const uniqueProductIds = Array.from(new Set(items.map((i) => i.productId)));

    const admin = createAdminClient();
    const { data: products, error } = await admin
        .from('products')
        .select('id, name, price, sale_price, is_active')
        .in('id', uniqueProductIds);

    if (error || !products) {
        throw new Error('Greška pri učitavanju proizvoda iz baze.');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    const calculatedItems: CalculatedOrderItem[] = items.map((item) => {
        const product = productMap.get(item.productId);

        if (!product || !product.is_active) {
            throw new Error('Jedan ili više proizvoda iz korpe više nije dostupan.');
        }

        const effectivePrice =
            product.sale_price !== null
                ? Number(product.sale_price)
                : Number(product.price);

        const lineTotal = Math.round(effectivePrice * item.quantity * 100) / 100;

        return {
            product_id: product.id,
            product_name: product.name,
            unit_price: effectivePrice,
            quantity: item.quantity,
            line_total: lineTotal,
            added_via: item.addedVia ?? 'direct',
        };
    });

    const subtotal = calculatedItems.reduce(
        (sum, item) => sum + item.line_total,
        0
    );

    let appliedCoupon: CouponValidationSuccess | null = null;
    let discountTotal = 0;

    if (couponCode && couponCode.trim().length > 0) {
        const couponResult = await validateCouponForSubtotal(couponCode, subtotal);
        if (!couponResult.valid) {
            throw new Error(couponResult.error);
        }
        appliedCoupon = couponResult;
        discountTotal = couponResult.discountAmount;
    }

    const amountAfterDiscount = Math.max(0, subtotal - discountTotal);
    const shippingTotal = calculateShippingTotal(
        deliveryMethod,
        amountAfterDiscount
    );
    const total = Math.max(0, amountAfterDiscount + shippingTotal);

    return {
        items: calculatedItems,
        subtotal,
        discountTotal,
        shippingTotal,
        total,
        appliedCoupon,
    };
}