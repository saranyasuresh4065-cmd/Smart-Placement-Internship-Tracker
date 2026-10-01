'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Award,
  AlertCircle,
  Building,
  Target,
  FileText,
  MapPin,
  ChevronRight,
  Filter,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { usePlacementStore } from '@/lib/store';
import {
  formatINR,
  formatDateIndian,
  formatDateTimeIST,
  getStatusBadgeStyle,
  getPriorityBadgeStyle,
} from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { ApplicationStatus, PriorityLevel, WorkMode, JobType } from '@/lib/types';

export default function DashboardPage() {
  const {
    user,
    applications,
    interviews,
    studyTasks,
    notifications,
    toggleTaskStatus,
    addApplication,
    addInterview,
    addTask,
  } = usePlacementStore();

  const { toast } = useToast();

  // Quick Action Modal states
  const [isAddJobOpen, setIsAddJobOpen] = useState(false);
  const [isAddInterviewOpen, setIsAddInterviewOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

  // Form states for Quick Job Modal
  const [newJob, setNewJob] = useState({
    company_name: '',
    role: '',
    location: 'Bengaluru',
    work_mode: 'hybrid' as WorkMode,
    job_type: 'fulltime' as JobType,
    salary_min: 15,
    salary_max: 20,
    salary_type: 'LPA' as 'LPA' | 'per_month',
    status: 'applied' as ApplicationStatus,
    priority: 'medium' as PriorityLevel,
    deadline: '',
    notes: '',
  });

  // Form states for Quick Interview Modal
  const [newInterview, setNewInterview] = useState({
    company_name: '',
    role: '',
    round_name: 'Technical Round 1',
    round_type: 'technical' as any,
    interview_date: '',
    meeting_link: '',
    preparation_notes: '',
  });

  // Form states for Quick Task Modal
  const [newTask, setNewTask] = useState({
    title: '',
    category: 'dsa' as any,
    priority: 'medium' as PriorityLevel,
    due_date: new Date().toISOString().slice(0, 10),
  });

  // Calculate real metrics from database/store
  const totalApps = applications.length;
  const appliedCount = applications.filter((a) => a.status === 'applied').length;
  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;
  const interviewCount = applications.filter((a) => a.status === 'interview').length;
  const offeredCount = applications.filter((a) => a.status === 'offered').length;
  const rejectedCount = applications.filter((a) => a.status === 'rejected').length;
  const withdrawnCount = applications.filter((a) => a.status === 'withdrawn').length;

  // Upcoming interviews (future dates)
  const upcomingInterviews = interviews
    .filter((i) => i.status === 'scheduled')
    .sort((a, b) => new Date(a.interview_date).getTime() - new Date(b.interview_date).getTime());

  // Deadlines in next 14 days
  const upcomingDeadlines = applications
    .filter((a) => a.deadline && new Date(a.deadline) >= new Date())
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime());

  // Chart data for status breakdown
  const statusChartData = [
    { name: 'Applied', count: appliedCount, color: '#3b82f6' },
    { name: 'Shortlisted', count: shortlistedCount, color: '#8b5cf6' },
    { name: 'Interview', count: interviewCount, color: '#f59e0b' },
    { name: 'Offered', count: offeredCount, color: '#10b981' },
    { name: 'Rejected', count: rejectedCount, color: '#f43f5e' },
  ].filter((item) => item.count > 0);

  // Chart data for monthly applications
  const monthlyData = [
    { month: 'Jun', count: 1 },
    { month: 'Jul', count: 2 },
    { month: 'Aug', count: 3 },
    { month: 'Sep', count: applications.length },
    { month: 'Oct (Est)', count: applications.length + 2 },
  ];

  // Quick Action Handlers
  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJob.company_name || !newJob.role) return;

    addApplication({
      company_name: newJob.company_name,
      role: newJob.role,
      location: newJob.location,
      work_mode: newJob.work_mode,
      job_type: newJob.job_type,
      salary_currency: 'INR',
      salary_min: Number(newJob.salary_min),
      salary_max: Number(newJob.salary_max),
      salary_type: newJob.salary_type,
      required_skills: ['Java', 'SQL', 'DSA'],
      source: 'campus',
      application_date: new Date().toISOString().slice(0, 10),
      deadline: newJob.deadline || undefined,
      status: newJob.status,
      priority: newJob.priority,
      notes: newJob.notes,
    });

    toast({ title: 'Application Added', description: `${newJob.company_name} tracked.`, type: 'success' });
    setIsAddJobOpen(false);
  };

  const handleCreateInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInterview.company_name || !newInterview.interview_date) return;

    addInterview({
      company_name: newInterview.company_name,
      role: newInterview.role || 'Software Engineer',
      round_name: newInterview.round_name,
      round_type: newInterview.round_type,
      interview_date: newInterview.interview_date,
      meeting_link: newInterview.meeting_link || undefined,
      status: 'scheduled',
      preparation_notes: newInterview.preparation_notes || undefined,
    });

    toast({ title: 'Interview Scheduled', description: `${newInterview.company_name} round logged.`, type: 'success' });
    setIsAddInterviewOpen(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title) return;

    addTask({
      title: newTask.title,
      category: newTask.category,
      priority: newTask.priority,
      due_date: newTask.due_date,
      status: 'todo',
    });

    toast({ title: 'Task Created', description: newTask.title, type: 'success' });
    setIsAddTaskOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50/50 dark:bg-slate-950">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Greeting Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  Welcome back, {user.full_name.split(' ')[0]} 👋
                </h1>
                <Badge variant="default" className="text-[10px] uppercase font-bold py-0.5 px-2">
                  {user.role}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {user.college} • {user.degree} {user.branch} • Target CTC: ₹{user.target_ctc_lpa || 18} LPA
              </p>
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => setIsAddJobOpen(true)} className="gap-1.5 text-xs font-semibold shadow-sm">
                <Plus className="h-3.5 w-3.5" />
                <span>Add Job</span>
              </Button>
              <Button size="sm" variant="outline" onClick={() => setIsAddInterviewOpen(true)} className="gap-1.5 text-xs font-medium">
                <Calendar className="h-3.5 w-3.5" />
                <span>Schedule Round</span>
              </Button>
              <Button size="sm" variant="outline" onClick={() => setIsAddTaskOpen(true)} className="gap-1.5 text-xs font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </Button>
            </div>
          </div>

          {/* Metric Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {totalApps}
              </p>
              <span className="text-[10px] text-slate-400 mt-1 block">Tracked applications</span>
            </div>

            <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4 dark:border-blue-900/40 dark:bg-blue-950/20 shadow-sm">
              <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wider">Applied</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-blue-800 dark:text-blue-200 mt-1">
                {appliedCount}
              </p>
              <span className="text-[10px] text-blue-600/80 dark:text-blue-400/80 mt-1 block">Awaiting response</span>
            </div>

            <div className="rounded-xl border border-purple-200/80 bg-purple-50/40 p-4 dark:border-purple-900/40 dark:bg-purple-950/20 shadow-sm">
              <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wider">Shortlisted</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-purple-800 dark:text-purple-200 mt-1">
                {shortlistedCount}
              </p>
              <span className="text-[10px] text-purple-600/80 dark:text-purple-400/80 mt-1 block">Cleared OA / Cutoff</span>
            </div>

            <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-900/40 dark:bg-amber-950/20 shadow-sm">
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wider">Interviews</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-800 dark:text-amber-200 mt-1">
                {interviewCount}
              </p>
              <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80 mt-1 block">Active interview loops</span>
            </div>

            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20 shadow-sm">
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">Offered</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800 dark:text-emerald-200 mt-1">
                {offeredCount}
              </p>
              <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 mt-1 block">Offers secured 🎉</span>
            </div>

            <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-4 dark:border-rose-900/40 dark:bg-rose-950/20 shadow-sm">
              <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 uppercase tracking-wider">Rejected</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-rose-800 dark:text-rose-200 mt-1">
                {rejectedCount}
              </p>
              <span className="text-[10px] text-rose-600/80 dark:text-rose-400/80 mt-1 block">Not selected</span>
            </div>
          </div>

          {/* Grid: Charts & Upcoming Interviews */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visual Analytics Card */}
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-base">Application Velocity & Funnel</CardTitle>
                  <CardDescription>Monthly applications submitted and current status distribution</CardDescription>
                </div>
                <Link href="/applications" className="text-xs text-indigo-600 font-semibold hover:underline">
                  Manage Ledger →
                </Link>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  {/* Bar Chart */}
                  <div className="h-52 w-full">
                    <p className="text-[11px] font-semibold text-slate-400 text-center mb-1">
                      Monthly Applications Submitted
                    </p>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            borderRadius: '8px',
                            border: 'none',
                            color: '#fff',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Status Breakdown Bar List */}
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold text-slate-400 mb-2">
                      Active Status Distribution
                    </p>
                    {statusChartData.map((item) => {
                      const pct = totalApps > 0 ? Math.round((item.count / totalApps) * 100) : 0;
                      return (
                        <div key={item.name} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {item.name}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, backgroundColor: item.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Interviews & Countdown Widget */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-base flex items-center space-x-1.5">
                    <Calendar className="h-4 w-4 text-indigo-600" />
                    <span>Upcoming Interviews</span>
                  </CardTitle>
                  <CardDescription>Scheduled rounds & meet links</CardDescription>
                </div>
                <Link href="/interviews" className="text-xs text-indigo-600 font-semibold hover:underline">
                  View All
                </Link>
              </CardHeader>
              <CardContent className="pt-2 divide-y divide-slate-100 dark:divide-slate-800">
                {upcomingInterviews.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No upcoming rounds scheduled. Keep applying!
                  </div>
                ) : (
                  upcomingInterviews.map((intv) => (
                    <div key={intv.id} className="py-3 space-y-1.5 first:pt-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {intv.company_name}
                        </span>
                        <Badge variant="warning" className="text-[10px]">
                          {intv.round_type}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{intv.round_name}</p>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                          {formatDateTimeIST(intv.interview_date)}
                        </span>
                        {intv.meeting_link && (
                          <a
                            href={intv.meeting_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-xs text-indigo-600 font-semibold hover:underline"
                          >
                            <span>Join Meet</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Grid: Study Tasks & Recent Applications */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Placement Tasks & Roadmap Planner */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-base flex items-center space-x-1.5">
                    <Target className="h-4 w-4 text-emerald-600" />
                    <span>Placement Preparation Tasks</span>
                  </CardTitle>
                  <CardDescription>Daily goals & roadmap milestones</CardDescription>
                </div>
                <Link href="/roadmap" className="text-xs text-indigo-600 font-semibold hover:underline">
                  Full Roadmap →
                </Link>
              </CardHeader>
              <CardContent className="pt-2 divide-y divide-slate-100 dark:divide-slate-800">
                {studyTasks.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => toggleTaskStatus(task.id)}
                    className="py-3 flex items-start space-x-3 cursor-pointer group"
                  >
                    <div
                      className={`h-4 w-4 rounded border mt-0.5 flex items-center justify-center transition-colors ${
                        task.status === 'completed'
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 group-hover:border-indigo-600'
                      }`}
                    >
                      {task.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`text-xs font-medium ${
                          task.status === 'completed'
                            ? 'line-through text-slate-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          {task.category}
                        </span>
                        <span className="text-[10px] text-slate-400">•</span>
                        <span className="text-[10px] text-slate-500">
                          Due: {formatDateIndian(task.due_date)}
                        </span>
                      </div>
                    </div>
                    <Badge variant={task.priority === 'high' ? 'destructive' : 'secondary'} className="text-[9px]">
                      {task.priority}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Upcoming Deadlines & Drive Reminders */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-base flex items-center space-x-1.5">
                    <Clock className="h-4 w-4 text-rose-600" />
                    <span>Application Deadlines</span>
                  </CardTitle>
                  <CardDescription>Don&apos;t miss pending campus cutoff windows</CardDescription>
                </div>
                <Link href="/applications" className="text-xs text-indigo-600 font-semibold hover:underline">
                  Applications →
                </Link>
              </CardHeader>
              <CardContent className="pt-2 divide-y divide-slate-100 dark:divide-slate-800">
                {upcomingDeadlines.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No urgent application deadlines approaching.
                  </div>
                ) : (
                  upcomingDeadlines.slice(0, 4).map((app) => (
                    <div key={app.id} className="py-3 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {app.company_name} — {app.role}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {formatINR(app.salary_min, app.salary_type)} • {app.location}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                          {formatDateIndian(app.deadline)}
                        </span>
                        <span className="block text-[10px] text-slate-400">Final date</span>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Quick Add Job Dialog */}
      <Dialog open={isAddJobOpen} onOpenChange={setIsAddJobOpen}>
        <DialogHeader>
          <DialogTitle>Track New Job Application</DialogTitle>
          <DialogDescription>
            Log an off-campus or campus drive application with INR salary and eligibility.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateJob} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <Input
                required
                value={newJob.company_name}
                onChange={(e) => setNewJob({ ...newJob, company_name: e.target.value })}
                placeholder="e.g. Google India"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Role / Designation *</label>
              <Input
                required
                value={newJob.role}
                onChange={(e) => setNewJob({ ...newJob, role: e.target.value })}
                placeholder="Software Engineer"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Salary (LPA) Min</label>
              <Input
                type="number"
                value={newJob.salary_min}
                onChange={(e) => setNewJob({ ...newJob, salary_min: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Salary (LPA) Max</label>
              <Input
                type="number"
                value={newJob.salary_max}
                onChange={(e) => setNewJob({ ...newJob, salary_max: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Status</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={newJob.status}
                onChange={(e) => setNewJob({ ...newJob, status: e.target.value as any })}
              >
                <option value="saved">Saved</option>
                <option value="applied">Applied</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview</option>
                <option value="offered">Offered</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Location</label>
              <Input
                value={newJob.location}
                onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                placeholder="Bengaluru / Hyderabad / Remote"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Deadline</label>
              <Input
                type="date"
                value={newJob.deadline}
                onChange={(e) => setNewJob({ ...newJob, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Notes / Prep Checklist</label>
            <Textarea
              rows={2}
              value={newJob.notes}
              onChange={(e) => setNewJob({ ...newJob, notes: e.target.value })}
              placeholder="Referral via alumni, resume v2 submitted..."
            />
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsAddJobOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Application</Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Quick Schedule Interview Dialog */}
      <Dialog open={isAddInterviewOpen} onOpenChange={setIsAddInterviewOpen}>
        <DialogHeader>
          <DialogTitle>Schedule Interview Round</DialogTitle>
          <DialogDescription>
            Log upcoming technical, managerial, or HR interview rounds with meeting link.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateInterview} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <Input
                required
                value={newInterview.company_name}
                onChange={(e) => setNewInterview({ ...newInterview, company_name: e.target.value })}
                placeholder="e.g. Swiggy"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Round Title *</label>
              <Input
                required
                value={newInterview.round_name}
                onChange={(e) => setNewInterview({ ...newInterview, round_name: e.target.value })}
                placeholder="Technical Round 1 (Problem Solving)"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Date & Time *</label>
              <Input
                required
                type="datetime-local"
                value={newInterview.interview_date}
                onChange={(e) => setNewInterview({ ...newInterview, interview_date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Meeting URL</label>
              <Input
                type="url"
                value={newInterview.meeting_link}
                onChange={(e) => setNewInterview({ ...newInterview, meeting_link: e.target.value })}
                placeholder="https://meet.google.com/xyz"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsAddInterviewOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Interview</Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Quick Add Task Dialog */}
      <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
        <DialogHeader>
          <DialogTitle>Add Preparation Task</DialogTitle>
          <DialogDescription>
            Schedule a preparation goal for your placement timeline.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateTask} className="space-y-4 py-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Task Title *</label>
            <Input
              required
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="e.g. Solve 10 Binary Tree problems on LeetCode"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={newTask.category}
                onChange={(e) => setNewTask({ ...newTask, category: e.target.value as any })}
              >
                <option value="dsa">DSA & Coding</option>
                <option value="aptitude">Quantitative & Aptitude</option>
                <option value="core_cs">Core CS (OS, DBMS, CN)</option>
                <option value="resume">Resume Polishing</option>
                <option value="mock_interview">Mock Interview</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Due Date</label>
              <Input
                type="date"
                value={newTask.due_date}
                onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsAddTaskOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Task</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
