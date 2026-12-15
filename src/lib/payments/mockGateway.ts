import type { Database } from '@/types/database';

export type OrderStatus = Database['public']['Enums']['order_status'];
export type PaymentStatus = Database['public']['Enums']['payment_status'];

export type MockPaymentOutcome = 'success' | 'failed' | 'cancelled';

export interface MockPaymentTransition {
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    redirectUrl: string | null;
    message: string;
}

export function isMockPaymentEnabled(): boolean {
    const mode = (process.env.PAYMENT_MODE ?? 'mock').trim().toLowerCase();
    return mode === 'mock';
}

export function resolveMockPaymentOutcome(params: {
    orderId: string;
    orderNumber: string;
    outcome: MockPaymentOutcome;
}): MockPaymentTransition {
    const { orderNumber, outcome } = params;
    const encodedOrder = encodeURIComponent(orderNumber);

    switch (outcome) {
        case 'success':
            return {
                orderStatus: 'paid',
                paymentStatus: 'paid',
                redirectUrl: `/checkout/uspeh?order=${encodedOrder}`,
                message: 'Plaćanje karticom je uspešno evidentirano.',
            };

        case 'failed':
            return {
                orderStatus: 'pending',
                paymentStatus: 'failed',
                redirectUrl: null,
                message:
                    'Kartica je odbijena u testnom režimu. Proverite podatke i pokušajte ponovo.',
            };

        case 'cancelled':
            return {
                orderStatus: 'cancelled',
                paymentStatus: 'unpaid',
                redirectUrl: `/checkout/otkazano?order=${encodedOrder}`,
                message: 'Plaćanje je otkazano od strane korisnika.',
            };
    }
}