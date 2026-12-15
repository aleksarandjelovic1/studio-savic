import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { OrdersTable } from '@/components/admin/OrdersTable';

export const metadata: Metadata = {
    title: 'Porudžbine | Admin — Savić Studio',
};

export default async function AdminOrdersPage() {
    await requireRole(['staff', 'admin']);
    const admin = createAdminClient();

    const { data: orders } = await admin
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                    Upravljanje porudžbinama
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Pregled svih pristiglih porudžbina i promena statusa obrade.
                </p>
            </div>

            <OrdersTable orders={orders ?? []} />
        </div>
    );
}