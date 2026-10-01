'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  Target,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { usePlacementStore } from '@/lib/store';
import { useToast } from '@/components/ui/toast';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateUserProfile } = usePlacementStore();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    full_name: user.full_name || 'Rahul Sharma',
    college: user.college || 'Vellore Institute of Technology',
    degree: user.degree || 'B.Tech',
    branch: user.branch || 'Computer Science and Engineering',
    grad_year: user.grad_year || 2026,
    cgpa: user.cgpa || 8.85,
    skills: user.skills.join(', ') || 'Java, Python, React, SQL, DSA',
    preferred_roles: user.preferred_roles.join(', ') || 'Software Development Engineer, Backend Developer',
    preferred_locations: user.preferred_locations.join(', ') || 'Bengaluru, Hyderabad, Pune, Remote',
    target_ctc_lpa: user.target_ctc_lpa || 18,
    bio: user.bio || 'Computer Science undergrad targeting product development roles.',
  });

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Complete onboarding
      const skillsArray = formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const rolesArray = formData.preferred_roles
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const locsArray = formData.preferred_locations
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      updateUserProfile({
        full_name: formData.full_name,
        college: formData.college,
        degree: formData.degree,
        branch: formData.branch,
        grad_year: Number(formData.grad_year),
        cgpa: Number(formData.cgpa),
        skills: skillsArray,
        preferred_roles: rolesArray,
        preferred_locations: locsArray,
        target_ctc_lpa: Number(formData.target_ctc_lpa),
        bio: formData.bio,
        onboarding_completed: true,
      });

      toast({
        title: 'Placement Profile Configured! 🎉',
        description: 'Welcome to your PlacementPilot dashboard.',
        type: 'success',
      });
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 p-4 sm:p-6">
      <div className="w-full max-w-xl space-y-6">
        {/* Top Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md mb-1">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Set Up Your Placement Profile
          </h1>
          <p className="text-xs text-slate-500">
            Step {step} of {totalSteps} — Takes less than 2 minutes. You can update these anytime.
          </p>
          <div className="pt-2">
            <Progress value={step} max={totalSteps} className="h-2" />
          </div>
        </div>

        <Card className="shadow-xl border-slate-200/80 dark:border-slate-800">
          <CardContent className="p-6 sm:p-8 space-y-6">
            {/* Step 1: Basic & Institution */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-indigo-600 font-semibold text-sm">
                  <GraduationCap className="h-4 w-4" />
                  <span>College & Institutional Details</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <Input
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    College / University Name
                  </label>
                  <Input
                    value={formData.college}
                    onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                    placeholder="e.g. Vellore Institute of Technology / NIT Trichy"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Degree
                    </label>
                    <Input
                      value={formData.degree}
                      onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                      placeholder="B.Tech, BE, BCA, MCA..."
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Graduation Year
                    </label>
                    <Input
                      type="number"
                      value={formData.grad_year}
                      onChange={(e) => setFormData({ ...formData, grad_year: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Academic Scores */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-indigo-600 font-semibold text-sm">
                  <GraduationCap className="h-4 w-4" />
                  <span>Branch & Academic Performance</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Branch / Specialization
                  </label>
                  <Input
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    placeholder="e.g. Computer Science, AI & Data Science, ECE"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Current Cumulative CGPA (out of 10.0)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={formData.cgpa}
                    onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                    placeholder="8.85"
                  />
                  <span className="text-[10px] text-slate-400">
                    Used to automatically check company drive cutoffs.
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Short Bio / Pitch
                  </label>
                  <Input
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Final year student passionate about systems..."
                  />
                </div>
              </div>
            )}

            {/* Step 3: Skills & Target Roles */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-indigo-600 font-semibold text-sm">
                  <Briefcase className="h-4 w-4" />
                  <span>Skills & Preferred Roles</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Key Technical Skills (Comma separated)
                  </label>
                  <Input
                    value={formData.skills}
                    onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                    placeholder="Java, Python, C++, React, SQL, Docker"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target Job Roles
                  </label>
                  <Input
                    value={formData.preferred_roles}
                    onChange={(e) => setFormData({ ...formData, preferred_roles: e.target.value })}
                    placeholder="Software Development Engineer, Frontend Engineer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Target CTC (in LPA)
                    </label>
                    <Input
                      type="number"
                      value={formData.target_ctc_lpa}
                      onChange={(e) => setFormData({ ...formData, target_ctc_lpa: Number(e.target.value) })}
                      placeholder="18"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Preferred Locations
                    </label>
                    <Input
                      value={formData.preferred_locations}
                      onChange={(e) => setFormData({ ...formData, preferred_locations: e.target.value })}
                      placeholder="Bengaluru, Hyderabad, Remote"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Summary & Launch */}
            {step === 4 && (
              <div className="space-y-4 text-center py-4">
                <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  You are all set, {formData.full_name.split(' ')[0]}!
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Your PlacementPilot command center has been populated with sample application records, interview checklists, and verified practice tests.
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900 text-left text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">College:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.college}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Branch & CGPA:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{formData.degree} {formData.branch} ({formData.cgpa} CGPA)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Target Benchmark:</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">₹{formData.target_ctc_lpa} LPA</span>
                  </div>
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              {step > 1 ? (
                <Button variant="outline" size="sm" onClick={() => setStep(step - 1)} className="gap-1 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/dashboard')}
                  className="text-xs text-slate-400"
                >
                  Skip for now
                </Button>
              )}

              <Button onClick={handleNext} size="sm" className="gap-1 font-semibold text-xs">
                <span>{step === totalSteps ? 'Launch Dashboard' : 'Next Step'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
