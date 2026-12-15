import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiUser } from '@/lib/auth/guards';
import {
    isMockPaymentEnabled,
    resolveMockPaymentOutcome,
} from '@/lib/payments/mockGateway';
import { createAdminClient } from '@/lib/supabase/admin';

const simulatePaymentSchema = z.object({
    orderId: z.string().uuid('Neispravan identifikator porudžbine.'),
    outcome: z.enum(['success', 'failed', 'cancelled']),
});

export async function POST(request: Request) {
    if (!isMockPaymentEnabled()) {
        return NextResponse.json(
            {
                data: null,
                error: 'Simulacija plaćanja nije omogućena u trenutnom okruženju.',
            },
            { status: 403 }
        );
    }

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

    const parsed = simulatePaymentSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                data: null,
                error: parsed.error.issues[0]?.message ?? 'Neispravni podaci.',
            },
            { status: 400 }
        );
    }

    const { orderId, outcome } = parsed.data;
    const admin = createAdminClient();

    const { data: order, error: orderFetchError } = await admin
        .from('orders')
        .select('id, order_number, user_id, payment_method, payment_status, status')
        .eq('id', orderId)
        .maybeSingle();

    if (orderFetchError || !order) {
        return NextResponse.json(
            { data: null, error: 'Porudžbina nije pronađena.' },
            { status: 404 }
        );
    }

    if (order.user_id !== auth.user.id) {
        return NextResponse.json(
            { data: null, error: 'Nemate pristup ovoj porudžbini.' },
            { status: 403 }
        );
    }

    if (order.payment_method !== 'card') {
        return NextResponse.json(
            {
                data: null,
                error: 'Ova porudžbina nije predviđena za kartično plaćanje.',
            },
            { status: 400 }
        );
    }

    if (order.payment_status === 'paid') {
        return NextResponse.json({
            data: {
                orderId: order.id,
                orderNumber: order.order_number,
                status: order.status,
                paymentStatus: order.payment_status,
                redirectUrl: `/checkout/uspeh?order=${encodeURIComponent(order.order_number)}`,
                message: 'Porudžbina je već plaćena.',
            },
            error: null,
        });
    }

    const transition = resolveMockPaymentOutcome({
        orderId: order.id,
        orderNumber: order.order_number,
        outcome,
    });

    const { error: updateError } = await admin
        .from('orders')
        .update({
            status: transition.orderStatus,
            payment_status: transition.paymentStatus,
        })
        .eq('id', order.id);

    if (updateError) {
        return NextResponse.json(
            { data: null, error: 'Greška pri ažuriranju statusa plaćanja.' },
            { status: 500 }
        );
    }

    return NextResponse.json({
        data: {
            orderId: order.id,
            orderNumber: order.order_number,
            status: transition.orderStatus,
            paymentStatus: transition.paymentStatus,
            redirectUrl: transition.redirectUrl,
            message: transition.message,
        },
        error: null,
    });
}