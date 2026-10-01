'use client';

import React, { useState } from 'react';
import {
  Building2,
  Search,
  Star,
  ExternalLink,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Plus,
  StickyNote,
  ListTodo,
  TrendingUp,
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
import { formatINR } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { Company, CompanyNote } from '@/lib/types';

export default function CompaniesPage() {
  const {
    companies,
    companyNotes,
    applications,
  } = usePlacementStore();

  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Active Company Notes Modal
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  const [localNote, setLocalNote] = useState('');
  const [localChecklist, setLocalChecklist] = useState<{ id: string; label: string; completed: boolean }[]>([]);
  const [newChecklistText, setNewChecklistText] = useState('');

  // Favorites state
  const [favMap, setFavMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    Object.values(companyNotes).forEach((cn) => {
      if (cn.is_favorite) map[cn.company_id] = true;
    });
    return map;
  });

  const toggleFavorite = (companyId: string) => {
    const current = !!favMap[companyId];
    setFavMap({ ...favMap, [companyId]: !current });
    toast({
      title: !current ? 'Company Added to Favorites' : 'Removed from Favorites',
      type: 'info',
    });
  };

  const openNotesModal = (company: Company) => {
    setActiveCompany(company);
    const existing = companyNotes[company.id];
    setLocalNote(existing?.notes || '');
    setLocalChecklist(
      existing?.checklist || [
        { id: '1', label: 'Revise frequently asked DSA problems', completed: false },
        { id: '2', label: 'Review core OOPs & DBMS questions', completed: false },
        { id: '3', label: 'Prepare STAR stories for behavioral fit', completed: false },
      ]
    );
  };

  const handleSaveNotes = () => {
    if (!activeCompany) return;
    companyNotes[activeCompany.id] = {
      id: `cn-${Date.now()}`,
      user_id: 'usr-student-1',
      company_id: activeCompany.id,
      notes: localNote,
      checklist: localChecklist,
      is_favorite: !!favMap[activeCompany.id],
      updated_at: new Date().toISOString(),
    };
    toast({
      title: 'Company Notes Saved',
      description: `Updated private checklist for ${activeCompany.name}.`,
      type: 'success',
    });
    setActiveCompany(null);
  };

  const addChecklistItem = () => {
    if (!newChecklistText.trim()) return;
    setLocalChecklist([
      ...localChecklist,
      { id: Date.now().toString(), label: newChecklistText.trim(), completed: false },
    ]);
    setNewChecklistText('');
  };

  const toggleChecklistDone = (id: string) => {
    setLocalChecklist(
      localChecklist.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const filteredCompanies = companies.filter((comp) => {
    const matchesSearch =
      comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.typical_roles.some((r) => r.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesIndustry = industryFilter === 'all' || comp.industry.includes(industryFilter);
    const matchesFav = !favoritesOnly || !!favMap[comp.id];

    return matchesSearch && matchesIndustry && matchesFav;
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
                <span>Company & Placement Database</span>
                <Badge variant="secondary" className="text-xs">
                  {companies.length} Companies
                </Badge>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Indian hiring patterns, selection rounds breakdown, and private interview prep checklists.
              </p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                placeholder="Search company name, industry, or roles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
              >
                <option value="all">All Industries</option>
                <option value="FinTech">FinTech</option>
                <option value="IT Services">IT Services</option>
                <option value="Consumer Tech">Consumer Tech</option>
                <option value="Enterprise">Enterprise Cloud</option>
                <option value="SaaS">SaaS</option>
              </select>

              <Button
                variant={favoritesOnly ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFavoritesOnly(!favoritesOnly)}
                className="h-8 text-xs gap-1.5"
              >
                <Star className="h-3.5 w-3.5" />
                <span>Favorites</span>
              </Button>
            </div>
          </div>

          {/* Companies Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCompanies.map((comp) => {
              const isFav = !!favMap[comp.id];
              const linkedApps = applications.filter(
                (a) => a.company_name.toLowerCase() === comp.name.toLowerCase()
              );

              return (
                <Card
                  key={comp.id}
                  className="p-5 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-800 transition-all space-y-4"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-base text-slate-900 dark:text-white">
                            {comp.name}
                          </span>
                          <Badge variant="outline" className="text-[10px]">
                            {comp.industry}
                          </Badge>
                        </div>
                        {comp.website && (
                          <a
                            href={comp.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-0.5"
                          >
                            <span>Official Website</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>

                      <button
                        onClick={() => toggleFavorite(comp.id)}
                        className="p-1.5 text-slate-400 hover:text-amber-500 transition-colors"
                        title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            isFav ? 'text-amber-500 fill-amber-500' : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {comp.description}
                    </p>

                    {/* Stats pill */}
                    <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg text-slate-700 dark:text-slate-300">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Avg Package</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          ₹{comp.average_ctc_lpa} LPA
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Highest Package</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          ₹{comp.highest_ctc_lpa} LPA
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Min CGPA</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {comp.min_cgpa} Cutoff
                        </span>
                      </div>
                    </div>

                    {/* Selection Rounds Timeline */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
                        Selection Process ({comp.selection_rounds.length} Rounds)
                      </span>
                      <div className="space-y-1 text-xs">
                        {comp.selection_rounds.map((round) => (
                          <div
                            key={round.round_number}
                            className="flex items-start space-x-2 text-slate-600 dark:text-slate-400"
                          >
                            <span className="h-4 w-4 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                              {round.round_number}
                            </span>
                            <div>
                              <span className="font-semibold text-slate-900 dark:text-slate-200">
                                {round.name}:
                              </span>{' '}
                              <span className="text-[11px]">{round.description}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Footer & Private Notes Button */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    {linkedApps.length > 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                        ✓ {linkedApps.length} active application logged
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">No active application</span>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openNotesModal(comp)}
                      className="h-7 text-xs gap-1.5 font-medium"
                    >
                      <StickyNote className="h-3 w-3 text-indigo-600" />
                      <span>Prep Notes & Checklist</span>
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </main>
      </div>

      {/* Private Student Notes & Checklist Modal */}
      <Dialog open={activeCompany !== null} onOpenChange={() => setActiveCompany(null)}>
        {activeCompany && (
          <div>
            <DialogHeader>
              <DialogTitle>
                Private Notes: {activeCompany.name}
              </DialogTitle>
              <DialogDescription>
                Your personal company research, interview checklist, and revision notes. Visible only to you.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Company Research & Architecture Notes
                </label>
                <Textarea
                  rows={3}
                  value={localNote}
                  onChange={(e) => setLocalNote(e.target.value)}
                  placeholder="Key products, tech stack used, recent news, questions to ask interviewer..."
                />
              </div>

              {/* Checklist */}
              <div className="space-y-2">
                <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                  <ListTodo className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Interview Preparation Checklist</span>
                </label>

                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {localChecklist.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => toggleChecklistDone(item.id)}
                      className="flex items-center space-x-2 p-1.5 rounded-lg border border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => {}}
                        className="rounded text-indigo-600"
                      />
                      <span
                        className={`text-xs ${
                          item.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Add Checklist item input */}
                <div className="flex items-center space-x-2 pt-1">
                  <Input
                    placeholder="Add preparation item (e.g. revise Red-Black trees)..."
                    value={newChecklistText}
                    onChange={(e) => setNewChecklistText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addChecklistItem();
                      }
                    }}
                    className="h-8 text-xs"
                  />
                  <Button type="button" size="sm" onClick={addChecklistItem} className="h-8 text-xs shrink-0">
                    Add
                  </Button>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setActiveCompany(null)}>
                Cancel
              </Button>
              <Button onClick={handleSaveNotes}>
                Save Prep Notes
              </Button>
            </DialogFooter>
          </div>
        )}
      </Dialog>
    </div>
  );
}
