'use client';

import React from 'react';
import Link from 'next/link';
import {
  Compass,
  ArrowRight,
  CheckCircle2,
  Briefcase,
  FileText,
  MessageSquareCode,
  Award,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Shield,
  Clock,
  ChevronRight,
  Star,
  Users,
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/public-navbar';
import { PublicFooter } from '@/components/layout/public-footer';
import { useAuth } from '@/lib/firebase/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function LandingPage() {
  const { firebaseUser, loading } = useAuth();
  const appHref = !loading && firebaseUser ? '/dashboard' : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 border-b border-slate-100 dark:border-slate-800/80">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/50 via-slate-50/0 to-transparent dark:from-indigo-950/20 dark:via-slate-950/0 pointer-events-none" />

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 shadow-sm animate-fade-in">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Placement Season 2026 Ready • Built for Indian Colleges</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Your career journey,{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 bg-clip-text text-transparent">
                organized.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              The all-in-one placement and internship command center. Manage off-campus applications, campus drives, ATS resumes, interview prep, and aptitude practice in one unified platform.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link href={appHref} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto font-semibold gap-2 shadow-lg shadow-indigo-500/25">
                  <span>Start Tracking Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={!loading && firebaseUser ? '/onboarding' : '/login'} className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto font-medium">
                  Student Onboarding Wizard
                </Button>
              </Link>
            </div>

            {/* Quick stats banner */}
            <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-left max-w-4xl mx-auto">
              <div className="rounded-xl border border-slate-200/80 bg-white/70 p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 backdrop-blur-sm">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">100%</span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real Data Persistence</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white/70 p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 backdrop-blur-sm">
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">₹36 LPA</span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Top Verified Roles Tracked</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white/70 p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 backdrop-blur-sm">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">8 Categories</span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Aptitude & Tech Quizzes</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white/70 p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 backdrop-blur-sm">
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">STAR Format</span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Behavioral Answer Bank</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real UI Interactive Teaser */}
      <section className="py-16 md:py-24 bg-slate-50/60 dark:bg-slate-900/40">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="default" className="mb-2">Product Walkthrough</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built for how Indian college placements actually work
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              From mass hiring assessments to dream tier-1 product offers, everything is under your control.
            </p>
          </div>

          {/* Interactive UI Mockup Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            {/* Window header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/80">
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 rounded-full bg-rose-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="text-xs text-slate-400 font-mono ml-2">placementpilot.app/dashboard</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Supabase & Local Sync Active</span>
              </div>
            </div>

            {/* Dashboard Preview Body */}
            <div className="p-6 md:p-8 space-y-6">
              {/* Metric Row */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40">
                  <span className="text-xs text-slate-500">Total Applications</span>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">4</p>
                </div>
                <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/50 dark:border-blue-900/40 dark:bg-blue-950/20">
                  <span className="text-xs text-blue-600 dark:text-blue-400">Shortlisted</span>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">1</p>
                </div>
                <div className="p-3.5 rounded-xl border border-amber-100 bg-amber-50/50 dark:border-amber-900/40 dark:bg-amber-950/20">
                  <span className="text-xs text-amber-600 dark:text-amber-400">Interviews</span>
                  <p className="text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">1</p>
                </div>
                <div className="p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/50 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">Offers</span>
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">1 (TCS)</p>
                </div>
                <div className="col-span-2 md:col-span-1 p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/50 dark:border-indigo-900/40 dark:bg-indigo-950/20">
                  <span className="text-xs text-indigo-600 dark:text-indigo-400">Target CTC</span>
                  <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">₹18 LPA</p>
                </div>
              </div>

              {/* Sample Application Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">Razorpay</span>
                    <Badge variant="warning">Interview Scheduled</Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    SDE-I • Bengaluru (Hybrid) • ₹20-24 LPA
                  </p>
                  <div className="text-[11px] text-slate-500 border-t pt-2 dark:border-slate-800">
                    Round 1 (DSA & System Design) in 48h
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">Swiggy</span>
                    <Badge variant="default">Shortlisted</Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    SDE Intern • Bengaluru • ₹55,000/mo
                  </p>
                  <div className="text-[11px] text-slate-500 border-t pt-2 dark:border-slate-800">
                    Online Coding challenge cleared (3/3 test cases)
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">TCS Digital</span>
                    <Badge variant="success">Offered 🎉</Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Digital Software Engineer • ₹9.0 LPA
                  </p>
                  <div className="text-[11px] text-slate-500 border-t pt-2 dark:border-slate-800">
                    Official offer letter received on placement portal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Modules Grid */}
      <section id="features" className="py-20 md:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="default" className="mb-2">Full Suite Architecture</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Every tool a student needs to get hired
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Engineered with clean schemas, database Row Level Security, and student-first workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Module 1 */}
            <Card className="hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 dark:bg-blue-950 dark:text-blue-400">
                  <Briefcase className="h-5 w-5" />
                </div>
                <CardTitle>Job & Internship Tracker</CardTitle>
                <CardDescription>
                  Table and Kanban views with status history, Indian salary ranges (LPA/stipend), recruiter contacts, follow-up dates, and 1-click CSV import/export.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Module 2 */}
            <Card className="hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-2 dark:bg-purple-950 dark:text-purple-400">
                  <FileText className="h-5 w-5" />
                </div>
                <CardTitle>ATS Resume Builder</CardTitle>
                <CardDescription>
                  Multi-version resume manager with real-time completeness scoring, tailored suggestions, professional single-page preview, and clean PDF export.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Module 3 */}
            <Card className="hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2 dark:bg-amber-950 dark:text-amber-400">
                  <MessageSquareCode className="h-5 w-5" />
                </div>
                <CardTitle>Interview Prep & STAR Builder</CardTitle>
                <CardDescription>
                  40+ curated placement questions across DSA, DBMS, OS, Networks, and HR. Interactive STAR behavioral answer template and self-assessment logs.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Module 4 */}
            <Card className="hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 dark:bg-emerald-950 dark:text-emerald-400">
                  <Award className="h-5 w-5" />
                </div>
                <CardTitle>Aptitude & Technical Quizzes</CardTitle>
                <CardDescription>
                  Timed practice for Quantitative Aptitude, Logical Reasoning, Verbal Ability, Python, Java, SQL, and DSA with instant step-by-step solutions.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Module 5 */}
            <Card className="hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2 dark:bg-indigo-950 dark:text-indigo-400">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <CardTitle>Campus Coordinator Portal</CardTitle>
                <CardDescription>
                  Role-guarded workspace for placement cells (TPOs) to announce placement drives, track registrations, verify student CGPAs, and download rosters.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Module 6 */}
            <Card className="hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2 dark:bg-rose-950 dark:text-rose-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <CardTitle>Visual Analytics & Streaks</CardTitle>
                <CardDescription>
                  Recharts-powered status breakdown, monthly job application velocity, topic strength radar, and daily preparation streak tracking.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="default" className="mb-2">Fair Pricing for Students</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Simple, transparent plans in Indian Rupees
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Core application features are genuinely usable on the Free tier. Upgrade for unlimited power.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free */}
            <Card className="p-6 space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Free Student</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Essential toolkit for placement season</p>
                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">₹0</span>
                  <span className="text-xs text-slate-500 ml-1">/ forever</span>
                </div>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Up to 15 tracked job applications</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>1 ATS resume builder version</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Curated interview question bank</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>5 daily aptitude practice quizzes</span>
                </li>
              </ul>
              <Link href={appHref} className="block">
                <Button variant="outline" className="w-full text-xs">Start Free</Button>
              </Link>
            </Card>

            {/* Pro */}
            <Card className="p-6 space-y-6 border-indigo-500 shadow-md relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-indigo-600 text-white hover:bg-indigo-600 text-[10px] uppercase font-bold py-0.5 px-2">
                  Most Popular
                </Badge>
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Placement Pro</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Maximum advantage for active seekers</p>
                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">₹299</span>
                  <span className="text-xs text-slate-500 ml-1">/ month</span>
                </div>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span className="font-semibold">Unlimited application tracking</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Up to 10 resume versions + PDF export</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>STAR behavioral answer template & notes</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Unlimited aptitude & technical practice</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Company hiring rounds & CTC database</span>
                </li>
              </ul>
              <Link href="/pricing" className="block">
                <Button className="w-full text-xs font-semibold shadow-md">Upgrade to Pro</Button>
              </Link>
            </Card>

            {/* Campus */}
            <Card className="p-6 space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Campus Partner</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">For Colleges, TPOs & Universities</p>
                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">₹1,999</span>
                  <span className="text-xs text-slate-500 ml-1">/ year per batch</span>
                </div>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>All Pro features for all enrolled students</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Placement Cell drive announcement portal</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Automated eligibility check by CGPA/Branch</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>TPO analytics & batch performance reports</span>
                </li>
              </ul>
              <Link href="/contact" className="block">
                <Button variant="outline" className="w-full text-xs">Request Campus Access</Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                How does PlacementPilot protect private student applications and resumes?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                PlacementPilot implements PostgreSQL Row Level Security (RLS) policies. Every application, interview feedback note, and resume version is tied strictly to the authenticated student’s ID. Campus coordinators only see aggregated registrations for specific drives they publish.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                Can I export or import my applications via CSV?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Yes! You can download your entire application ledger as a clean CSV with one click. You can also import CSV files with live column validation and error prevention.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                Is PlacementPilot free to use for individual students?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Yes! The Free Student tier allows tracking up to 15 applications, building an ATS resume, accessing the question bank, and taking practice quizzes with zero credit card required.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-gradient-to-tr from-indigo-900 to-slate-900 text-white">
        <div className="container mx-auto max-w-4xl px-4 text-center space-y-6">
          <h2 className="text-3xl font-extrabold">Ready to land your dream placement offer?</h2>
          <p className="text-sm text-indigo-200 max-w-xl mx-auto">
            Join thousands of engineering and degree students streamlining their campus and off-campus placements today.
          </p>
          <div className="pt-2">
            <Link href={appHref}>
              <Button size="lg" className="bg-white text-indigo-900 hover:bg-slate-100 font-bold gap-2">
                <span>Open PlacementPilot Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
