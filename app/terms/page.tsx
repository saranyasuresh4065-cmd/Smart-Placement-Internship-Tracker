import React from 'react';
import { PublicNavbar } from '@/components/layout/public-navbar';
import { PublicFooter } from '@/components/layout/public-footer';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <PublicNavbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Legal Documentation
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Terms of Service
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              Last updated: September 2026 • Governing law: Information Technology Act, 2000 (India)
            </p>
          </div>

          <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-6 leading-relaxed">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900 text-xs text-slate-500">
              <strong>Notice:</strong> PlacementPilot is a career management and tracking SaaS designed to assist students and placement coordinators. Corporate logos and company names are property of their respective trademark holders. PlacementPilot is not affiliated with or endorsed by any external examination bodies.
            </div>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">1. User Accounts & Integrity</h2>
              <p>
                Users agree to provide accurate educational records including college, degree, graduation year, and CGPA. Fabricating credentials for campus placement drives is strictly prohibited and grounds for immediate account suspension.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Privacy of Applications & Resumes</h2>
              <p>
                Each student retains full ownership over their application records, personal interview notes, and resume documents. PlacementPilot enforces strict Row Level Security (RLS) preventing unauthorized access between students.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Campus Coordinator & TPO Portals</h2>
              <p>
                Placement coordinators must be authorized faculty or student representatives appointed by their respective academic institution. Access to batch student registrations is strictly scoped to enrolled college drives.
              </p>
            </section>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
