import { NextResponse } from 'next/server';
import { z } from 'zod';
import { validateCouponForSubtotal } from '@/lib/pricing/calculator';

const validateCouponSchema = z.object({
    code: z.string().trim().min(1, 'Unesite promo kod.').max(50),
    subtotal: z
        .number({ invalid_type_error: 'Osnovica porudžbine mora biti broj.' })
        .min(0, 'Osnovica ne može biti negativna.'),
});

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { data: null, error: 'Neispravan JSON format zahteva.' },
            { status: 400 }
        );
    }

    const parsed = validateCouponSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                data: null,
                error: parsed.error.issues[0]?.message ?? 'Neispravni podaci.',
            },
            { status: 400 }
        );
    }

    const result = await validateCouponForSubtotal(
        parsed.data.code,
        parsed.data.subtotal
    );

    if (!result.valid) {
        return NextResponse.json(
            { data: null, error: result.error },
            { status: 400 }
        );
    }

    return NextResponse.json({
        data: {
            valid: true,
            code: result.code,
            discountType: result.discountType,
            discountValue: result.discountValue,
            discountAmount: result.discountAmount,
        },
        error: null,
    });
}