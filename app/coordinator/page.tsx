'use client';

import React, { useState } from 'react';
import {
  GraduationCap,
  Building,
  Calendar,
  Users,
  Plus,
  Download,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Megaphone,
  Filter,
  UserCheck,
} from 'lucide-react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { usePlacementStore } from '@/lib/store';
import { formatDateIndian, formatDateTimeIST } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { CampusDrive } from '@/lib/types';

export default function CoordinatorPage() {
  const {
    user,
    campusDrives,
    campusRegistrations,
    addCampusDrive,
    registerForCampusDrive,
  } = usePlacementStore();

  const { toast } = useToast();

  const isCoordinatorOrAdmin = user.role === 'coordinator' || user.role === 'admin';

  const [activeTab, setActiveTab] = useState<'drives' | 'registrations' | 'announcements'>('drives');
  const [isAddDriveOpen, setIsAddDriveOpen] = useState(false);
  const [selectedDriveForRegistrations, setSelectedDriveForRegistrations] = useState<string>('drive-1');

  // Form state for creating drive
  const [newDrive, setNewDrive] = useState({
    company_name: '',
    role: '',
    drive_date: '',
    deadline: '',
    ctc_lpa: 14,
    min_cgpa: 7.0,
    eligible_branches: 'CSE, IT, ECE, AI/DS',
    selection_process: 'OA, Technical Round, HR',
    rounds_count: 3,
  });

  const handleCreateDrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDrive.company_name || !newDrive.role || !newDrive.drive_date) return;

    const branches = newDrive.eligible_branches.split(',').map((b) => b.trim()).filter(Boolean);
    const processRounds = newDrive.selection_process.split(',').map((p) => p.trim()).filter(Boolean);

    addCampusDrive({
      company_name: newDrive.company_name,
      role: newDrive.role,
      drive_date: newDrive.drive_date,
      deadline: newDrive.deadline || newDrive.drive_date,
      ctc_lpa: Number(newDrive.ctc_lpa),
      min_cgpa: Number(newDrive.min_cgpa),
      eligible_branches: branches,
      selection_process: processRounds,
      rounds_count: Number(newDrive.rounds_count),
      status: 'upcoming',
      announcements: [
        {
          id: `ann-${Date.now()}`,
          title: `Placement Drive Announced: ${newDrive.company_name}`,
          content: `Registration is open for eligible branches (${branches.join(', ')}) with min ${newDrive.min_cgpa} CGPA.`,
          posted_at: new Date().toISOString(),
        },
      ],
    });

    toast({
      title: 'Drive Published Successfully',
      description: `${newDrive.company_name} drive announced to campus students.`,
      type: 'success',
    });
    setIsAddDriveOpen(false);
  };

  const handleStudentRegister = async (driveId: string) => {
    const res = await registerForCampusDrive(driveId);
    if (res.success) {
      toast({
        title: 'Registration Confirmed! 🎉',
        description: 'Your verified campus profile has been shared with the placement cell.',
        type: 'success',
      });
    } else {
      toast({
        title: 'Already Registered',
        description: res.message,
        type: 'info',
      });
    }
  };

  // Export registrations CSV for a drive
  const handleExportRoster = (drive: CampusDrive) => {
    const regs = campusRegistrations.filter((r) => r.drive_id === drive.id);
    if (regs.length === 0) {
      toast({ title: 'No registrations to export', type: 'info' });
      return;
    }

    const headers = ['Student Name', 'Email', 'Branch', 'CGPA', 'Status', 'Registered At'];
    const rows = regs.map((r) => [
      `"${r.student_name}"`,
      `"${r.student_email}"`,
      r.branch,
      r.cgpa,
      r.status,
      r.registered_at,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encoded = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encoded);
    link.setAttribute('download', `${drive.company_name}_Campus_Roster.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: 'Roster CSV Downloaded', type: 'success' });
  };

  return (
    <div className="min-h-screen flex bg-slate-50/50 dark:bg-slate-950">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  Campus Placement Drives & TPO Portal
                </h1>
                <Badge variant={isCoordinatorOrAdmin ? 'success' : 'default'} className="text-xs">
                  {isCoordinatorOrAdmin ? 'Coordinator Access' : 'Student Drive View'}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {user.college} • Authorized multi-tenant campus placement management
              </p>
            </div>

            {isCoordinatorOrAdmin && (
              <Button
                size="sm"
                onClick={() => setIsAddDriveOpen(true)}
                className="gap-1.5 text-xs font-semibold shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Campus Drive</span>
              </Button>
            )}
          </div>

          {/* Sub Navigation */}
          <div className="flex items-center space-x-2 border-b border-slate-200/80 dark:border-slate-800 pb-2">
            <button
              onClick={() => setActiveTab('drives')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'drives'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              Active Campus Drives ({campusDrives.length})
            </button>
            {isCoordinatorOrAdmin && (
              <button
                onClick={() => setActiveTab('registrations')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'registrations'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                Student Registrations & Rosters
              </button>
            )}
          </div>

          {/* TAB 1: CAMPUS DRIVES LIST */}
          {activeTab === 'drives' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {campusDrives.map((drive) => {
                const isRegistered = campusRegistrations.some(
                  (r) => r.drive_id === drive.id && r.student_id === user.id
                );
                const isEligible = user.cgpa >= drive.min_cgpa;

                return (
                  <Card key={drive.id} className="p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-bold text-lg text-slate-900 dark:text-white">
                            {drive.company_name}
                          </span>
                          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                            {drive.role}
                          </p>
                        </div>
                        <Badge
                          variant={drive.status === 'completed' ? 'secondary' : 'default'}
                          className="capitalize text-[10px]"
                        >
                          {drive.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Package</span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            ₹{drive.ctc_lpa} LPA
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Min CGPA</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {drive.min_cgpa} Cutoff
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Registrations</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">
                            {drive.registration_count} Students
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <div className="flex items-center space-x-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Eligible: {drive.eligible_branches.join(', ')}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                          <span>Drive Date: {formatDateIndian(drive.drive_date)} (Deadline: {formatDateIndian(drive.deadline)})</span>
                        </div>
                      </div>

                      {/* Announcements snippet */}
                      {drive.announcements.length > 0 && (
                        <div className="rounded-lg bg-indigo-50/50 p-2.5 text-xs text-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200 border border-indigo-100 dark:border-indigo-900">
                          <span className="font-bold block text-[11px] uppercase tracking-wider mb-0.5">
                            📢 TPO Announcement:
                          </span>
                          <p className="text-[11px] leading-relaxed">{drive.announcements[0].content}</p>
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      {isCoordinatorOrAdmin ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExportRoster(drive)}
                          className="gap-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Export Roster CSV</span>
                        </Button>
                      ) : (
                        <div>
                          {!isEligible ? (
                            <span className="text-rose-600 text-xs font-semibold">
                              ⚠️ CGPA Below Cutoff ({user.cgpa} &lt; {drive.min_cgpa})
                            </span>
                          ) : isRegistered ? (
                            <span className="text-emerald-600 font-semibold flex items-center space-x-1 text-xs">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Registered for Campus Drive</span>
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => handleStudentRegister(drive.id)}
                              className="text-xs font-semibold gap-1.5"
                            >
                              <span>Register for Drive</span>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* TAB 2: STUDENT REGISTRATIONS & ROSTERS (COORDINATOR ONLY) */}
          {activeTab === 'registrations' && isCoordinatorOrAdmin && (
            <Card className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base">Registered Students Roster</CardTitle>
                  <CardDescription>Verified applicants for campus placement drives</CardDescription>
                </div>
              </CardHeader>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-3">Email</th>
                      <th className="py-3 px-3">Branch</th>
                      <th className="py-3 px-3">CGPA</th>
                      <th className="py-3 px-3">Resume Version</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {campusRegistrations.map((reg) => (
                      <tr key={reg.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                          {reg.student_name}
                        </td>
                        <td className="py-3 px-3 text-slate-500">{reg.student_email}</td>
                        <td className="py-3 px-3">{reg.branch}</td>
                        <td className="py-3 px-3 font-semibold text-emerald-600">{reg.cgpa}</td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                          {reg.resume_version_title || 'Standard'}
                        </td>
                        <td className="py-3 px-3">
                          <Badge variant="default" className="capitalize text-[10px]">
                            {reg.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {formatDateIndian(reg.registered_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </main>
      </div>

      {/* Create Campus Drive Dialog */}
      <Dialog open={isAddDriveOpen} onOpenChange={setIsAddDriveOpen}>
        <DialogHeader>
          <DialogTitle>Announce New Campus Drive</DialogTitle>
          <DialogDescription>
            Publish hiring drive details, branch eligibility, and cutoffs to students.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreateDrive} className="space-y-4 py-2 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <Input
                required
                value={newDrive.company_name}
                onChange={(e) => setNewDrive({ ...newDrive, company_name: e.target.value })}
                placeholder="Amazon India / TCS"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Role / Profile *</label>
              <Input
                required
                value={newDrive.role}
                onChange={(e) => setNewDrive({ ...newDrive, role: e.target.value })}
                placeholder="Software Development Engineer"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">CTC (LPA) *</label>
              <Input
                type="number"
                required
                value={newDrive.ctc_lpa}
                onChange={(e) => setNewDrive({ ...newDrive, ctc_lpa: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Min CGPA Cutoff</label>
              <Input
                type="number"
                step="0.1"
                value={newDrive.min_cgpa}
                onChange={(e) => setNewDrive({ ...newDrive, min_cgpa: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Rounds Count</label>
              <Input
                type="number"
                value={newDrive.rounds_count}
                onChange={(e) => setNewDrive({ ...newDrive, rounds_count: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Drive Date *</label>
              <Input
                type="date"
                required
                value={newDrive.drive_date}
                onChange={(e) => setNewDrive({ ...newDrive, drive_date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Registration Deadline</label>
              <Input
                type="date"
                value={newDrive.deadline}
                onChange={(e) => setNewDrive({ ...newDrive, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Eligible Branches</label>
            <Input
              value={newDrive.eligible_branches}
              onChange={(e) => setNewDrive({ ...newDrive, eligible_branches: e.target.value })}
              placeholder="CSE, IT, ECE, AI/DS"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsAddDriveOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Campus Drive</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
