'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Building2,
  FileSpreadsheet,
  Activity,
  CheckCircle2,
  Lock,
  AlertTriangle,
  History,
  Sparkles,
} from 'lucide-react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePlacementStore } from '@/lib/store';
import { formatDateTimeIST } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { UserRole } from '@/lib/types';

export default function AdminPage() {
  const {
    user,
    switchRole,
    applications,
    companies,
    discoveryJobs,
    auditLogs,
    campusDrives,
  } = usePlacementStore();

  const { toast } = useToast();

  const isAdmin = user.role === 'admin';

  // Sample managed users list
  const [usersList, setUsersList] = useState([
    { id: '1', name: 'Rahul Sharma', email: 'rahul.sharma@campus.edu.in', role: 'student', college: 'VIT Vellore', status: 'active' },
    { id: '2', name: 'Prof. Rajesh Verma', email: 'tpo@vit.ac.in', role: 'coordinator', college: 'VIT Vellore', status: 'verified' },
    { id: '3', name: 'Priya Iyer', email: 'priya.i@nitt.edu', role: 'student', college: 'NIT Trichy', status: 'active' },
    { id: '4', name: 'System Admin', email: 'admin@placementpilot.in', role: 'admin', college: 'Platform', status: 'superadmin' },
  ]);

  const handlePromoteRole = (userId: string, newRole: UserRole) => {
    setUsersList(
      usersList.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    toast({
      title: 'Role Updated via Admin Authority',
      description: `User role transitioned to ${newRole}.`,
      type: 'success',
    });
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
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
                  <ShieldCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  <span>Platform Administration & SaaS Governance</span>
                </h1>
                <Badge variant={isAdmin ? 'success' : 'destructive'} className="text-xs">
                  {isAdmin ? 'Admin Session Verified' : 'Elevated Permissions Required'}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Audit logs, user roles moderation, multi-tenant campus scoping, and plan entitlements.
              </p>
            </div>

            {!isAdmin && (
              <Button
                size="sm"
                onClick={() => {
                  switchRole('admin');
                  toast({ title: 'Switched to Platform Administrator Role', type: 'info' });
                }}
                className="gap-1.5 text-xs font-semibold"
              >
                <span>Elevate to Admin View</span>
              </Button>
            )}
          </div>

          {/* Metrics Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Total Tracked Apps
              </span>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {applications.length}
              </p>
              <span className="text-[10px] text-slate-400">Across student tenants</span>
            </Card>

            <Card className="p-4 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Partner Companies
              </span>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {companies.length}
              </p>
              <span className="text-[10px] text-slate-400">Verified placement profiles</span>
            </Card>

            <Card className="p-4 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Active Campus Drives
              </span>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {campusDrives.length}
              </p>
              <span className="text-[10px] text-slate-400">TPO published events</span>
            </Card>

            <Card className="p-4 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Security Audit Logs
              </span>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {auditLogs.length}
              </p>
              <span className="text-[10px] text-slate-400">Tamper-evident logs</span>
            </Card>
          </div>

          {/* User Management & Role Escalation Prevention */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base flex items-center space-x-2">
                  <Users className="h-4 w-4 text-indigo-600" />
                  <span>Platform Users & Role Assignments</span>
                </CardTitle>
                <CardDescription>
                  Enforce strict role-based access control (Student, Coordinator, Administrator).
                </CardDescription>
              </div>
            </CardHeader>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Name & Email</th>
                    <th className="py-3 px-3">College / Organization</th>
                    <th className="py-3 px-3">Current Role</th>
                    <th className="py-3 px-3">Account Status</th>
                    <th className="py-3 px-4 text-right">Role Assignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 dark:text-white block">
                          {u.name}
                        </span>
                        <span className="text-slate-400 text-[11px]">{u.email}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{u.college}</td>
                      <td className="py-3 px-3">
                        <Badge
                          variant={u.role === 'admin' ? 'destructive' : u.role === 'coordinator' ? 'success' : 'default'}
                          className="capitalize text-[10px]"
                        >
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-emerald-600 font-medium capitalize text-[11px]">
                          ● {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <select
                          value={u.role}
                          disabled={!isAdmin}
                          onChange={(e) => handlePromoteRole(u.id, e.target.value as any)}
                          className="h-7 rounded border border-slate-200 bg-white px-2 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-800"
                        >
                          <option value="student">Student</option>
                          <option value="coordinator">Campus Coordinator</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Audit Logs Table */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base flex items-center space-x-2">
                  <History className="h-4 w-4 text-indigo-600" />
                  <span>Administrative & Security Audit Logs</span>
                </CardTitle>
                <CardDescription>
                  Immutable event trail for critical modifications, drive creations, and role updates.
                </CardDescription>
              </div>
            </CardHeader>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Timestamp (IST)</th>
                    <th className="py-3 px-3">Actor</th>
                    <th className="py-3 px-3">Action Event</th>
                    <th className="py-3 px-3">Target Entity</th>
                    <th className="py-3 px-4">Event Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                        {formatDateTimeIST(log.created_at)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        {log.user_name}
                      </td>
                      <td className="py-3 px-3 font-mono text-indigo-600 dark:text-indigo-400">
                        {log.action}
                      </td>
                      <td className="py-3 px-3 text-slate-500 uppercase text-[10px]">
                        {log.target_type} ({log.target_id})
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
