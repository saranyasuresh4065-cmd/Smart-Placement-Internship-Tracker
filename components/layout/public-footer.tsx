import React from 'react';
import Link from 'next/link';
import { Compass, Heart } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/80 py-12 text-sm text-slate-600 dark:text-slate-400">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-slate-200/80 dark:border-slate-800">
          <div className="col-span-2">
            <Link href="/" className="flex items-center space-x-2.5 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white">
                PlacementPilot
              </span>
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed mb-4">
              Your career journey, organized. Smart placement & internship tracker built for Indian college students, placement coordinators, and university TPOs.
            </p>
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <span>Made with</span>
              <Heart className="h-3 w-3 text-rose-500 fill-rose-500 inline" />
              <span>for engineers & graduates across India.</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-3">
              Product
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/dashboard" className="hover:text-indigo-600">Personal Dashboard</Link></li>
              <li><Link href="/applications" className="hover:text-indigo-600">Job Tracker</Link></li>
              <li><Link href="/resumes" className="hover:text-indigo-600">ATS Resume Builder</Link></li>
              <li><Link href="/interviews" className="hover:text-indigo-600">Interview Prep</Link></li>
              <li><Link href="/practice" className="hover:text-indigo-600">Aptitude & Technical</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-3">
              Campus Solutions
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/coordinator" className="hover:text-indigo-600">TPO Drive Manager</Link></li>
              <li><Link href="/pricing" className="hover:text-indigo-600">Institution Plans</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600">Campus Partnership</Link></li>
              <li><Link href="/admin" className="hover:text-indigo-600">Administration</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-3">
              Legal & Support
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/terms" className="hover:text-indigo-600">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-indigo-600">Privacy Policy</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600">Contact & Support</Link></li>
              <li><a href="#faq" className="hover:text-indigo-600">Frequently Asked Questions</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} PlacementPilot Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-3 sm:mt-0">
            <span>Currency: INR (₹)</span>
            <span>Timezone: Asia/Kolkata (IST)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
