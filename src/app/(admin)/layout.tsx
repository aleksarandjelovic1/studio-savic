import type { ReactNode } from 'react';
import { requireRole } from '@/lib/auth/guards';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
    children,
}: {
    children: ReactNode;
}) {
    const { user, profile } = await requireRole(['staff', 'admin']);

    return (
        <div className="min-h-screen bg-background text-foreground lg:flex">
            <AdminSidebar
                role={profile.role}
                userName={profile.full_name?.trim() || user.email || 'Zaposleni'}
            />
            <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-[1176px]">{children}</div>
            </main>
        </div>
    );
}