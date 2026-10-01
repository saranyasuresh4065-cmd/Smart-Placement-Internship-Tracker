// app/api/admin/set-role/route.ts
// Server-side endpoint to set Firebase custom claims (role).
// Only callable by existing admins. Never trust a role from the browser directly.

import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';

export async function POST(req: NextRequest) {
  if (!adminAuth || !adminDb) {
    return NextResponse.json(
      { error: 'Firebase Admin not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.' },
      { status: 503 }
    );
  }

  // Verify the caller's ID token
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized — missing Bearer token.' }, { status: 401 });
  }

  const idToken = authHeader.split('Bearer ')[1];
  let callerClaims;
  try {
    callerClaims = await adminAuth.verifyIdToken(idToken);
  } catch {
    return NextResponse.json({ error: 'Unauthorized — invalid token.' }, { status: 401 });
  }

  // Only admins can assign roles
  if (callerClaims.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden — admin role required.' }, { status: 403 });
  }

  const body = await req.json();
  const { targetUserId, newRole } = body;

  if (!targetUserId || !['student', 'coordinator', 'admin'].includes(newRole)) {
    return NextResponse.json({ error: 'Invalid targetUserId or newRole.' }, { status: 400 });
  }

  // Set custom claim on Firebase Auth
  await adminAuth.setCustomUserClaims(targetUserId, { role: newRole });

  // Sync to Firestore users collection
  await adminDb.collection('users').doc(targetUserId).update({
    role: newRole,
    updated_at: new Date(),
  });

  // Write audit log
  await adminDb.collection('audit_logs').add({
    user_id: callerClaims.uid,
    user_name: callerClaims.name ?? callerClaims.email ?? 'Admin',
    action: 'ROLE_UPDATED',
    target_type: 'user',
    target_id: targetUserId,
    details: `Role changed to ${newRole} by admin ${callerClaims.email}`,
    created_at: new Date(),
  });

  return NextResponse.json({ success: true, message: `Role '${newRole}' assigned to user ${targetUserId}.` });
}
