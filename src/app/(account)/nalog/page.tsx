import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guards';
import { ProfileForm } from './ProfileForm';

export const metadata: Metadata = {
    title: 'Moj profil | Savić Studio',
};

export default async function AccountProfilePage() {
    const { user, profile } = await requireUser();

    return (
        <ProfileForm
            userId={user.id}
            email={user.email ?? ''}
            initialFullName={profile.full_name ?? ''}
            initialPhone={profile.phone ?? ''}
            role={profile.role}
        />
    );
}