import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiUser } from '@/lib/auth/guards';
import { calculateOrderTotals } from '@/lib/pricing/calculator';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Json } from '@/types/database';

const shippingAddressSchema = z.object({
    street: z.string().trim().min(2, 'Unesite ulicu i broj.'),
    city: z.string().trim().min(2, 'Unesite grad ili mesto.'),
    postalCode: z.string().trim().min(3, 'Unesite poštanski broj.'),
    apartment: z.string().trim().optional(),
});

const checkoutSchema = z
    .object({
        items: z
            .array(
                z.object({
                    productId: z.string().uuid('Neispravan identifikator proizvoda.'),
                    quantity: z.number().int().min(1).max(99),
                    addedVia: z.enum(['direct', 'upsell', 'cross_sell']).optional(),
                })
            )
            .min(1, 'Korpa ne može biti prazna.'),
        deliveryMethod: z.enum(['delivery', 'pickup']),
        paymentMethod: z.enum(['card', 'cod']),
        shippingAddress: shippingAddressSchema.optional().nullable(),
        customerName: z.string().trim().min(2, 'Unesite ime i prezime.').max(120),
        customerPhone: z
            .string()
            .trim()
            .min(6, 'Unesite ispravan broj telefona.')
            .max(30),
        couponCode: z.string().trim().max(50).optional().nullable(),
        notes: z.string().trim().max(500).optional().nullable(),
    })
    .superRefine((val, ctx) => {
        if (val.deliveryMethod === 'delivery' && !val.shippingAddress) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['shippingAddress'],
                message: 'Adresa dostave je obavezna za kurirsku isporuku.',
            });
        }
    });

function generateOrderNumber(): string {
    const year = new Date().getFullYear();
    const suffix = crypto.randomInt(1000, 999999).toString().padStart(6, '0');
    return `ORD-${year}-${suffix}`;
}

export async function POST(request: Request) {
    const { auth, errorResponse } = await requireApiUser();
    if (errorResponse) return errorResponse;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { data: null, error: 'Neispravan JSON format zahteva.' },
            { status: 400 }
        );
    }

    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                data: null,
                error: parsed.error.issues[0]?.message ?? 'Neispravni podaci za porudžbinu.',
            },
            { status: 400 }
        );
    }

    const input = parsed.data;

    let calculation;
    try {
        calculation = await calculateOrderTotals({
            items: input.items,
            deliveryMethod: input.deliveryMethod,
            couponCode: input.couponCode,
        });
    } catch (err) {
        const message =
            err instanceof Error
                ? err.message
                : 'Greška prilikom obračuna porudžbine.';
        return NextResponse.json({ data: null, error: message }, { status: 400 });
    }

    const customerEmail = auth.user.email;
    if (!customerEmail) {
        return NextResponse.json(
            { data: null, error: 'Korisnički nalog nema evidentiranu email adresu.' },
            { status: 400 }
        );
    }

    const admin = createAdminClient();
    const orderNumber = generateOrderNumber();

    const { data: createdOrder, error: orderError } = await admin
        .from('orders')
        .insert({
            order_number: orderNumber,
            user_id: auth.user.id,
            status: 'pending',
            payment_method: input.paymentMethod,
            payment_status: 'unpaid',
            delivery_method: input.deliveryMethod,
            shipping_address:
                input.deliveryMethod === 'delivery' && input.shippingAddress
                    ? (input.shippingAddress as unknown as Json)
                    : null,
            customer_name: input.customerName,
            customer_phone: input.customerPhone,
            customer_email: customerEmail,
            subtotal: calculation.subtotal,
            discount_total: calculation.discountTotal,
            shipping_total: calculation.shippingTotal,
            total: calculation.total,
            coupon_code: calculation.appliedCoupon?.code ?? null,
            notes: input.notes && input.notes.length > 0 ? input.notes : null,
        })
        .select('id, order_number')
        .single();

    if (orderError || !createdOrder) {
        return NextResponse.json(
            { data: null, error: 'Greška prilikom kreiranja porudžbine.' },
            { status: 500 }
        );
    }

    const orderItemsPayload = calculation.items.map((item) => ({
        order_id: createdOrder.id,
        product_id: item.product_id,
        product_name: item.product_name,
        unit_price: item.unit_price,
        quantity: item.quantity,
        line_total: item.line_total,
        added_via: item.added_via,
    }));

    const { error: itemsError } = await admin
        .from('order_items')
        .insert(orderItemsPayload);

    if (itemsError) {
        await admin.from('orders').delete().eq('id', createdOrder.id);
        return NextResponse.json(
            { data: null, error: 'Greška prilikom upisa stavki porudžbine.' },
            { status: 500 }
        );
    }

    if (calculation.appliedCoupon) {
        const { data: currentCoupon } = await admin
            .from('coupons')
            .select('used_count')
            .eq('id', calculation.appliedCoupon.couponId)
            .single();

        if (currentCoupon) {
            await admin
                .from('coupons')
                .update({ used_count: currentCoupon.used_count + 1 })
                .eq('id', calculation.appliedCoupon.couponId);
        }
    }

    const redirectUrl =
        input.paymentMethod === 'card'
            ? `/checkout/placanje/${createdOrder.id}`
            : `/checkout/uspeh?order=${encodeURIComponent(createdOrder.order_number)}`;

    return NextResponse.json(
        {
            data: {
                orderId: createdOrder.id,
                orderNumber: createdOrder.order_number,
                redirectUrl,
            },
            error: null,
        },
        { status: 201 }
    );
}