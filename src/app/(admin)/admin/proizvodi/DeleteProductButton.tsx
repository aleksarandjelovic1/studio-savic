'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface DeleteProductButtonProps {
    productId: string;
    productName: string;
}

export function DeleteProductButton({
    productId,
    productName,
}: DeleteProductButtonProps) {
    const router = useRouter();
    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {
        const confirmed = window.confirm(
            `Da li ste sigurni da želite trajno da obrišete proizvod "${productName}" iz baze podataka?`
        );
        if (!confirmed) return;

        setDeleting(true);
        const res = await fetch(`/api/admin/products/${productId}`, {
            method: 'DELETE',
        });

        setDeleting(false);

        if (!res.ok) {
            const json = (await res.json()) as { error?: string };
            window.alert(json.error ?? 'Greška prilikom brisanja proizvoda.');
            return;
        }

        router.refresh();
    }

    return (
        <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-[4px] border border-danger/50 bg-danger/15 px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-danger disabled:opacity-50"
        >
            {deleting ? 'Brisanje...' : 'Obriši'}
        </button>
    );
}