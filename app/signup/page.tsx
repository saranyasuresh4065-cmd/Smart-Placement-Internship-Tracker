'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Compass,
  ArrowRight,
  Lock,
  Mail,
  User,
  AlertCircle,
  Chrome,
  CheckCircle2,
  MailCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { usePlacementStore } from '@/lib/store';
import { useAuth } from '@/lib/firebase/auth-context';
import { useToast } from '@/components/ui/toast';

export default function SignupPage() {
  const router = useRouter();
  const { updateUserProfile } = usePlacementStore();
  const { signUp, signInWithGoogle, isFirebaseConfigured } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);

    if (!isFirebaseConfigured) {
      // Demo mode fallback
      setTimeout(() => {
        updateUserProfile({
          full_name: name || 'New Student',
          email: email || 'student@campus.edu.in',
          onboarding_completed: false,
        });
        setLoading(false);
        toast({
          title: 'Account created! (Demo Mode)',
          description: 'Welcome to PlacementPilot. Firebase not configured — running with demo data.',
          type: 'success',
        });
        router.push('/onboarding');
      }, 600);
      return;
    }

    const result = await signUp(email, password, name);
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? 'Registration failed. Please try again.');
      return;
    }

    // Show email verification notice
    setVerificationSent(true);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);

    if (!isFirebaseConfigured) {
      setTimeout(() => {
        updateUserProfile({
          full_name: 'Rahul Sharma',
          email: 'rahul.google@campus.edu.in',
          avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          role: 'student',
          onboarding_completed: false,
        });
        setGoogleLoading(false);
        toast({
          title: 'Account created with Google! (Demo Mode)',
          description: 'Firebase not configured — running with demo Google student profile.',
          type: 'success',
        });
        router.push('/onboarding');
      }, 600);
      return;
    }

    const result = await signInWithGoogle();
    setGoogleLoading(false);

    if (!result.success) {
      setError(result.error ?? 'Google sign-in failed.');
      return;
    }

    toast({ title: 'Signed in with Google!', type: 'success' });
    router.push('/onboarding');
  };

  // ── Email Verification Sent State ─────────────────────────────────────────
  if (verificationSent) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 p-4 sm:p-6">
        <Card className="w-full max-w-md shadow-xl border-slate-200/80 dark:border-slate-800">
          <CardContent className="py-10 flex flex-col items-center space-y-5 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
              <MailCheck className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Verify your email</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                We sent a verification link to{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">{email}</span>.
                Click the link to activate your account.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 p-3 text-xs text-indigo-700 dark:text-indigo-300 w-full">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>After verifying, sign in to complete your profile setup.</span>
            </div>
            <Button onClick={() => router.push('/login')} className="w-full font-semibold gap-1.5">
              <span>Go to Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 p-4 sm:p-6">
      <Link href="/" className="flex items-center space-x-2.5 mb-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
          <Compass className="h-6 w-6" />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          PlacementPilot
        </span>
      </Link>

      <Card className="w-full max-w-md shadow-xl border-slate-200/80 dark:border-slate-800">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-xl font-bold">Create your student account</CardTitle>
          <CardDescription>
            {isFirebaseConfigured
              ? 'Join placement season with a secure, persistent career ledger'
              : 'Demo mode — Firebase not configured'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error alert */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9"
                  placeholder="e.g. Priya Sundaram"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                College / University Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  placeholder="name@college.edu.in"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  placeholder="At least 8 characters"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-9"
                  placeholder="Repeat password"
                />
              </div>
            </div>

            <Button type="submit" disabled={loading || googleLoading} className="w-full font-semibold gap-1.5">
              <span>{loading ? 'Creating Account…' : 'Continue to Onboarding'}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {/* Google Sign-In */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
            <span className="text-[11px] text-slate-400">or</span>
            <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignIn}
            disabled={loading || googleLoading}
            className="w-full gap-2 font-semibold text-xs"
          >
            <Chrome className="h-4 w-4 text-rose-500" />
            {googleLoading ? 'Opening Google…' : 'Sign up with Google'}
          </Button>

          <div className="text-center text-xs text-slate-500 pt-2">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 hover:underline font-semibold dark:text-indigo-400">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
