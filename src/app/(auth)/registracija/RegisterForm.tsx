'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { GoogleAuthButton } from '../_components/GoogleAuthButton';

interface RegisterFormProps {
    nextPath: string;
}

export function RegisterForm({ nextPath }: RegisterFormProps) {
    const router = useRouter();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [infoMessage, setInfoMessage] = useState<string | null>(null);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setInfoMessage(null);

        if (password.length < 6) {
            setError('Lozinka mora imati najmanje 6 karaktera.');
            setLoading(false);
            return;
        }

        const supabase = createClient();
        const { data, error: signUpError } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
                data: {
                    full_name: fullName.trim(),
                },
                emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
            },
        });

        if (signUpError) {
            setError(
                signUpError.message.includes('already registered')
                    ? 'Nalog sa ovom email adresom već postoji.'
                    : 'Registracija nije uspela. Proverite unete podatke i pokušajte ponovo.'
            );
            setLoading(false);
            return;
        }

        // Ako je email potvrda isključena u Supabase-u, sesija je odmah aktivna
        if (data.session) {
            router.push(nextPath);
            router.refresh();
            return;
        }

        // Ako je email potvrda uključena, obaveštavamo korisnika
        setInfoMessage(
            'Nalog je uspešno kreiran! Proverite svoj email i kliknite na link za potvrdu prijave.'
        );
        setLoading(false);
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
                    Kreiranje naloga
                </h1>
                <p className="mt-1 text-sm text-foreground/70">
                    Registrujte se za bržu kupovinu preparata i praćenje porudžbina.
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

            {infoMessage && (
                <div
                    className="mb-4 rounded-[4px] border border-success/50 bg-success/20 px-4 py-3 text-sm text-foreground"
                    role="status"
                >
                    {infoMessage}
                </div>
            )}

            <GoogleAuthButton
                nextPath={nextPath}
                label="Registruj se putem Google naloga"
            />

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
                        htmlFor="fullName"
                        className="mb-1.5 block text-sm font-medium text-foreground/90"
                    >
                        Ime i prezime
                    </label>
                    <input
                        id="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Marko Petrović"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-brand focus:outline-none"
                    />
                </div>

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
                        Lozinka (minimum 6 karaktera)
                    </label>
                    <input
                        id="password"
                        type="password"
                        required
                        minLength={6}
                        autoComplete="new-password"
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
                    {loading ? 'Kreiranje naloga...' : 'Kreiraj nalog'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-foreground/70">
                Već imate nalog?{' '}
                <Link
                    href={`/prijava${nextPath !== '/nalog' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
                    className="font-medium text-foreground underline underline-offset-4 hover:text-brand-light"
                >
                    Prijavite se
                </Link>
            </p>
        </div>
    );
}