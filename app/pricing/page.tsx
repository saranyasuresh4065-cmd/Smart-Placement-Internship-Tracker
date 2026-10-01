'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  Shield,
  HelpCircle,
  CreditCard,
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/public-navbar';
import { PublicFooter } from '@/components/layout/public-footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { usePlacementStore } from '@/lib/store';
import { useToast } from '@/components/ui/toast';

export default function PricingPage() {
  const { user, updateUserProfile } = usePlacementStore();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<'pro' | 'campus' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSimulateUpgrade = () => {
    if (!selectedPlan) return;
    setIsProcessing(true);

    setTimeout(() => {
      updateUserProfile({ plan: selectedPlan });
      setIsProcessing(false);
      setSelectedPlan(null);
      toast({
        title: `Plan upgraded to ${selectedPlan === 'pro' ? 'Placement Pro' : 'Campus Partner'}!`,
        description: 'Your account limits and entitlements have been updated.',
        type: 'success',
      });
    }, 1200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <PublicNavbar />

      <main className="flex-1 py-16 sm:py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <Badge variant="default" className="text-xs">
              Transparent Indian Pricing
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Invest in your career, not overpriced courses
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Pick the tier that fits your journey. Genuine core tracking is 100% free forever.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-20">
            {/* Free Tier */}
            <Card className="p-8 flex flex-col justify-between border-slate-200 dark:border-slate-800">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Free Student</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Everything you need to kick off campus season
                  </p>
                  <div className="mt-4 flex items-baseline">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">₹0</span>
                    <span className="text-xs text-slate-500 ml-1">/ forever</span>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Up to 15 tracked applications</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>1 ATS-compliant resume builder version</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Interview question bank (DSA, OS, DBMS)</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>5 daily aptitude quizzes with solutions</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>CSV application export</span>
                  </div>
                  <div className="flex items-center space-x-2.5 text-slate-400">
                    <XCircle className="h-4 w-4 text-slate-300 dark:text-slate-600 shrink-0" />
                    <span>No campus coordinator broadcast access</span>
                  </div>
                </div>
              </div>

              <div className="pt-8">
                {user.plan === 'free' ? (
                  <Button variant="outline" className="w-full text-xs font-semibold" disabled>
                    Current Plan
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full text-xs"
                    onClick={() => {
                      updateUserProfile({ plan: 'free' });
                      toast({ title: 'Switched to Free tier', type: 'info' });
                    }}
                  >
                    Downgrade to Free
                  </Button>
                )}
              </div>
            </Card>

            {/* Pro Tier */}
            <Card className="p-8 flex flex-col justify-between border-2 border-indigo-500 shadow-xl relative dark:bg-slate-900">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-indigo-600 text-white hover:bg-indigo-600 text-[10px] uppercase font-bold py-0.5 px-3">
                  Most Popular
                </Badge>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <span>Placement Pro</span>
                    <Sparkles className="h-4 w-4 text-indigo-500 fill-indigo-500" />
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Supercharge your search with unlimited tracking & STAR answers
                  </p>
                  <div className="mt-4 flex items-baseline">
                    <span className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">₹299</span>
                    <span className="text-xs text-slate-500 ml-1">/ month</span>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center space-x-2.5 font-semibold text-slate-900 dark:text-white">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <span>Unlimited tracked applications</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <span>Up to 10 resume versions + instant PDF export</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <span>STAR behavioral answer template & notes</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <span>Unlimited timed aptitude practice (all 8 categories)</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <span>Company selection rounds & salary insights</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <span>Application deadline & follow-up reminders</span>
                  </div>
                </div>
              </div>

              <div className="pt-8">
                {user.plan === 'pro' ? (
                  <Button className="w-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700" disabled>
                    Active Plan ✓
                  </Button>
                ) : (
                  <Button
                    className="w-full text-xs font-bold shadow-md shadow-indigo-500/20"
                    onClick={() => setSelectedPlan('pro')}
                  >
                    Upgrade to Pro (₹299/mo)
                  </Button>
                )}
              </div>
            </Card>

            {/* Campus Enterprise */}
            <Card className="p-8 flex flex-col justify-between border-slate-200 dark:border-slate-800">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Campus Partner</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    For placement cells, TPOs & college departments
                  </p>
                  <div className="mt-4 flex items-baseline">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">₹1,999</span>
                    <span className="text-xs text-slate-500 ml-1">/ year per batch</span>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Placement Pro access for all enrolled students</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Dedicated Campus Coordinator / TPO Portal</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Automated CGPA & branch cutoff eligibility checks</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Campus drive announcement & student roster export</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Aggregated college placement rate analytics</span>
                  </div>
                </div>
              </div>

              <div className="pt-8">
                {user.plan === 'campus' ? (
                  <Button className="w-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700" disabled>
                    Active Campus Plan ✓
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full text-xs font-semibold"
                    onClick={() => setSelectedPlan('campus')}
                  >
                    Activate Campus Plan (Test)
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {/* Feature Matrix */}
          <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
              Detailed Feature Comparison & Entitlements
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Capability</th>
                    <th className="pb-3 font-semibold">Free Student</th>
                    <th className="pb-3 font-semibold text-indigo-600 dark:text-indigo-400">Placement Pro</th>
                    <th className="pb-3 font-semibold">Campus Partner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-3 font-medium text-slate-800 dark:text-slate-200">Tracked Applications Quota</td>
                    <td className="py-3 text-slate-500">15 max</td>
                    <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">Unlimited</td>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800 dark:text-slate-200">Resume Versions</td>
                    <td className="py-3 text-slate-500">1 version</td>
                    <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">10 versions</td>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">20 versions</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800 dark:text-slate-200">PDF Resume Export</td>
                    <td className="py-3 text-emerald-600">✓ Enabled</td>
                    <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">✓ Enabled</td>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">✓ Enabled</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800 dark:text-slate-200">Aptitude & Technical Quizzes</td>
                    <td className="py-3 text-slate-500">5 per day</td>
                    <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">Unlimited</td>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800 dark:text-slate-200">STAR Behavioral Builder</td>
                    <td className="py-3 text-slate-400">Read only</td>
                    <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">✓ Save & Rehearse</td>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">✓ Save & Rehearse</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium text-slate-800 dark:text-slate-200">Campus Drive Management</td>
                    <td className="py-3 text-slate-400">—</td>
                    <td className="py-3 text-slate-400">—</td>
                    <td className="py-3 font-bold text-emerald-600">✓ TPO Admin Panel</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Payment simulation modal */}
      <Dialog open={selectedPlan !== null} onOpenChange={() => setSelectedPlan(null)}>
        <DialogHeader>
          <div className="flex items-center space-x-2 text-indigo-600 mb-1">
            <CreditCard className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Simulated Checkout</span>
          </div>
          <DialogTitle>
            Upgrade to {selectedPlan === 'pro' ? 'Placement Pro (₹299/mo)' : 'Campus Partner (₹1,999/yr)'}
          </DialogTitle>
          <DialogDescription>
            In accordance with platform security and architecture guidelines, this is a verified development billing adapter simulation. No real credit card information will be collected.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50 space-y-2">
            <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
              <span>Account</span>
              <span>{user.email}</span>
            </div>
            <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
              <span>Institution</span>
              <span>{user.college}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 dark:text-white pt-2 border-t dark:border-slate-700">
              <span>Total Payable</span>
              <span>{selectedPlan === 'pro' ? '₹299' : '₹1,999'} (Inclusive of GST)</span>
            </div>
          </div>

          <div className="rounded-lg bg-amber-50 p-3 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 text-[11px] leading-relaxed">
            <strong>Payment Provider Notice:</strong> Live Razorpay / Stripe credentials have not been configured in .env.local. Clicking &quot;Confirm Simulation&quot; will immediately update your user plan entitlements in state and database.
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setSelectedPlan(null)}>
            Cancel
          </Button>
          <Button onClick={handleSimulateUpgrade} disabled={isProcessing} className="gap-2">
            {isProcessing ? 'Processing...' : 'Confirm Simulation & Unlock Features'}
          </Button>
        </DialogFooter>
      </Dialog>

      <PublicFooter />
    </div>
  );
}
