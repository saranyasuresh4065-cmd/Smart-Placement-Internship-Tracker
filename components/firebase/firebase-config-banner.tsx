'use client';

// components/firebase/firebase-config-banner.tsx
// Shows a dismissible warning in dev mode when Firebase env vars are not set.

import React, { useState } from 'react';
import { AlertTriangle, X, ExternalLink } from 'lucide-react';
import { useAuth } from '@/lib/firebase/auth-context';

export function FirebaseConfigBanner() {
  const { isFirebaseConfigured } = useAuth();
  const [dismissed, setDismissed] = useState(false);

  // Only show in development
  if (process.env.NODE_ENV !== 'development') return null;
  if (isFirebaseConfigured) return null;
  if (dismissed) return null;

  return (
    <div className="relative flex items-start gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
      <div className="flex-1 space-y-0.5">
        <p className="font-semibold">Demo Mode — Firebase not configured</p>
        <p className="text-amber-700 dark:text-amber-300">
          Copy{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono dark:bg-amber-900/40">
            .env.example
          </code>{' '}
          to{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono dark:bg-amber-900/40">
            .env.local
          </code>{' '}
          and fill in your Firebase project credentials to enable real authentication and data
          persistence.{' '}
          <a
            href="https://console.firebase.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline hover:text-amber-900"
          >
            Firebase Console <ExternalLink className="h-3 w-3" />
          </a>
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 rounded p-0.5 hover:bg-amber-200 dark:hover:bg-amber-800"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
