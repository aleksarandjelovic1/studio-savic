'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Database } from '@/types/database';

type UserRole = Database['public']['Enums']['user_role'];

interface AdminSidebarProps {
    role: UserRole;
    userName: string;
}

interface NavItem {
    href: string;
    label: string;
    adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { href: '/admin', label: 'Analitika (Dashboard)' },
    { href: '/admin/porudzbine', label: 'Porudžbine' },
    { href: '/admin/proizvodi', label: 'Proizvodi' },
    { href: '/admin/kategorije', label: 'Kategorije' },
    { href: '/admin/recenzije', label: 'Recenzije' },
    { href: '/admin/kuponi', label: 'Kuponi', adminOnly: true },
    { href: '/admin/korisnici', label: 'Korisnici', adminOnly: true },
    { href: '/admin/newsletter', label: 'Newsletter', adminOnly: true },
];

export function AdminSidebar({ role, userName }: AdminSidebarProps) {
    const pathname = usePathname();
    const visibleItems = NAV_ITEMS.filter(
        (item) => !item.adminOnly || role === 'admin'
    );

    return (
        <aside className="flex w-full flex-col justify-between border-b border-border/15 bg-surface p-4 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
            <div>
                <div className="mb-6 flex items-center justify-between border-b border-border/15 pb-4">
                    <div>
                        <Link
                            href="/admin"
                            className="font-display text-xl font-medium tracking-tight text-foreground"
                        >
                            Savić Studio
                        </Link>
                        <p className="mt-0.5 text-xs uppercase tracking-wider text-foreground/50">
                            {role === 'admin' ? 'Administrator' : 'Osoblje (Staff)'}
                        </p>
                    </div>
                    <Link
                        href="/"
                        className="rounded-[4px] border border-border/20 px-2.5 py-1 text-xs text-foreground/80 transition hover:bg-surface-2 hover:text-foreground"
                    >
                        Sajt →
                    </Link>
                </div>

                <nav className="flex flex-wrap gap-1.5 lg:flex-col">
                    {visibleItems.map((item) => {
                        const isActive =
                            item.href === '/admin'
                                ? pathname === '/admin'
                                : pathname === item.href || pathname.startsWith(`${item.href}/`);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`rounded-[4px] px-3 py-2 text-sm font-medium transition ${isActive
                                        ? 'bg-brand text-foreground'
                                        : 'text-foreground/80 hover:bg-surface-2 hover:text-foreground'
                                    }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-6 hidden border-t border-border/15 pt-4 text-xs text-foreground/60 lg:block">
                <p className="truncate font-medium text-foreground/80">{userName}</p>
                <Link
                    href="/nalog"
                    className="mt-1 inline-block text-foreground/60 underline underline-offset-4 hover:text-foreground"
                >
                    Moj korisnički nalog
                </Link>
            </div>
        </aside>
    );
}