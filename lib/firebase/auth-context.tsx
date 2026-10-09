'use client';

// lib/firebase/auth-context.tsx
// Provides Firebase auth state to the entire app.
// Wrap your root layout with <AuthProvider>.

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  AuthError,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { auth, db, isConfigured } from './client';
import { UserProfile, UserRole } from '@/lib/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthContextValue {
  /** Null when loading or unauthenticated */
  firebaseUser: User | null;
  /** Loaded from Firestore users collection */
  userProfile: UserProfile | null;
  loading: boolean;
  /** True when Firebase credentials are present in env */
  isFirebaseConfigured: boolean;
  // Auth actions
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ success: boolean; error?: string }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  logOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
  updateUserProfileInFirestore: (updates: Partial<UserProfile>) => Promise<void>;
}

// ─── Defaults (demo / unconfigured mode) ──────────────────────────────────────

const DEMO_PROFILE: UserProfile = {
  id: 'demo-user',
  email: 'rahul.sharma@campus.edu.in',
  full_name: 'Rahul Sharma',
  role: 'student',
  college: 'Vellore Institute of Technology',
  degree: 'B.Tech',
  branch: 'Computer Science and Engineering',
  grad_year: 2026,
  cgpa: 8.85,
  skills: ['Java', 'Python', 'React', 'SQL', 'DSA'],
  preferred_roles: ['Software Development Engineer', 'Backend Developer'],
  preferred_locations: ['Bengaluru', 'Hyderabad', 'Pune', 'Remote'],
  target_ctc_lpa: 18,
  bio: 'CS undergrad targeting product development roles.',
  onboarding_completed: true,
  plan: 'free',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue>({
  firebaseUser: null,
  userProfile: null,
  loading: true,
  isFirebaseConfigured: false,
  signUp: async () => ({ success: false, error: 'Firebase not configured' }),
  signIn: async () => ({ success: false, error: 'Firebase not configured' }),
  signInWithGoogle: async () => ({ success: false, error: 'Firebase not configured' }),
  logOut: async () => {},
  resetPassword: async () => ({ success: false, error: 'Firebase not configured' }),
  resendVerificationEmail: async () => ({ success: false, error: 'Firebase not configured' }),
  refreshProfile: async () => {},
  updateUserProfileInFirestore: async () => {},
});

// ─── Firestore helpers ────────────────────────────────────────────────────────

function buildDefaultProfile(uid: string, email: string, displayName: string): UserProfile {
  return {
    id: uid,
    email,
    full_name: displayName || email.split('@')[0],
    role: 'student' as UserRole,
    college: '',
    degree: '',
    branch: '',
    grad_year: new Date().getFullYear() + 1,
    cgpa: 0,
    skills: [],
    preferred_roles: [],
    preferred_locations: [],
    onboarding_completed: false,
    plan: 'free',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

async function createUserDocument(uid: string, email: string, displayName: string): Promise<UserProfile> {
  if (!db) throw new Error('Firestore not initialised');
  const profile = buildDefaultProfile(uid, email, displayName);
  await setDoc(doc(db, 'users', uid), {
    ...profile,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  return profile;
}

async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    ...data,
    id: uid,
    // Convert Firestore Timestamps to ISO strings for compatibility
    created_at:
      data.created_at?.toDate?.()?.toISOString?.() ?? data.created_at ?? new Date().toISOString(),
    updated_at:
      data.updated_at?.toDate?.()?.toISOString?.() ?? data.updated_at ?? new Date().toISOString(),
  } as UserProfile;
}

// ─── Friendly error messages ──────────────────────────────────────────────────

function friendlyAuthError(error: AuthError): string {
  switch (error.code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later or reset your password.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact support.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was cancelled.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by the browser. Please allow pop-ups for this site.';
    default:
      return error.message ?? 'Authentication failed. Please try again.';
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // When Firebase isn't configured, do not set demo user — user is unauthenticated
  useEffect(() => {
    if (!isConfigured || !auth) {
      setFirebaseUser(null);
      setUserProfile(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          let profile = await fetchUserProfile(user.uid);
          if (!profile) {
            // First-time sign-in via Google or similar — create document
            profile = await createUserDocument(
              user.uid,
              user.email ?? '',
              user.displayName ?? ''
            );
          }
          setUserProfile(profile);
        } catch (err) {
          console.error('[AuthContext] Failed to load user profile:', err);
          setUserProfile(buildDefaultProfile(user.uid, user.email ?? '', user.displayName ?? ''));
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // ── Sign Up ─────────────────────────────────────────────────────────────────
  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      if (!isConfigured || !auth) {
        return { success: false, error: 'Firebase is not configured. See .env.local setup.' };
      }
      try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        // Set display name on Firebase Auth profile
        await updateProfile(credential.user, { displayName });
        // Send email verification
        await sendEmailVerification(credential.user);
        // Create Firestore user document
        await createUserDocument(credential.user.uid, email, displayName);
        return { success: true };
      } catch (err) {
        return { success: false, error: friendlyAuthError(err as AuthError) };
      }
    },
    []
  );

  // ── Sign In ─────────────────────────────────────────────────────────────────
  const signIn = useCallback(async (email: string, password: string) => {
    if (!isConfigured || !auth) {
      return { success: false, error: 'Firebase is not configured. See .env.local setup.' };
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (err) {
      return { success: false, error: friendlyAuthError(err as AuthError) };
    }
  }, []);

  // ── Google Sign In ──────────────────────────────────────────────────────────
  const signInWithGoogle = useCallback(async () => {
    if (!isConfigured || !auth) {
      return { success: false, error: 'Firebase is not configured.' };
    }
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      return { success: true };
    } catch (err) {
      return { success: false, error: friendlyAuthError(err as AuthError) };
    }
  }, []);

  // ── Log Out ─────────────────────────────────────────────────────────────────
  const logOut = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setFirebaseUser(null);
    setUserProfile(null);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('placement_pilot_data_v1');
      } catch (e) {}
    }
    router.push('/login');
  }, [router]);

  // ── Password Reset ──────────────────────────────────────────────────────────
  const resetPassword = useCallback(async (email: string) => {
    if (!isConfigured || !auth) {
      return { success: false, error: 'Firebase is not configured.' };
    }
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (err) {
      return { success: false, error: friendlyAuthError(err as AuthError) };
    }
  }, []);

  // ── Resend Email Verification ───────────────────────────────────────────────
  const resendVerificationEmail = useCallback(async () => {
    if (!isConfigured || !auth?.currentUser) {
      return { success: false, error: 'Not signed in.' };
    }
    try {
      await sendEmailVerification(auth.currentUser);
      return { success: true };
    } catch (err) {
      return { success: false, error: friendlyAuthError(err as AuthError) };
    }
  }, []);

  // ── Refresh Profile ─────────────────────────────────────────────────────────
  const refreshProfile = useCallback(async () => {
    if (!firebaseUser || !db) return;
    const profile = await fetchUserProfile(firebaseUser.uid);
    if (profile) setUserProfile(profile);
  }, [firebaseUser]);

  // ── Update Profile in Firestore ─────────────────────────────────────────────
  const updateUserProfileInFirestore = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!firebaseUser || !db) return;
      await setDoc(
        doc(db, 'users', firebaseUser.uid),
        { ...updates, updated_at: serverTimestamp() },
        { merge: true }
      );
      setUserProfile((prev) =>
        prev ? { ...prev, ...updates, updated_at: new Date().toISOString() } : prev
      );
    },
    [firebaseUser]
  );

  const value: AuthContextValue = {
    firebaseUser,
    userProfile,
    loading,
    isFirebaseConfigured: isConfigured,
    signUp,
    signIn,
    signInWithGoogle,
    logOut,
    resetPassword,
    resendVerificationEmail,
    refreshProfile,
    updateUserProfileInFirestore,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
