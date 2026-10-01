// lib/firebase/admin.ts
// Firebase Admin SDK — SERVER ONLY. Never import this in client components.
// This file should only be used in Next.js Route Handlers (app/api/**) and Server Actions.

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';

function getAdminApp(): App | null {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.warn(
      '[PlacementPilot Admin] Firebase Admin credentials not configured. ' +
        'Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local.'
    );
    return null;
  }

  if (getApps().length > 0) {
    return getApps()[0];
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    projectId,
  });
}

const adminApp = getAdminApp();

export const adminAuth = adminApp ? getAdminAuth(adminApp) : null;
export const adminDb = adminApp ? getAdminFirestore(adminApp) : null;
export { adminApp };
