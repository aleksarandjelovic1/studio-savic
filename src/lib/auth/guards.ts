import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

export type UserRole = Database['public']['Enums']['user_role'];
export type ProfileRow = Database['public']['Tables']['profiles']['Row'];

export interface AuthenticatedContext {
    user: User;
    profile: ProfileRow;
}

export async function getCurrentUserWithProfile(): Promise<AuthenticatedContext | null> {
    const supabase = await createClient();

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
        return null;
    }

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (profileError || !profile) {
        return null;
    }

    return { user, profile };
}

export async function requireUser(redirectTo?: string): Promise<AuthenticatedContext> {
    const auth = await getCurrentUserWithProfile();

    if (!auth) {
        const target = redirectTo
            ? `/prijava?next=${encodeURIComponent(redirectTo)}`
            : '/prijava';
        redirect(target);
    }

    return auth;
}

export async function requireRole(
    allowedRoles: readonly UserRole[],
    redirectTo?: string
): Promise<AuthenticatedContext> {
    const auth = await requireUser(redirectTo);

    if (!allowedRoles.includes(auth.profile.role)) {
        redirect('/');
    }

    return auth;
}

export async function requireApiUser(): Promise<
    | { auth: AuthenticatedContext; errorResponse: null }
    | { auth: null; errorResponse: NextResponse }
> {
    const auth = await getCurrentUserWithProfile();

    if (!auth) {
        return {
            auth: null,
            errorResponse: NextResponse.json(
                { data: null, error: 'Morate biti prijavljeni za ovu akciju.' },
                { status: 401 }
            ),
        };
    }

    return { auth, errorResponse: null };
}

export async function requireApiRole(
    allowedRoles: readonly UserRole[]
): Promise<
    | { auth: AuthenticatedContext; errorResponse: null }
    | { auth: null; errorResponse: NextResponse }
> {
    const result = await requireApiUser();

    if (result.errorResponse) {
        return result;
    }

    if (!allowedRoles.includes(result.auth.profile.role)) {
        return {
            auth: null,
            errorResponse: NextResponse.json(
                { data: null, error: 'Nemate dozvolu za pristup ovom resursu.' },
                { status: 403 }
            ),
        };
    }

    return { auth: result.auth, errorResponse: null };
}