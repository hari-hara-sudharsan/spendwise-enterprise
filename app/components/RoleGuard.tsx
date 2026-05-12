'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getCurrentUserProfile,
  type UserRole,
} from '../lib/profile-service';

export default function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkRole() {
      try {
        const profile = await getCurrentUserProfile();

        console.log('Loaded profile:', profile);

        if (
          profile &&
          allowedRoles.includes(profile.role)
        ) {
          setAuthorized(true);
        } else {
          router.replace('/dashboard/new');
        }
      } catch (error) {
        console.error('RoleGuard error:', error);
        router.replace('/dashboard/new');
      } finally {
        // Critical: always stop loading,
        // even if an error occurs.
        setLoading(false);
      }
    }

    checkRole();
  }, [allowedRoles, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">
            Checking permissions...
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
