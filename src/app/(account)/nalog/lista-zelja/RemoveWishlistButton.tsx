'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function RemoveWishlistButton({ productId }: { productId: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleRemove() {
        setLoading(true);
        await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId }),
        });
        setLoading(false);
        router.refresh();
    }

    return (
        <button
            type="button"
            onClick={handleRemove}
            disabled={loading}
            className="rounded-[4px] border border-border/25 bg-surface px-3 py-1.5 text-xs font-medium text-foreground/80 transition hover:border-danger hover:bg-danger/20 hover:text-foreground disabled:opacity-50"
        >
            {loading ? 'Uklanjanje...' : 'Ukloni'}
        </button>
    );
}