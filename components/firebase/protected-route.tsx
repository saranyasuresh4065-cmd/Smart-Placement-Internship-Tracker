'use client';

// components/firebase/protected-route.tsx
// Wraps authenticated app pages. Redirects unauthenticated users to /login.
// In demo mode (Firebase not configured), renders children immediately.

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth-context';
import { UserRole } from '@/lib/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** If set, only users with this role (or admin) can view the page */
  requiredRole?: UserRole;
  /** Override redirect destination (default: /login) */
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  requiredRole,
  redirectTo = '/login',
}: ProtectedRouteProps) {
  const { firebaseUser, userProfile, loading, isFirebaseConfigured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Demo mode — no protection needed
    if (!isFirebaseConfigured) return;
    if (loading) return;

    if (!firebaseUser) {
      router.replace(redirectTo);
      return;
    }

    if (requiredRole && userProfile?.role !== requiredRole && userProfile?.role !== 'admin') {
      // Insufficient role — redirect to dashboard
      router.replace('/dashboard');
    }
  }, [firebaseUser, userProfile, loading, isFirebaseConfigured, requiredRole, redirectTo, router]);

  // While checking auth state, show a minimal skeleton
  if (isFirebaseConfigured && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 animate-pulse" />
          <p className="text-xs text-slate-500 dark:text-slate-400 animate-pulse">Loading PlacementPilot…</p>
        </div>
      </div>
    );
  }

  // In Firebase mode, don't render children until user is confirmed
  if (isFirebaseConfigured && !firebaseUser) {
    return null;
  }

  // Role check
  if (
    isFirebaseConfigured &&
    requiredRole &&
    userProfile?.role !== requiredRole &&
    userProfile?.role !== 'admin'
  ) {
    return null;
  }

  return <>{children}</>;
}
