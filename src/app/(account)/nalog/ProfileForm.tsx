'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface ProfileFormProps {
    userId: string;
    email: string;
    initialFullName: string;
    initialPhone: string;
    role: string;
}

export function ProfileForm({
    userId,
    email,
    initialFullName,
    initialPhone,
    role,
}: ProfileFormProps) {
    const router = useRouter();
    const [fullName, setFullName] = useState(initialFullName);
    const [phone, setPhone] = useState(initialPhone);
    const [saving, setSaving] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const [message, setMessage] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    async function handleSave(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        const supabase = createClient();
        const { error } = await supabase
            .from('profiles')
            .update({
                full_name: fullName.trim() || null,
                phone: phone.trim() || null,
            })
            .eq('id', userId);

        setSaving(false);

        if (error) {
            setMessage({
                type: 'error',
                text: 'Greška prilikom čuvanja izmena profila.',
            });
            return;
        }

        setMessage({
            type: 'success',
            text: 'Podaci profila su uspešno sačuvani.',
        });
        router.refresh();
    }

    async function handleSignOut() {
        setSigningOut(true);
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push('/');
        router.refresh();
    }

    return (
        <div className="rounded-[4px] border border-border/15 bg-surface p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border/15 pb-4">
                <div>
                    <h1 className="font-display text-2xl font-medium text-foreground">
                        Moj profil
                    </h1>
                    <p className="mt-1 text-sm text-foreground/70">
                        Upravljajte ličnim podacima za bržu kupovinu u webshop-u.
                    </p>
                </div>
                <span className="rounded-[4px] border border-border/20 bg-surface-2 px-3 py-1 text-xs uppercase tracking-wider text-foreground/80">
                    Uloga: {role}
                </span>
            </div>

            {message && (
                <div
                    className={`mb-5 rounded-[4px] border px-4 py-3 text-sm ${message.type === 'success'
                            ? 'border-success/50 bg-success/15 text-foreground'
                            : 'border-danger/50 bg-danger/15 text-foreground'
                        }`}
                >
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
                <div>
                    <label
                        htmlFor="profile-email"
                        className="mb-1.5 block text-sm font-medium text-foreground/80"
                    >
                        Email adresa
                    </label>
                    <input
                        id="profile-email"
                        type="email"
                        value={email}
                        disabled
                        className="w-full cursor-not-allowed rounded-[4px] border border-border/15 bg-background/60 px-3.5 py-2.5 text-sm text-foreground/60"
                    />
                </div>

                <div>
                    <label
                        htmlFor="profile-name"
                        className="mb-1.5 block text-sm font-medium text-foreground/90"
                    >
                        Ime i prezime
                    </label>
                    <input
                        id="profile-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Unesite ime i prezime"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-brand focus:outline-none"
                    />
                </div>

                <div>
                    <label
                        htmlFor="profile-phone"
                        className="mb-1.5 block text-sm font-medium text-foreground/90"
                    >
                        Broj telefona
                    </label>
                    <input
                        id="profile-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="npr. +381 64 123 4567"
                        className="w-full rounded-[4px] border border-border/25 bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-brand focus:outline-none"
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-[4px] bg-brand px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-brand-light disabled:opacity-60"
                    >
                        {saving ? 'Čuvanje...' : 'Sačuvaj izmene'}
                    </button>

                    <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="rounded-[4px] border border-border/25 bg-surface-2 px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-danger hover:bg-danger/20 disabled:opacity-60"
                    >
                        {signingOut ? 'Odjavljivanje...' : 'Odjavi se'}
                    </button>
                </div>
            </form>
        </div>
    );
}