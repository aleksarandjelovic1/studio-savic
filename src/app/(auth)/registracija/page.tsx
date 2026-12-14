import type { Metadata } from 'next';
import { RegisterForm } from './RegisterForm';

export const metadata: Metadata = {
    title: 'Registracija | Savić Studio',
    description: 'Kreirajte svoj Savić Studio korisnički nalog.',
};

interface RegisterPageProps {
    searchParams: Promise<{ next?: string }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
    const params = await searchParams;
    const nextPath =
        params.next && params.next.startsWith('/') && !params.next.startsWith('//')
            ? params.next
            : '/nalog';

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
            <RegisterForm nextPath={nextPath} />
        </main>
    );
}