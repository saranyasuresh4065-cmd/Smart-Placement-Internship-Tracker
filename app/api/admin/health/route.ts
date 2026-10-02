// app/api/admin/health/route.ts
// Secure verification endpoint to confirm Firebase Client and Admin SDK status.
// CRITICAL: NEVER returns or logs private keys or secrets.

import { NextResponse } from 'next/server';
import { adminApp, adminAuth, adminDb } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
  const hasClientApiKey = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_API_KEY.length > 5);
  const hasClientAppId = Boolean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID && process.env.NEXT_PUBLIC_FIREBASE_APP_ID.length > 5);
  const hasClientEmail = Boolean(process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_CLIENT_EMAIL.includes('@'));
  
  const rawKey = process.env.FIREBASE_PRIVATE_KEY || '';
  const hasPrivateKey = rawKey.length > 20;
  const privateKeyHasPemHeader = rawKey.includes('BEGIN PRIVATE KEY');
  const privateKeyHasPemFooter = rawKey.includes('END PRIVATE KEY');
  const isKeyFormatValid = hasPrivateKey && privateKeyHasPemHeader && privateKeyHasPemFooter;

  const isAdminInitialized = Boolean(adminApp && adminAuth && adminDb);

  return NextResponse.json({
    status: isAdminInitialized ? 'ready' : 'incomplete_configuration',
    timestamp: new Date().toISOString(),
    projectId: projectId || '(not set)',
    clientSdk: {
      hasApiKey: hasClientApiKey,
      hasAppId: hasClientAppId,
      status: hasClientApiKey && hasClientAppId ? 'configured' : 'missing_or_incomplete'
    },
    adminSdk: {
      initialized: isAdminInitialized,
      hasClientEmail,
      hasPrivateKey,
      isKeyPemFormatValid: isKeyFormatValid,
      status: isAdminInitialized ? 'connected' : 'not_initialized'
    },
    instructions: isAdminInitialized 
      ? 'Firebase Admin SDK and Client SDK are successfully configured!'
      : 'One or more required Firebase environment variables are missing or incorrectly formatted in .env.local.'
  });
}
