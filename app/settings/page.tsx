'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Settings,
  User,
  GraduationCap,
  Bell,
  CreditCard,
  CheckCircle2,
  Save,
  RotateCcw,
  Cloud,
  Camera,
  Upload,
} from 'lucide-react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { usePlacementStore } from '@/lib/store';
import { useAuth } from '@/lib/firebase/auth-context';
import { useToast } from '@/components/ui/toast';
import { uploadProfileAvatar } from '@/lib/firebase/storage-service';

export default function SettingsPage() {
  const { user, updateUserProfile, resetToDemoData } = usePlacementStore();
  const { firebaseUser, updateUserProfileInFirestore, isFirebaseConfigured } = useAuth();
  const { toast } = useToast();

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user.full_name,
    email: user.email,
    avatar_url: user.avatar_url || '',
    phone: user.phone || '',
    college: user.college,
    degree: user.degree,
    branch: user.branch,
    grad_year: user.grad_year,
    cgpa: user.cgpa,
    target_ctc_lpa: user.target_ctc_lpa || 18,
    bio: user.bio || '',
    linkedin_url: user.linkedin_url || '',
    github_url: user.github_url || '',
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast({ title: 'Invalid format', description: 'Please choose JPEG, PNG, or WebP image.', type: 'error' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Avatar image must be under 2MB.', type: 'error' });
      return;
    }

    setAvatarUploading(true);
    try {
      if (isFirebaseConfigured && firebaseUser) {
        const { promise } = uploadProfileAvatar(firebaseUser.uid, file);
        const { downloadUrl } = await promise;
        setFormData((prev) => ({ ...prev, avatar_url: downloadUrl }));
        updateUserProfile({ avatar_url: downloadUrl });
        await updateUserProfileInFirestore({ avatar_url: downloadUrl });
        toast({ title: 'Avatar updated in Firebase Storage! 📸', type: 'success' });
      } else {
        const localPreview = URL.createObjectURL(file);
        setFormData((prev) => ({ ...prev, avatar_url: localPreview }));
        updateUserProfile({ avatar_url: localPreview });
        toast({ title: 'Avatar updated locally (Demo Mode)', type: 'info' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast({ title: 'Avatar upload failed', description: msg, type: 'error' });
    } finally {
      setAvatarUploading(false);
    }
  };

  const [notifPrefs, setNotifPrefs] = useState({
    interviewReminders: true,
    deadlineAlerts: true,
    driveAnnouncements: true,
    dailyGoalStreak: true,
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updates = {
      full_name: formData.full_name,
      phone: formData.phone,
      college: formData.college,
      degree: formData.degree,
      branch: formData.branch,
      grad_year: Number(formData.grad_year),
      cgpa: Number(formData.cgpa),
      target_ctc_lpa: Number(formData.target_ctc_lpa),
      bio: formData.bio,
      linkedin_url: formData.linkedin_url,
      github_url: formData.github_url,
    };
    // Always update local store (works in demo mode too)
    updateUserProfile(updates);
    // If Firebase is configured, persist to Firestore
    if (isFirebaseConfigured) {
      try {
        await updateUserProfileInFirestore(updates);
        toast({ title: 'Profile saved to Firebase ☁️', type: 'success' });
      } catch (err) {
        console.error('Firestore profile save failed:', err);
        toast({ title: 'Profile saved locally (Firestore write failed)', type: 'info' });
      }
    } else {
      toast({ title: 'Profile Settings Saved', type: 'success' });
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50/50 dark:bg-slate-950">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto w-full">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
              <Settings className="h-6 w-6 text-indigo-600" />
              <span>Settings & Student Profile</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Manage your academic credentials, notification preferences, and subscription tier.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Personal Details */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                  <User className="h-4 w-4 text-indigo-600" />
                  <span>Personal & Contact Information</span>
                </h3>

                {/* Avatar upload */}
                <div className="flex items-center space-x-3">
                  <div className="relative group">
                    <div className="h-11 w-11 rounded-full bg-indigo-100 dark:bg-indigo-900/50 border-2 border-indigo-200 dark:border-indigo-800 flex items-center justify-center overflow-hidden">
                      {formData.avatar_url ? (
                        <img src={formData.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                          {formData.full_name?.charAt(0) || 'U'}
                        </span>
                      )}
                    </div>
                    <label className="absolute -bottom-1 -right-1 p-1 bg-indigo-600 text-white rounded-full cursor-pointer hover:bg-indigo-700 shadow-md">
                      <Camera className="h-3 w-3" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleAvatarChange}
                        disabled={avatarUploading}
                      />
                    </label>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {avatarUploading ? 'Uploading...' : 'Upload Photo'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                  <Input
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Phone</label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Registered Email</label>
                <Input value={formData.email} disabled className="bg-slate-100 dark:bg-slate-800" />
                <span className="text-[10px] text-slate-400">
                  Authentication email cannot be altered without email re-verification.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">LinkedIn Profile</label>
                  <Input
                    value={formData.linkedin_url}
                    onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">GitHub Profile</label>
                  <Input
                    value={formData.github_url}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                    placeholder="https://github.com/username"
                  />
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Bio</label>
                <Textarea
                  rows={2}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                />
              </div>
            </Card>

            {/* Academic Information */}
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                <GraduationCap className="h-4 w-4 text-indigo-600" />
                <span>Academic & Eligibility Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">College / University</label>
                  <Input
                    value={formData.college}
                    onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Degree & Branch</label>
                  <Input
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Graduation Year</label>
                  <Input
                    type="number"
                    value={formData.grad_year}
                    onChange={(e) => setFormData({ ...formData, grad_year: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Cumulative CGPA</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.cgpa}
                    onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Target CTC (LPA)</label>
                  <Input
                    type="number"
                    value={formData.target_ctc_lpa}
                    onChange={(e) => setFormData({ ...formData, target_ctc_lpa: Number(e.target.value) })}
                  />
                </div>
              </div>
            </Card>

            {/* Notification Preferences */}
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                <Bell className="h-4 w-4 text-indigo-600" />
                <span>Notification Preferences & Time-Based Reminders</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                      Interview Schedule Reminders
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Receive alerts 24 hours and 1 hour before scheduled rounds.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifPrefs.interviewReminders}
                    onChange={(e) => setNotifPrefs({ ...notifPrefs, interviewReminders: e.target.checked })}
                    className="rounded text-indigo-600 h-4 w-4"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                      Application Cutoff Deadlines
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Alerts for campus drive registration deadlines.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifPrefs.deadlineAlerts}
                    onChange={(e) => setNotifPrefs({ ...notifPrefs, deadlineAlerts: e.target.checked })}
                    className="rounded text-indigo-600 h-4 w-4"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                      Campus TPO Announcements Broadcast
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Broadcasts from your institutional placement coordinator.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifPrefs.driveAnnouncements}
                    onChange={(e) => setNotifPrefs({ ...notifPrefs, driveAnnouncements: e.target.checked })}
                    className="rounded text-indigo-600 h-4 w-4"
                  />
                </div>
              </div>
            </Card>

            {/* Current Plan & Billing */}
            <Card className="p-6 flex items-center justify-between">
              <div>
                <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                  <CreditCard className="h-4 w-4 text-indigo-600" />
                  <span>Subscription Plan</span>
                </span>
                <p className="text-xs text-slate-500 mt-0.5">
                  Current Tier: <strong className="text-indigo-600 dark:text-indigo-400 uppercase">{user.plan}</strong>
                </p>
              </div>

              <Link href="/pricing">
                <Button variant="outline" size="sm" type="button" className="text-xs font-semibold">
                  Change Plan
                </Button>
              </Link>
            </Card>

            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  if (confirm('Reset all data to default verified demo state?')) {
                    resetToDemoData();
                    toast({ title: 'Data Reset Complete', type: 'info' });
                  }
                }}
                className="gap-1.5 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo State</span>
              </Button>

              <Button type="submit" className="gap-2 font-semibold text-xs">
                <Save className="h-4 w-4" />
                <span>Save All Changes</span>
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
