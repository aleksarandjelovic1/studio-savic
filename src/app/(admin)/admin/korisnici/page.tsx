import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { updateUserRoleAction } from './actions';

export const metadata: Metadata = {
    title: 'Korisnici | Admin — Savić Studio',
};

function formatDate(dateString: string): string {
    return new Intl.DateTimeFormat('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date(dateString));
}

export default async function AdminUsersPage() {
    const { user: currentUser } = await requireRole(['admin']);
    const admin = createAdminClient();

    const [{ data: profiles }, { data: authUsersData }] = await Promise.all([
        admin
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false }),
        admin.auth.admin.listUsers({ perPage: 200 }),
    ]);

    const emailMap = new Map(
        (authUsersData?.users ?? []).map((u) => [u.id, u.email ?? '—'])
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                    Korisnici i uloge (RBAC)
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Pregled registrovanih naloga i dodela uloga (customer, staff, admin).
                </p>
            </div>

            <div className="overflow-x-auto rounded-[4px] border border-border/15 bg-surface">
                <table className="w-full border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-border/15 bg-surface-2/60 text-xs uppercase tracking-wider text-foreground/60">
                            <th className="px-4 py-3">Korisnik</th>
                            <th className="px-4 py-3">Email</th>
                            <th className="px-4 py-3">Telefon</th>
                            <th className="px-4 py-3">Registrovan</th>
                            <th className="px-4 py-3 text-right">Uloga</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/10">
                        {(profiles ?? []).map((profile) => {
                            const isSelf = profile.id === currentUser.id;
                            return (
                                <tr key={profile.id} className="hover:bg-surface-2/40">
                                    <td className="px-4 py-3 font-medium text-foreground">
                                        {profile.full_name?.trim() || 'Bez imena'}
                                        {isSelf && (
                                            <span className="ml-2 rounded-[4px] bg-surface-2 px-2 py-0.5 text-xs text-foreground/70">
                                                Vi
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-foreground/80">
                                        {emailMap.get(profile.id) ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-foreground/75">
                                        {profile.phone || '—'}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-foreground/70">
                                        {formatDate(profile.created_at)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <form
                                            action={updateUserRoleAction}
                                            className="flex items-center justify-end gap-2"
                                        >
                                            <input type="hidden" name="userId" value={profile.id} />
                                            <select
                                                name="role"
                                                defaultValue={profile.role}
                                                disabled={isSelf}
                                                className="rounded-[4px] border border-border/25 bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-brand focus:outline-none disabled:opacity-60"
                                            >
                                                <option value="customer">customer</option>
                                                <option value="staff">staff</option>
                                                <option value="admin">admin</option>
                                            </select>
                                            {!isSelf && (
                                                <button
                                                    type="submit"
                                                    className="rounded-[4px] bg-brand px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-brand-light"
                                                >
                                                    Sačuvaj
                                                </button>
                                            )}
                                        </form>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}