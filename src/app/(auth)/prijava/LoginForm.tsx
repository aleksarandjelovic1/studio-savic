'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { GoogleAuthButton } from '../_components/GoogleAuthButton';

interface LoginFormProps {
    nextPath: string;
    initialError?: string;
}

export function LoginForm({ nextPath, initialError }: LoginFormProps) {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(initialError ?? null);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const supabase = createClient();
        const { error: signInError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        });

        if (signInError) {
            setError('Pogrešan email ili lozinka. Proverite podatke i pokušajte ponovo.');
            setLoading(false);
            return;
        }

        router.push(nextPath);
        router.refresh();
    }

    return (
        <div className="w-full max-w-md rounded-[4px] border border-border/20 bg-surface p-6 sm:p-8">
            <div className="mb-6 text-center">
                <Link
                    href="/"
                    className="font-display text-2xl font-medium tracking-tight text-foreground"
                >
                    Savić Studio
                </Link>
                <h1 className="mt-3 font-display text-2xl font-medium text-foreground">
                    Prijava na nalog
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Pristupite svojim porudžbinama, listi želja i recenzijama.
                </p>
            </div>

            {error && (
                <div
                    className="mb-4 rounded-[4px] border border-danger/50 bg-danger/15 px-4 py-3 text-sm text-foreground"
                    role="alert"
                >
                    {error}
                </div>
            )}

            <GoogleAuthButton nextPath={nextPath} />

            <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-border/20" />
                <span className="text-xs uppercase tracking-wider text-foreground/50">
                    ili putem email-a
                </span>
                <div className="h-px flex-1 bg-border/20" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="email"
                        className="mb-1.5 block text-sm font-medium text-foreground/90"
                    >
                        Email adresa
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ime@primer.com"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="mb-1.5 block text-sm font-medium text-foreground/90"
                    >
                        Lozinka
                    </label>
                    <input
                        id="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-brand focus:outline-none"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-[4px] bg-brand px-4 py-3 text-sm font-medium text-foreground transition hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? 'Prijavljivanje...' : 'Prijavi se'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-foreground/70">
                Nemate nalog?{' '}
                <Link
                    href={`/registracija${nextPath !== '/nalog' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
                    className="font-medium text-foreground underline underline-offset-4 hover:text-brand-light"
                >
                    Registrujte se
                </Link>
            </p>
        </div>
    );
}