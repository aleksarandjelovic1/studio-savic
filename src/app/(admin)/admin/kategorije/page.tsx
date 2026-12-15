import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import {
    createCategoryAction,
    deleteCategoryAction,
    toggleCategoryActiveAction,
} from './actions';

export const metadata: Metadata = {
    title: 'Kategorije | Admin — Savić Studio',
};

export default async function AdminCategoriesPage() {
    const { profile } = await requireRole(['staff', 'admin']);
    const isAdmin = profile.role === 'admin';
    const admin = createAdminClient();

    const { data: categories } = await admin
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
                    Kategorije proizvoda
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Upravljanje kategorijama kataloga i redosledom prikaza.
                </p>
            </div>

            <form
                action={createCategoryAction}
                className="grid grid-cols-1 gap-4 rounded-[4px] border border-border/15 bg-surface p-5 md:grid-cols-4"
            >
                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Naziv *
                    </label>
                    <input
                        type="text"
                        name="name"
                        required
                        placeholder="npr. Nega kose"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Slug *
                    </label>
                    <input
                        type="text"
                        name="slug"
                        required
                        placeholder="npr. nega-kose"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Redosled
                    </label>
                    <input
                        type="number"
                        name="sort_order"
                        defaultValue={0}
                        min={0}
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>

                <div className="flex flex-col justify-between gap-2">
                    <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-foreground/85">
                        <input
                            type="checkbox"
                            name="is_active"
                            defaultChecked
                            className="accent-brand"
                        />
                        Aktivna kategorija
                    </label>
                    <button
                        type="submit"
                        className="rounded-[4px] bg-brand px-4 py-2 text-sm font-medium text-foreground transition hover:bg-brand-light"
                    >
                        + Dodaj kategoriju
                    </button>
                </div>

                <div className="md:col-span-4">
                    <label className="mb-1 block text-xs font-medium text-foreground/80">
                        Opis (opciono)
                    </label>
                    <input
                        type="text"
                        name="description"
                        placeholder="Kratak opis kategorije"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                </div>
            </form>

            <div className="overflow-x-auto rounded-[4px] border border-border/15 bg-surface">
                <table className="w-full border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-border/15 bg-surface-2/60 text-xs uppercase tracking-wider text-foreground/60">
                            <th className="px-4 py-3">Redosled</th>
                            <th className="px-4 py-3">Naziv</th>
                            <th className="px-4 py-3">Slug</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Akcije</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/10">
                        {(categories ?? []).map((cat) => (
                            <tr key={cat.id} className="hover:bg-surface-2/40">
                                <td className="px-4 py-3 text-foreground/75">{cat.sort_order}</td>
                                <td className="px-4 py-3">
                                    <div className="font-medium text-foreground">{cat.name}</div>
                                    {cat.description && (
                                        <div className="text-xs text-foreground/60">
                                            {cat.description}
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground/75">
                                    {cat.slug}
                                </td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`rounded-[4px] px-2.5 py-0.5 text-xs font-medium ${cat.is_active
                                                ? 'bg-success/20 text-foreground'
                                                : 'bg-surface-2 text-foreground/60'
                                            }`}
                                    >
                                        {cat.is_active ? 'Aktivna' : 'Neaktivna'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-2">
                                        <form
                                            action={toggleCategoryActiveAction.bind(
                                                null,
                                                cat.id,
                                                !cat.is_active
                                            )}
                                        >
                                            <button
                                                type="submit"
                                                className="rounded-[4px] border border-border/25 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-2"
                                            >
                                                {cat.is_active ? 'Deaktiviraj' : 'Aktiviraj'}
                                            </button>
                                        </form>

                                        {isAdmin && (
                                            <form action={deleteCategoryAction.bind(null, cat.id)}>
                                                <button
                                                    type="submit"
                                                    className="rounded-[4px] border border-danger/50 bg-danger/15 px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-danger"
                                                >
                                                    Obriši
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}