'use client';

import React, { useState, useMemo } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Calendar,
  Building,
  MapPin,
  ExternalLink,
  Trash2,
  Edit,
  Clock,
  LayoutGrid,
  Table as TableIcon,
  Kanban,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  ArrowUpDown,
  History,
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
import {
  formatINR,
  formatDateIndian,
  formatDateTimeIST,
  getStatusBadgeStyle,
  getPriorityBadgeStyle,
  exportApplicationsToCSV,
} from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { JobApplication, ApplicationStatus, PriorityLevel, WorkMode, JobType } from '@/lib/types';

export default function ApplicationsPage() {
  const {
    applications,
    resumes,
    addApplication,
    updateApplication,
    deleteApplication,
  } = usePlacementStore();

  const { toast } = useToast();

  // View state: 'table' | 'cards' | 'kanban'
  const [viewMode, setViewMode] = useState<'table' | 'cards' | 'kanban'>('kanban');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [workModeFilter, setWorkModeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'ctc' | 'company'>('date');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<JobApplication | null>(null);
  const [viewingApp, setViewingApp] = useState<JobApplication | null>(null);
  const [deletingAppId, setDeletingAppId] = useState<string | null>(null);

  // CSV Import state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [csvPreviewData, setCsvPreviewData] = useState<any[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);

  // Add/Edit Form State
  const [formData, setFormData] = useState({
    company_name: '',
    role: '',
    job_description: '',
    application_url: '',
    location: 'Bengaluru',
    work_mode: 'hybrid' as WorkMode,
    job_type: 'fulltime' as JobType,
    salary_min: 16,
    salary_max: 22,
    salary_type: 'LPA' as 'LPA' | 'per_month',
    eligibility_cgpa: 7.0,
    required_skills: 'Java, Python, DSA, SQL',
    source: 'campus' as JobApplication['source'],
    deadline: '',
    status: 'applied' as ApplicationStatus,
    priority: 'medium' as PriorityLevel,
    notes: '',
    recruiter_name: '',
    recruiter_email: '',
    recruiter_phone: '',
    follow_up_date: '',
    resume_version_id: resumes[0]?.id || '',
  });

  // Filtered & Sorted Applications
  const filteredApps = useMemo(() => {
    return applications
      .filter((app) => {
        const matchesSearch =
          app.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.location.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || app.priority === priorityFilter;
        const matchesWorkMode = workModeFilter === 'all' || app.work_mode === workModeFilter;

        return matchesSearch && matchesStatus && matchesPriority && matchesWorkMode;
      })
      .sort((a, b) => {
        if (sortBy === 'date') {
          return new Date(b.application_date).getTime() - new Date(a.application_date).getTime();
        }
        if (sortBy === 'ctc') {
          return (b.salary_max || 0) - (a.salary_max || 0);
        }
        return a.company_name.localeCompare(b.company_name);
      });
  }, [applications, searchQuery, statusFilter, priorityFilter, workModeFilter, sortBy]);

  // Form Submit (Add or Edit)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.company_name || !formData.role) {
      toast({ title: 'Company and Role are required', type: 'error' });
      return;
    }

    const skills = formData.required_skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingApp) {
      updateApplication(editingApp.id, {
        company_name: formData.company_name,
        role: formData.role,
        job_description: formData.job_description,
        application_url: formData.application_url,
        location: formData.location,
        work_mode: formData.work_mode,
        job_type: formData.job_type,
        salary_min: Number(formData.salary_min),
        salary_max: Number(formData.salary_max),
        salary_type: formData.salary_type,
        eligibility_cgpa: Number(formData.eligibility_cgpa),
        required_skills: skills,
        deadline: formData.deadline || undefined,
        status: formData.status,
        priority: formData.priority,
        notes: formData.notes,
        recruiter_name: formData.recruiter_name,
        recruiter_email: formData.recruiter_email,
        recruiter_phone: formData.recruiter_phone,
        follow_up_date: formData.follow_up_date || undefined,
        resume_version_id: formData.resume_version_id || undefined,
      });
      toast({ title: 'Application Updated', description: formData.company_name, type: 'success' });
      setEditingApp(null);
    } else {
      // Check duplicate
      const duplicate = applications.find(
        (a) =>
          a.company_name.toLowerCase() === formData.company_name.toLowerCase() &&
          a.role.toLowerCase() === formData.role.toLowerCase()
      );
      if (duplicate) {
        if (!confirm(`An application for ${formData.company_name} (${formData.role}) already exists. Add anyway?`)) {
          return;
        }
      }

      addApplication({
        company_name: formData.company_name,
        role: formData.role,
        job_description: formData.job_description,
        application_url: formData.application_url,
        location: formData.location,
        work_mode: formData.work_mode,
        job_type: formData.job_type,
        salary_currency: 'INR',
        salary_min: Number(formData.salary_min),
        salary_max: Number(formData.salary_max),
        salary_type: formData.salary_type,
        eligibility_cgpa: Number(formData.eligibility_cgpa),
        required_skills: skills,
        source: formData.source,
        application_date: new Date().toISOString().slice(0, 10),
        deadline: formData.deadline || undefined,
        status: formData.status,
        priority: formData.priority,
        notes: formData.notes,
        recruiter_name: formData.recruiter_name,
        recruiter_email: formData.recruiter_email,
        recruiter_phone: formData.recruiter_phone,
        follow_up_date: formData.follow_up_date || undefined,
        resume_version_id: formData.resume_version_id || undefined,
      });

      toast({ title: 'Application Tracked', description: formData.company_name, type: 'success' });
      setIsAddModalOpen(false);
    }
  };

  const openEditModal = (app: JobApplication) => {
    setEditingApp(app);
    setFormData({
      company_name: app.company_name,
      role: app.role,
      job_description: app.job_description || '',
      application_url: app.application_url || '',
      location: app.location,
      work_mode: app.work_mode,
      job_type: app.job_type,
      salary_min: app.salary_min || 0,
      salary_max: app.salary_max || 0,
      salary_type: app.salary_type || 'LPA',
      eligibility_cgpa: app.eligibility_cgpa || 7.0,
      required_skills: app.required_skills?.join(', ') || '',
      source: app.source,
      deadline: app.deadline || '',
      status: app.status,
      priority: app.priority,
      notes: app.notes || '',
      recruiter_name: app.recruiter_name || '',
      recruiter_email: app.recruiter_email || '',
      recruiter_phone: app.recruiter_phone || '',
      follow_up_date: app.follow_up_date || '',
      resume_version_id: app.resume_version_id || '',
    });
  };

  const openAddModal = () => {
    setEditingApp(null);
    setFormData({
      company_name: '',
      role: '',
      job_description: '',
      application_url: '',
      location: 'Bengaluru',
      work_mode: 'hybrid',
      job_type: 'fulltime',
      salary_min: 15,
      salary_max: 20,
      salary_type: 'LPA',
      eligibility_cgpa: 7.0,
      required_skills: 'Java, Python, DSA, SQL',
      source: 'campus',
      deadline: '',
      status: 'applied',
      priority: 'medium',
      notes: '',
      recruiter_name: '',
      recruiter_email: '',
      recruiter_phone: '',
      follow_up_date: '',
      resume_version_id: resumes[0]?.id || '',
    });
    setIsAddModalOpen(true);
  };

  const handleStatusChange = (appId: string, newStatus: ApplicationStatus) => {
    updateApplication(appId, { status: newStatus });
    toast({ title: 'Status Updated', description: `Moved to ${newStatus}`, type: 'success' });
  };

  const handleDelete = () => {
    if (!deletingAppId) return;
    deleteApplication(deletingAppId);
    toast({ title: 'Application Removed', type: 'info' });
    setDeletingAppId(null);
    if (viewingApp?.id === deletingAppId) setViewingApp(null);
  };

  // CSV Import parser & validator
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setCsvErrors(['The uploaded CSV is empty or missing data rows.']);
        return;
      }

      const rows: any[] = [];
      const errors: string[] = [];

      // Assume comma separated
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map((p) => p.replace(/^"|"$/g, '').trim());
        const company = parts[0];
        const role = parts[1];
        const status = (parts[2] || 'applied').toLowerCase();

        if (!company) {
          errors.push(`Row ${i + 1}: Missing Company name`);
          continue;
        }
        if (!role) {
          errors.push(`Row ${i + 1}: Missing Role title`);
          continue;
        }

        rows.push({
          company_name: company,
          role,
          status: ['saved', 'applied', 'shortlisted', 'interview', 'offered', 'rejected'].includes(status)
            ? status
            : 'applied',
          location: parts[7] || 'India',
          notes: parts[12] || 'Imported via CSV',
        });
      }

      setCsvPreviewData(rows);
      setCsvErrors(errors);
      setIsImportModalOpen(true);
    };
    reader.readAsText(file);
  };

  const commitCSVImport = () => {
    csvPreviewData.forEach((row) => {
      addApplication({
        company_name: row.company_name,
        role: row.role,
        status: row.status,
        location: row.location,
        work_mode: 'onsite',
        job_type: 'fulltime',
        salary_currency: 'INR',
        salary_type: 'LPA',
        required_skills: ['General Tech'],
        source: 'campus',
        application_date: new Date().toISOString().slice(0, 10),
        priority: 'medium',
        notes: row.notes,
      });
    });

    toast({
      title: 'Import Successful',
      description: `Imported ${csvPreviewData.length} applications.`,
      type: 'success',
    });
    setIsImportModalOpen(false);
    setCsvPreviewData([]);
  };

  const kanbanColumns: { id: ApplicationStatus; label: string; color: string }[] = [
    { id: 'saved', label: 'Saved', color: 'border-slate-300' },
    { id: 'applied', label: 'Applied', color: 'border-blue-400' },
    { id: 'shortlisted', label: 'Shortlisted', color: 'border-purple-400' },
    { id: 'interview', label: 'Interview', color: 'border-amber-400' },
    { id: 'offered', label: 'Offered', color: 'border-emerald-400' },
    { id: 'rejected', label: 'Rejected', color: 'border-rose-400' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50/50 dark:bg-slate-950">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Top Bar: Title & Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
                <span>Job & Internship Tracker</span>
                <Badge variant="secondary" className="text-xs">
                  {applications.length} Applications
                </Badge>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Manage all your campus drives, referral submissions, and off-campus applications.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* CSV Export */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  exportApplicationsToCSV(applications);
                  toast({ title: 'CSV Downloaded', type: 'success' });
                }}
                className="gap-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </Button>

              {/* CSV Import */}
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleCSVUpload}
                />
                <span className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 gap-1.5 shadow-sm">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import CSV</span>
                </span>
              </label>

              {/* Add Application */}
              <Button size="sm" onClick={openAddModal} className="gap-1.5 text-xs font-semibold shadow-sm">
                <Plus className="h-3.5 w-3.5" />
                <span>Track Application</span>
              </Button>
            </div>
          </div>

          {/* Search, Filters, and View Toggles */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                placeholder="Search company, role, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>

            {/* Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
              >
                <option value="all">All Statuses</option>
                <option value="saved">Saved</option>
                <option value="applied">Applied</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview</option>
                <option value="offered">Offered</option>
                <option value="rejected">Rejected</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
              >
                <option value="date">Sort: Date Applied</option>
                <option value="ctc">Sort: Highest CTC</option>
                <option value="company">Sort: Company Name</option>
              </select>

              {/* View Switcher buttons */}
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-800">
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`p-1.5 rounded-md text-xs transition-colors ${
                    viewMode === 'kanban'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Kanban Board View"
                >
                  <Kanban className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-1.5 rounded-md text-xs transition-colors ${
                    viewMode === 'table'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Table View"
                >
                  <TableIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`p-1.5 rounded-md text-xs transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Card Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* VIEW 1: KANBAN BOARD */}
          {viewMode === 'kanban' && (
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3.5 overflow-x-auto pb-4 items-start">
              {kanbanColumns.map((col) => {
                const colApps = filteredApps.filter((a) => a.status === col.id);

                return (
                  <div
                    key={col.id}
                    className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-100/50 dark:border-slate-800 dark:bg-slate-900/40 p-3 min-w-[210px]"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200/60 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {col.label}
                      </span>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 shadow-sm">
                        {colApps.length}
                      </span>
                    </div>

                    {/* Column Cards */}
                    <div className="space-y-2.5 min-h-[300px]">
                      {colApps.length === 0 ? (
                        <div className="h-28 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center text-[11px] text-slate-400">
                          Empty
                        </div>
                      ) : (
                        colApps.map((app) => {
                          const priorityStyle = getPriorityBadgeStyle(app.priority);

                          return (
                            <div
                              key={app.id}
                              onClick={() => setViewingApp(app)}
                              className="group cursor-pointer rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm hover:shadow-md hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600 transition-all space-y-2"
                            >
                              <div className="flex items-start justify-between">
                                <span className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                                  {app.company_name}
                                </span>
                                <span className={`inline-block h-2 w-2 rounded-full ${priorityStyle.dot}`} />
                              </div>

                              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium line-clamp-1">
                                {app.role}
                              </p>

                              <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                                <span>{formatINR(app.salary_min, app.salary_type)}</span>
                                <span className="text-slate-400">{formatDateIndian(app.application_date)}</span>
                              </div>

                              {/* Quick Move Select */}
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="pt-1 flex items-center justify-between"
                              >
                                <span className="text-[10px] text-slate-400">Move:</span>
                                <select
                                  value={app.status}
                                  onChange={(e) => handleStatusChange(app.id, e.target.value as any)}
                                  className="h-6 rounded bg-slate-50 px-1 text-[10px] border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                                >
                                  {kanbanColumns.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW 2: TABLE VIEW */}
          {viewMode === 'table' && (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-4">Company & Role</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Priority</th>
                      <th className="py-3 px-3">Location & Mode</th>
                      <th className="py-3 px-3">CTC / Stipend</th>
                      <th className="py-3 px-3">Date Applied</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredApps.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          No matching applications found.
                        </td>
                      </tr>
                    ) : (
                      filteredApps.map((app) => {
                        const statusStyle = getStatusBadgeStyle(app.status);
                        const priorityStyle = getPriorityBadgeStyle(app.priority);

                        return (
                          <tr
                            key={app.id}
                            onClick={() => setViewingApp(app)}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                          >
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 dark:text-white block">
                                {app.company_name}
                              </span>
                              <span className="text-slate-500 text-[11px]">{app.role}</span>
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                              >
                                {statusStyle.label}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="inline-flex items-center space-x-1.5">
                                <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
                                <span className="capitalize">{app.priority}</span>
                              </span>
                            </td>
                            <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                              <span>{app.location}</span>
                              <span className="block text-[10px] text-slate-400 capitalize">{app.work_mode}</span>
                            </td>
                            <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                              {formatINR(app.salary_min, app.salary_type)}
                            </td>
                            <td className="py-3 px-3 text-slate-500">
                              {formatDateIndian(app.application_date)}
                            </td>
                            <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end space-x-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openEditModal(app)}
                                  className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setDeletingAppId(app.id)}
                                  className="h-7 w-7 text-slate-500 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* VIEW 3: CARD GRID VIEW */}
          {viewMode === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredApps.map((app) => {
                const statusStyle = getStatusBadgeStyle(app.status);
                const priorityStyle = getPriorityBadgeStyle(app.priority);

                return (
                  <Card
                    key={app.id}
                    onClick={() => setViewingApp(app)}
                    className="p-5 cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-bold text-base text-slate-900 dark:text-white">
                          {app.company_name}
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                          {app.role}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                      >
                        {statusStyle.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 border-y border-slate-100 dark:border-slate-800 py-2.5">
                      <div>
                        <span className="text-[10px] text-slate-400 block">CTC / Stipend</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {formatINR(app.salary_min, app.salary_type)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Location</span>
                        <span>{app.location} ({app.work_mode})</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[11px] text-slate-400">
                        Applied {formatDateIndian(app.application_date)}
                      </span>
                      <span className="inline-flex items-center space-x-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
                        <span className="capitalize">{app.priority}</span>
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Modal */}
      <Dialog
        open={isAddModalOpen || editingApp !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddModalOpen(false);
            setEditingApp(null);
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {editingApp ? `Edit Application: ${editingApp.company_name}` : 'Track New Application'}
          </DialogTitle>
          <DialogDescription>
            Record company details, salary, deadlines, and recruiter contact info.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4 py-2 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <Input
                required
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                placeholder="Google / TCS / Razorpay"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Role / Position *</label>
              <Input
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="Software Engineer I"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Current Status</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="saved">Saved</option>
                <option value="applied">Applied</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview</option>
                <option value="offered">Offered</option>
                <option value="rejected">Rejected</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Priority Level</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Work Mode</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={formData.work_mode}
                onChange={(e) => setFormData({ ...formData, work_mode: e.target.value as any })}
              >
                <option value="hybrid">Hybrid</option>
                <option value="onsite">Onsite</option>
                <option value="remote">Remote</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Salary Min</label>
              <Input
                type="number"
                value={formData.salary_min}
                onChange={(e) => setFormData({ ...formData, salary_min: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Salary Max</label>
              <Input
                type="number"
                value={formData.salary_max}
                onChange={(e) => setFormData({ ...formData, salary_max: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Unit</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={formData.salary_type}
                onChange={(e) => setFormData({ ...formData, salary_type: e.target.value as any })}
              >
                <option value="LPA">LPA (₹ Lakhs/yr)</option>
                <option value="per_month">₹ / Month (Stipend)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Location</label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Bengaluru / Hyderabad / Pune"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Deadline</label>
              <Input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Recruiter Contact Name</label>
              <Input
                value={formData.recruiter_name}
                onChange={(e) => setFormData({ ...formData, recruiter_name: e.target.value })}
                placeholder="Ananya Deshmukh"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Recruiter Email</label>
              <Input
                type="email"
                value={formData.recruiter_email}
                onChange={(e) => setFormData({ ...formData, recruiter_email: e.target.value })}
                placeholder="recruiter@company.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Notes / Prep Checklist</label>
            <Textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Referral notes, OA passing marks, next follow up date..."
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingApp(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingApp ? 'Save Changes' : 'Track Application'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Application Details Drawer Dialog */}
      <Dialog open={viewingApp !== null} onOpenChange={() => setViewingApp(null)}>
        {viewingApp && (
          <div>
            <DialogHeader>
              <div className="flex items-center justify-between pr-6">
                <div>
                  <DialogTitle className="text-xl">{viewingApp.company_name}</DialogTitle>
                  <p className="text-xs text-slate-500 mt-1">{viewingApp.role}</p>
                </div>
                <Badge variant={viewingApp.priority === 'high' ? 'destructive' : 'secondary'}>
                  {viewingApp.priority} Priority
                </Badge>
              </div>
            </DialogHeader>

            <div className="space-y-5 py-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-400 block text-[10px]">CTC / Stipend</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {formatINR(viewingApp.salary_min, viewingApp.salary_type)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Location & Mode</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {viewingApp.location} ({viewingApp.work_mode})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Date Applied</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {formatDateIndian(viewingApp.application_date)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Deadline</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {formatDateIndian(viewingApp.deadline)}
                  </span>
                </div>
              </div>

              {viewingApp.recruiter_name && (
                <div className="border-t pt-3 dark:border-slate-800 space-y-1">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Recruiter Details</span>
                  <p className="text-slate-600 dark:text-slate-400">
                    {viewingApp.recruiter_name} ({viewingApp.recruiter_email || 'No email'})
                  </p>
                </div>
              )}

              {/* Status History Audit Trail */}
              <div className="border-t pt-3 dark:border-slate-800 space-y-2">
                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                  <History className="h-3.5 w-3.5" />
                  <span>Status History Timeline</span>
                </span>
                <div className="space-y-2 pl-2 border-l-2 border-indigo-200 dark:border-indigo-800">
                  {viewingApp.status_history.map((sh) => (
                    <div key={sh.id} className="relative pl-3 space-y-0.5">
                      <div className="absolute -left-[13px] top-1 h-2 w-2 rounded-full bg-indigo-600" />
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                          {sh.status}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {formatDateTimeIST(sh.changed_at)}
                        </span>
                      </div>
                      {sh.notes && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{sh.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="flex justify-between sm:justify-between">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeletingAppId(viewingApp.id)}
              >
                Delete
              </Button>
              <div className="space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    openEditModal(viewingApp);
                    setViewingApp(null);
                  }}
                >
                  Edit Application
                </Button>
                <Button size="sm" onClick={() => setViewingApp(null)}>
                  Close
                </Button>
              </div>
            </DialogFooter>
          </div>
        )}
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deletingAppId !== null} onOpenChange={() => setDeletingAppId(null)}>
        <DialogHeader>
          <DialogTitle>Confirm Deletion</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this tracked application? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeletingAppId(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Delete Application
          </Button>
        </DialogFooter>
      </Dialog>

      {/* CSV Import Preview Modal */}
      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
        <DialogHeader>
          <DialogTitle>Preview & Confirm CSV Import</DialogTitle>
          <DialogDescription>
            Validate parsed application records before committing to your database.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          {csvErrors.length > 0 && (
            <div className="rounded-lg bg-rose-50 p-3 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 space-y-1">
              <span className="font-bold">Validation Warnings:</span>
              <ul className="list-disc pl-4 text-[11px]">
                {csvErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="max-h-56 overflow-y-auto border rounded-lg divide-y text-xs dark:border-slate-800">
            {csvPreviewData.map((row, i) => (
              <div key={i} className="p-2 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {row.company_name}
                  </span>
                  <span className="text-slate-500 block text-[11px]">{row.role}</span>
                </div>
                <Badge variant="outline" className="capitalize text-[10px]">
                  {row.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsImportModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={commitCSVImport} disabled={csvPreviewData.length === 0}>
            Import {csvPreviewData.length} Applications
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
