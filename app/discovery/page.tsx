'use client';

import React, { useState } from 'react';
import {
  Compass,
  Search,
  Bookmark,
  BookmarkCheck,
  Building2,
  MapPin,
  Calendar,
  ExternalLink,
  Plus,
  CheckCircle2,
  Sparkles,
  Info,
  Filter,
} from 'lucide-react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { usePlacementStore } from '@/lib/store';
import { formatDateIndian } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { JobListing, WorkMode, JobType } from '@/lib/types';

export default function JobDiscoveryPage() {
  const {
    discoveryJobs,
    savedJobIds,
    convertJobToApplication,
  } = usePlacementStore();

  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [localSavedIds, setLocalSavedIds] = useState<string[]>(savedJobIds);
  const [isAddJobOpen, setIsAddJobOpen] = useState(false);
  const [isAdapterModalOpen, setIsAdapterModalOpen] = useState(false);

  // Manual job form
  const [manualJob, setManualJob] = useState({
    company_name: '',
    role: '',
    description: '',
    location: 'Bengaluru (Hybrid)',
    work_mode: 'hybrid' as WorkMode,
    job_type: 'fulltime' as JobType,
    salary_range: '₹18 - 22 LPA',
    eligibility: 'B.Tech/BE in CSE/IT (Min 7.0 CGPA)',
    skills: 'Java, Spring Boot, React, SQL',
    deadline: '',
    application_url: '',
    source: 'Campus Referral',
  });

  const toggleBookmark = (id: string) => {
    if (localSavedIds.includes(id)) {
      setLocalSavedIds(localSavedIds.filter((item) => item !== id));
      toast({ title: 'Bookmark removed', type: 'info' });
    } else {
      setLocalSavedIds([...localSavedIds, id]);
      toast({ title: 'Saved to Bookmarks', type: 'success' });
    }
  };

  const handleConvert = async (job: JobListing) => {
    const res = await convertJobToApplication(job.id);
    if (res?.success) {
      toast({
        title: 'Application Created!',
        description: `${job.company_name} - ${job.role} added to your Job Tracker.`,
        type: 'success',
      });
    } else {
      toast({
        title: 'Already in Tracker',
        description: res?.message || 'This application already exists in your ledger.',
        type: 'info',
      });
    }
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = manualJob.skills.split(',').map((s) => s.trim()).filter(Boolean);

    discoveryJobs.unshift({
      id: `manual-${Date.now()}`,
      company_name: manualJob.company_name,
      role: manualJob.role,
      description: manualJob.description,
      location: manualJob.location,
      work_mode: manualJob.work_mode,
      job_type: manualJob.job_type,
      salary_range: manualJob.salary_range,
      eligibility: manualJob.eligibility,
      skills,
      deadline: manualJob.deadline || new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10),
      application_url: manualJob.application_url || 'https://careers.google.com',
      is_verified: false,
      source: manualJob.source,
      posted_at: new Date().toISOString().slice(0, 10),
    });

    toast({ title: 'Opportunity Logged', description: manualJob.company_name, type: 'success' });
    setIsAddJobOpen(false);
  };

  const filteredListings = discoveryJobs.filter((job) => {
    const matchesSearch =
      job.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesMode = workModeFilter === 'all' || job.work_mode === workModeFilter;
    const matchesSaved = !savedOnly || localSavedIds.includes(job.id);

    return matchesSearch && matchesMode && matchesSaved;
  });

  return (
    <div className="min-h-screen flex bg-slate-50/50 dark:bg-slate-950">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
                <span>Job & Internship Discovery</span>
                <Badge variant="secondary" className="text-xs">
                  {discoveryJobs.length} Opportunities
                </Badge>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Curated fresher job postings with 1-click conversion to your tracking ledger.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAdapterModalOpen(true)}
                className="gap-1.5 text-xs text-slate-600 dark:text-slate-300"
              >
                <Info className="h-3.5 w-3.5 text-indigo-600" />
                <span>Adapter Status</span>
              </Button>

              <Button size="sm" onClick={() => setIsAddJobOpen(true)} className="gap-1.5 text-xs font-semibold">
                <Plus className="h-3.5 w-3.5" />
                <span>Post Opportunity</span>
              </Button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                placeholder="Search by role, company, or tech stack (e.g. Java, React, Go)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <select
                value={workModeFilter}
                onChange={(e) => setWorkModeFilter(e.target.value)}
                className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
              >
                <option value="all">All Modes</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">Onsite</option>
                <option value="remote">Remote</option>
              </select>

              <Button
                variant={savedOnly ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSavedOnly(!savedOnly)}
                className="h-8 text-xs gap-1.5"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Bookmarked ({localSavedIds.length})</span>
              </Button>
            </div>
          </div>

          {/* Listings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredListings.length === 0 ? (
              <div className="col-span-2 py-16 text-center text-xs text-slate-400">
                No matching opportunities found. Try adjusting your search query.
              </div>
            ) : (
              filteredListings.map((job) => {
                const isBookmarked = localSavedIds.includes(job.id);

                return (
                  <Card
                    key={job.id}
                    className="p-5 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-800 transition-all space-y-4"
                  >
                    <div className="space-y-3">
                      {/* Top Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-base text-slate-900 dark:text-white">
                              {job.company_name}
                            </span>
                            {job.is_verified ? (
                              <Badge variant="success" className="text-[9px] py-0">
                                Verified
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-[9px] py-0">
                                Demo Listing
                              </Badge>
                            )}
                          </div>
                          <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                            {job.role}
                          </h3>
                        </div>

                        <button
                          onClick={() => toggleBookmark(job.id)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          title={isBookmarked ? 'Remove bookmark' : 'Bookmark this opportunity'}
                        >
                          {isBookmarked ? (
                            <BookmarkCheck className="h-5 w-5 text-indigo-600 fill-indigo-600 dark:text-indigo-400 dark:fill-indigo-400" />
                          ) : (
                            <Bookmark className="h-5 w-5" />
                          )}
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {job.description}
                      </p>

                      {/* Details row */}
                      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg text-slate-600 dark:text-slate-300">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Package / Stipend</span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {job.salary_range}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Location</span>
                          <span>{job.location}</span>
                        </div>
                      </div>

                      {/* Eligibility & Skills */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center space-x-1.5 text-slate-500">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          <span className="text-[11px]">{job.eligibility}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {job.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-slate-400">
                        Deadline: {formatDateIndian(job.deadline)}
                      </span>
                      <div className="flex items-center space-x-2">
                        <a
                          href={job.application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 text-slate-500 hover:text-indigo-600 text-xs font-medium"
                        >
                          <span>Portal</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <Button
                          size="sm"
                          onClick={() => handleConvert(job)}
                          className="h-7 text-xs font-semibold gap-1"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Track This</span>
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </main>
      </div>

      {/* Adapter Architecture Documentation Modal */}
      <Dialog open={isAdapterModalOpen} onOpenChange={setIsAdapterModalOpen}>
        <DialogHeader>
          <DialogTitle>Job Discovery Adapter Architecture</DialogTitle>
          <DialogDescription>
            Engineered with a clean modular adapter to consume official external job APIs.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-indigo-900 dark:bg-indigo-950/20 space-y-1">
            <span className="font-bold text-indigo-900 dark:text-indigo-200">
              Zero Unauthorized Scraping Policy:
            </span>
            <p className="text-[11px] text-indigo-800 dark:text-indigo-300">
              PlacementPilot strictly honors platform policies and API terms of service. It never performs illicit web scraping or invents unverified opportunities.
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="font-bold text-slate-900 dark:text-white">Active Adapter Status:</span>
            <p>
              Current Mode: <Badge variant="secondary" className="text-[10px]">Verified Campus & Manual Aggregator</Badge>
            </p>
            <p className="text-[11px] text-slate-500">
              External enterprise feeds (e.g. LinkedIn Jobs API, Greenhouse, Lever webhook listeners) can be connected by specifying partner API credentials in <code>.env.local</code>.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => setIsAdapterModalOpen(false)}>Understood</Button>
        </DialogFooter>
      </Dialog>

      {/* Manual Opportunity Modal */}
      <Dialog open={isAddJobOpen} onOpenChange={setIsAddJobOpen}>
        <DialogHeader>
          <DialogTitle>Add Custom Opportunity</DialogTitle>
          <DialogDescription>
            Share an off-campus opening, pool campus drive, or referral listing.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAddManual} className="space-y-4 py-2 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <Input
                required
                value={manualJob.company_name}
                onChange={(e) => setManualJob({ ...manualJob, company_name: e.target.value })}
                placeholder="Microsoft India"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Role Title *</label>
              <Input
                required
                value={manualJob.role}
                onChange={(e) => setManualJob({ ...manualJob, role: e.target.value })}
                placeholder="Software Engineer (2026 Batch)"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Salary / Stipend Range</label>
              <Input
                value={manualJob.salary_range}
                onChange={(e) => setManualJob({ ...manualJob, salary_range: e.target.value })}
                placeholder="₹25 - 30 LPA"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Location</label>
              <Input
                value={manualJob.location}
                onChange={(e) => setManualJob({ ...manualJob, location: e.target.value })}
                placeholder="Hyderabad / Remote"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Eligibility Cutoff</label>
            <Input
              value={manualJob.eligibility}
              onChange={(e) => setManualJob({ ...manualJob, eligibility: e.target.value })}
              placeholder="B.Tech/BE in CSE, IT, ECE (7.5+ CGPA, no active backlogs)"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Application Link / Portal URL</label>
            <Input
              type="url"
              value={manualJob.application_url}
              onChange={(e) => setManualJob({ ...manualJob, application_url: e.target.value })}
              placeholder="https://careers.company.com/job-123"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Description</label>
            <Textarea
              rows={2}
              value={manualJob.description}
              onChange={(e) => setManualJob({ ...manualJob, description: e.target.value })}
              placeholder="Overview of duties, hiring process, and qualifications..."
            />
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsAddJobOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Post to Discovery</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
