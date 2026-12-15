import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

const uuidSchema = z.string().uuid('Neispravan identifikator porudžbine.');

const updateOrderStatusSchema = z.object({
    status: z.enum(['pending', 'paid', 'processing', 'completed', 'cancelled']),
});

interface RouteContext {
    params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
    const { errorResponse } = await requireApiRole(['staff', 'admin']);
    if (errorResponse) return errorResponse;

    const { id } = await context.params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) {
        return NextResponse.json(
            { data: null, error: 'Neispravan identifikator porudžbine.' },
            { status: 400 }
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { data: null, error: 'Neispravan JSON format zahteva.' },
            { status: 400 }
        );
    }

    const parsed = updateOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                data: null,
                error: parsed.error.issues[0]?.message ?? 'Neispravan status porudžbine.',
            },
            { status: 400 }
        );
    }

    const admin = createAdminClient();
    const { data: existing, error: fetchError } = await admin
        .from('orders')
        .select('id, status, payment_status')
        .eq('id', parsedId.data)
        .maybeSingle();

    if (fetchError || !existing) {
        return NextResponse.json(
            { data: null, error: 'Porudžbina nije pronađena.' },
            { status: 404 }
        );
    }

    const nextStatus = parsed.data.status;
    const nextPaymentStatus =
        (nextStatus === 'paid' || nextStatus === 'completed') &&
            existing.payment_status !== 'paid'
            ? 'paid'
            : existing.payment_status;

    const { data: updated, error: updateError } = await admin
        .from('orders')
        .update({
            status: nextStatus,
            payment_status: nextPaymentStatus,
        })
        .eq('id', parsedId.data)
        .select('*')
        .single();

    if (updateError) {
        return NextResponse.json(
            { data: null, error: 'Greška pri ažuriranju statusa porudžbine.' },
            { status: 500 }
        );
    }

    return NextResponse.json({ data: updated, error: null });
}