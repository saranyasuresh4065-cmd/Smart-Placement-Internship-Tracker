// lib/firebase/admin.ts
// Firebase Admin SDK — SERVER ONLY. Never import this in client components.
// This file should only be used in Next.js Route Handlers (app/api/**) and Server Actions.

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';

function getAdminApp(): App | null {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    console.warn(
      '[PlacementPilot Admin] Firebase Admin credentials not configured. ' +
        'Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local.'
    );
    return null;
  }

  // Handle keys wrapped in quotes
  if ((privateKey.startsWith('"') && privateKey.endsWith('"')) || (privateKey.startsWith("'") && privateKey.endsWith("'"))) {
    privateKey = privateKey.slice(1, -1);
  }
  // Convert escaped literal '\n' characters to real newlines
  privateKey = privateKey.replace(/\\n/g, '\n');

  if (getApps().length > 0) {
    return getApps()[0];
  }

  try {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown initialization error';
    console.error('[PlacementPilot Admin] Initialization error:', errorMsg);
    return null;
  }
}

const adminApp = getAdminApp();

export const adminAuth = adminApp ? getAdminAuth(adminApp) : null;
export const adminDb = adminApp ? getAdminFirestore(adminApp) : null;
export { adminApp };

