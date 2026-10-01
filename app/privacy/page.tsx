import React from 'react';
import { PublicNavbar } from '@/components/layout/public-navbar';
import { PublicFooter } from '@/components/layout/public-footer';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <PublicNavbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Privacy & Data Protection
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              Compliant with the Digital Personal Data Protection Act, 2023 (DPDP Act, India)
            </p>
          </div>

          <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-6 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Data We Collect</h2>
              <p>
                We collect your name, institutional email address, college, degree, branch, CGPA, application logs, and resume details necessary to facilitate placement tracking and campus drive registrations.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Row Level Security & Multi-Tenancy</h2>
              <p>
                Student data is protected by PostgreSQL Row Level Security (RLS). One student can never view, mutate, or export another student’s application records, private notes, or resume versions.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Third-Party Sharing</h2>
              <p>
                We do not sell personal data to advertisers. Student registration records are only transmitted to authenticated campus coordinators when a student explicitly registers for an institutional placement drive.
              </p>
            </section>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
