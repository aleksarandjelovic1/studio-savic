import type { Metadata } from 'next';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
    title: 'Prijava | Savić Studio',
    description: 'Prijavite se na svoj Savić Studio korisnički nalog.',
};

interface LoginPageProps {
    searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
    const params = await searchParams;
    const nextPath =
        params.next && params.next.startsWith('/') && !params.next.startsWith('//')
            ? params.next
            : '/nalog';

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
            <LoginForm nextPath={nextPath} initialError={params.error} />
        </main>
    );
}