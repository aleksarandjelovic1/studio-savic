import type { ReactNode } from 'react';
import Link from 'next/link';
import { requireUser } from '@/lib/auth/guards';

export default async function AccountLayout({
    children,
}: {
    children: ReactNode;
}) {
    const { user, profile } = await requireUser();
    const isStaffOrAdmin =
        profile.role === 'staff' || profile.role === 'admin';

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="border-b border-border/15 bg-surface">
                <div className="mx-auto flex max-w-[1176px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-6">
                        <Link
                            href="/"
                            className="font-display text-xl font-medium tracking-tight text-foreground"
                        >
                            Savić Studio
                        </Link>
                        <nav className="flex items-center gap-4 text-sm text-foreground/80">
                            <Link href="/" className="transition hover:text-foreground">
                                Početna
                            </Link>
                            <Link
                                href="/proizvodi"
                                className="transition hover:text-foreground"
                            >
                                Prodavnica
                            </Link>
                            {isStaffOrAdmin && (
                                <Link
                                    href="/admin"
                                    className="rounded-[4px] bg-brand/20 px-2.5 py-1 font-medium text-foreground transition hover:bg-brand"
                                >
                                    Admin panel
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="text-xs text-foreground/60">
                        {profile.full_name?.trim() || user.email}
                    </div>
                </div>
            </header>

            <div className="mx-auto grid max-w-[1176px] grid-cols-1 gap-8 px-4 py-8 sm:px-6 md:grid-cols-[240px_1fr]">
                <aside className="h-fit rounded-[4px] border border-border/15 bg-surface p-4">
                    <p className="mb-3 px-2 text-xs font-medium uppercase tracking-wider text-foreground/50">
                        Korisnički nalog
                    </p>
                    <nav className="flex flex-col gap-1 text-sm">
                        <Link
                            href="/nalog"
                            className="rounded-[4px] px-3 py-2 text-foreground/90 transition hover:bg-surface-2 hover:text-foreground"
                        >
                            Moj profil
                        </Link>
                        <Link
                            href="/nalog/porudzbine"
                            className="rounded-[4px] px-3 py-2 text-foreground/90 transition hover:bg-surface-2 hover:text-foreground"
                        >
                            Moje porudžbine
                        </Link>
                        <Link
                            href="/nalog/lista-zelja"
                            className="rounded-[4px] px-3 py-2 text-foreground/90 transition hover:bg-surface-2 hover:text-foreground"
                        >
                            Lista želja
                        </Link>
                    </nav>
                </aside>

                <main className="min-w-0">{children}</main>
            </div>
        </div>
    );
}