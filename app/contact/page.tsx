'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { PublicNavbar } from '@/components/layout/public-navbar';
import { PublicFooter } from '@/components/layout/public-footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

export default function ContactPage() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast({
      title: 'Inquiry Submitted',
      description: 'Our campus solutions team will contact your placement cell shortly.',
      type: 'success',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <PublicNavbar />
      <main className="flex-1 py-16 sm:py-20">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Contact & College Partnerships
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Have questions about student accounts or looking to onboard your engineering college or university placement cell? We are here to help.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-6">
              <Card className="p-6 space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Support Channels</h3>
                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-indigo-600" />
                    <span>support@placementpilot.in</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-indigo-600" />
                    <span>+91 (080) 4123-8890 (TPO Hotline)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-indigo-600" />
                    <span>HSR Layout, Sector 6, Bengaluru, Karnataka 560102</span>
                  </div>
                </div>
              </Card>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/20 text-xs text-indigo-900 dark:text-indigo-200">
                <strong>Campus Accreditation Note:</strong> Institutional setups include automated CSV drive roster imports, bulk student verification, and dedicated TPO training sessions.
              </div>
            </div>

            <Card className="md:col-span-2 p-6 sm:p-8">
              {submitted ? (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Thank you for reaching out!
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Your inquiry has been logged. Our campus relations manager will contact your college email within 1 business day.
                  </p>
                  <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Name</label>
                      <Input required placeholder="Prof. Rajesh Verma / Student Lead" defaultValue="Rajesh Verma" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                      <Input required type="email" placeholder="tpo@university.edu.in" defaultValue="tpo@college.edu.in" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">College / University Name</label>
                      <Input required placeholder="National Institute of Technology" defaultValue="Vellore Institute of Technology" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Role</label>
                      <Input placeholder="TPO / Placement Coordinator / Student" defaultValue="Training & Placement Officer" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Message / Inquiry Details</label>
                    <Textarea required placeholder="Tell us how we can assist your campus placement drive..." rows={4} defaultValue="We would like to explore the Campus Partner tier for our 2026 graduating batch (approx 1,200 students across CSE, IT, and ECE)." />
                  </div>

                  <Button type="submit" className="w-full gap-2 font-semibold">
                    <Send className="h-4 w-4" />
                    <span>Submit Inquiry</span>
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
