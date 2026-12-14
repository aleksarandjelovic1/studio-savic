'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface GoogleAuthButtonProps {
    nextPath?: string;
    label?: string;
}

export function GoogleAuthButton({
    nextPath = '/nalog',
    label = 'Nastavi putem Google naloga',
}: GoogleAuthButtonProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleGoogleLogin() {
        setLoading(true);
        setError(null);

        const supabase = createClient();
        const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

        const { error: oauthError } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo,
            },
        });

        if (oauthError) {
            setError('Greška pri povezivanju sa Google nalogom. Pokušajte ponovo.');
            setLoading(false);
        }
    }

    return (
        <div className="space-y-2">
            <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-[4px] border border-border/30 bg-surface-2 px-4 py-3 text-sm font-medium text-foreground transition hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.38-1.66 4.05-5.27 4.05-3.17 0-5.76-2.63-5.76-5.88s2.59-5.88 5.76-5.88c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 3.85 14.69 3 12.17 3 7.08 3 3 7.13 3 12.25s4.08 9.25 9.17 9.25c5.29 0 8.81-3.72 8.81-8.96 0-.6-.07-1.06-.15-1.44Z"
                    />
                </svg>
                <span>{loading ? 'Povezivanje...' : label}</span>
            </button>

            {error && (
                <p className="text-xs text-danger" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}