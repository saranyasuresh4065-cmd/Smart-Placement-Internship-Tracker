'use client';

// components/firebase/protected-route.tsx
// Wraps authenticated app pages. Redirects unauthenticated users to /login.
// Requires valid Firebase authentication before rendering protected content.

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
  const { firebaseUser, userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait for Firebase to finish checking auth state (including on refresh)
    if (loading) return;

    // If no authenticated Firebase user, redirect immediately to login
    if (!firebaseUser) {
      router.replace(redirectTo);
      return;
    }

    if (requiredRole && userProfile?.role !== requiredRole && userProfile?.role !== 'admin') {
      // Insufficient role — redirect to dashboard
      router.replace('/dashboard');
    }
  }, [firebaseUser, userProfile, loading, requiredRole, redirectTo, router]);

  // While verifying auth state (initial load or page refresh), show loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 animate-pulse shadow-md shadow-indigo-500/20" />
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 animate-pulse">
            Verifying authentication…
          </p>
        </div>
      </div>
    );
  }

  // Never render children unless authenticated via Firebase
  if (!firebaseUser) {
    return null;
  }

  // Role check
  if (
    requiredRole &&
    userProfile?.role !== requiredRole &&
    userProfile?.role !== 'admin'
  ) {
    return null;
  }

  return <>{children}</>;
}
