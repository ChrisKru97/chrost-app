'use client';

import { ReactNode, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface AuthenticatedContentProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export default function AuthenticatedContent({
  children,
  fallback = <div className="text-center py-8 text-gray-500">Please sign in to view this content.</div>
}: AuthenticatedContentProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      // Redirect to auth page if user is not authenticated
      router.push('/auth');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    // Show fallback while redirecting
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
