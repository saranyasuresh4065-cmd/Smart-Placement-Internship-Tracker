'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Compass,
  ArrowRight,
  Lock,
  Mail,
  UserCheck,
  ShieldCheck,
  GraduationCap,
  AlertCircle,
  Chrome,
  KeyRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { usePlacementStore } from '@/lib/store';
import { useAuth } from '@/lib/firebase/auth-context';
import { useToast } from '@/components/ui/toast';
import { UserRole } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const { updateUserProfile, switchRole } = usePlacementStore();
  const { signIn, signInWithGoogle, resetPassword, isFirebaseConfigured } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Reset Password Modal State ────────────────────────────────────────────
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  // ── Firebase Login ────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!isFirebaseConfigured) {
      // Demo mode fallback — same behaviour as before
      setTimeout(() => {
        setLoading(false);
        toast({ title: 'Welcome back! (Demo Mode)', description: 'Firebase not configured. Running with demo data.', type: 'info' });
        router.push('/dashboard');
      }, 600);
      return;
    }

    const result = await signIn(email, password);
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? 'Login failed. Please try again.');
      return;
    }

    toast({ title: 'Welcome back!', description: 'Signed in to PlacementPilot successfully.', type: 'success' });
    router.push('/dashboard');
  };

  // ── Google Sign-In ────────────────────────────────────────────────────────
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
          onboarding_completed: true,
        });
        setGoogleLoading(false);
        toast({
          title: 'Signed in with Google! (Demo Mode)',
          description: 'Firebase not configured — logged in with demo Google student profile.',
          type: 'success',
        });
        router.push('/dashboard');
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
    router.push('/dashboard');
  };

  // ── Password Reset ────────────────────────────────────────────────────────
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    const result = await resetPassword(resetEmail);
    setResetLoading(false);
    if (result.success) {
      toast({ title: 'Password reset email sent!', description: `Check your inbox at ${resetEmail}.`, type: 'success' });
      setShowReset(false);
    } else {
      toast({ title: 'Failed to send reset email', description: result.error, type: 'error' });
    }
  };

  // ── Demo Quick-Login (preserved for demo mode) ─────────────────────────────
  const handleQuickDemoLogin = (role: UserRole) => {
    if (isFirebaseConfigured) {
      toast({
        title: 'Firebase is active',
        description: 'Use real credentials. Demo personas only work without Firebase configured.',
        type: 'info',
      });
      return;
    }

    switchRole(role);
    if (role === 'coordinator') {
      updateUserProfile({ full_name: 'Prof. Rajesh Verma', email: 'tpo@vit.ac.in', role: 'coordinator', college: 'Vellore Institute of Technology' });
      toast({ title: 'Logged in as Campus Placement Coordinator', type: 'info' });
      router.push('/coordinator');
    } else if (role === 'admin') {
      updateUserProfile({ full_name: 'Super Administrator', email: 'admin@placementpilot.in', role: 'admin' });
      toast({ title: 'Logged in as Platform Administrator', type: 'info' });
      router.push('/admin');
    } else {
      updateUserProfile({ full_name: 'Rahul Sharma', email: 'rahul.sharma@campus.edu.in', role: 'student' });
      toast({ title: 'Logged in as Student (Rahul Sharma)', type: 'success' });
      router.push('/dashboard');
    }
  };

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

      {/* ── Password Reset Modal ── */}
      {showReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center space-x-2">
              <KeyRound className="h-5 w-5 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Reset your password</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter your email and we&apos;ll send a reset link.
            </p>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <Input
                type="email"
                required
                placeholder="your@email.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
              <div className="flex gap-2">
                <Button variant="outline" type="button" className="flex-1 text-xs" onClick={() => setShowReset(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={resetLoading} className="flex-1 text-xs">
                  {resetLoading ? 'Sending…' : 'Send Reset Link'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Card className="w-full max-w-md shadow-xl border-slate-200/80 dark:border-slate-800">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-xl font-bold">Sign in to your account</CardTitle>
          <CardDescription>
            {isFirebaseConfigured
              ? 'Use your email & password or continue with Google'
              : 'Demo mode — Firebase not configured. Use quick demo access below.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Error alert */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  placeholder="student@college.edu.in"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => { setShowReset(true); setResetEmail(email); }}
                  className="text-[11px] text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <Button type="submit" disabled={loading || googleLoading} className="w-full font-semibold gap-1.5">
              <span>{loading ? 'Signing in…' : 'Sign In'}</span>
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
            {googleLoading ? 'Opening Google…' : 'Continue with Google'}
          </Button>

          {/* Quick Demo Persona Section */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center">
              {isFirebaseConfigured ? '⚠️ Demo Mode Disabled (Firebase Active)' : 'Quick One-Click Demo Access'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('student')}
                className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-800 dark:hover:bg-slate-800 text-center transition-all group disabled:opacity-40"
              >
                <UserCheck className="h-4 w-4 text-indigo-600 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">Student</span>
                <span className="text-[9px] text-slate-400">Rahul (8.85)</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('coordinator')}
                className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-slate-800 dark:hover:bg-slate-800 text-center transition-all group"
              >
                <GraduationCap className="h-4 w-4 text-emerald-600 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">TPO Cell</span>
                <span className="text-[9px] text-slate-400">Coordinator</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('admin')}
                className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 hover:border-violet-400 hover:bg-violet-50/50 dark:border-slate-800 dark:hover:bg-slate-800 text-center transition-all group"
              >
                <ShieldCheck className="h-4 w-4 text-violet-600 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">Admin</span>
                <span className="text-[9px] text-slate-400">Platform</span>
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-slate-500 pt-2">
            Don&apos;t have an account yet?{' '}
            <Link href="/signup" className="text-indigo-600 hover:underline font-semibold dark:text-indigo-400">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
