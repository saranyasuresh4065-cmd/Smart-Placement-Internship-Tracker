'use client';

import React, { useState } from 'react';
import {
  MessageSquareCode,
  Calendar,
  CheckCircle2,
  Plus,
  Search,
  Tag,
  Star,
  ExternalLink,
  BookOpen,
  Sparkles,
  HelpCircle,
  Award,
  Video,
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
import { formatDateTimeIST } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { InterviewQuestion, InterviewRecord } from '@/lib/types';

export default function InterviewsPage() {
  const {
    interviews,
    interviewQuestions,
    userQuestionPractice,
    saveQuestionAnswer,
    addInterview,
    updateInterview,
  } = usePlacementStore();

  const { toast } = useToast();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState<InterviewQuestion | null>(null);

  // STAR answer builder state
  const [starData, setStarData] = useState({
    situation: '',
    task: '',
    action: '',
    result: '',
    notes: '',
  });

  // Scheduled interview modal
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [newInterview, setNewInterview] = useState({
    company_name: '',
    role: '',
    round_name: 'Technical Round 1',
    round_type: 'technical' as any,
    interview_date: '',
    meeting_link: '',
    preparation_notes: '',
  });

  // Feedback/Self assessment modal
  const [feedbackInterview, setFeedbackInterview] = useState<InterviewRecord | null>(null);
  const [ratings, setRatings] = useState({
    tech: 4,
    comm: 4,
    overall: 4,
    notes: '',
    result: 'passed' as 'passed' | 'failed' | 'pending',
  });

  const openQuestionModal = (q: InterviewQuestion) => {
    setSelectedQuestion(q);
    const existing = userQuestionPractice[q.id];
    if (existing?.star_answer) {
      setStarData({
        situation: existing.star_answer.situation,
        task: existing.star_answer.task,
        action: existing.star_answer.action,
        result: existing.star_answer.result,
        notes: existing.notes || '',
      });
    } else if (q.star_tips) {
      setStarData({
        situation: q.star_tips.situation,
        task: q.star_tips.task,
        action: q.star_tips.action,
        result: q.star_tips.result,
        notes: '',
      });
    } else {
      setStarData({ situation: '', task: '', action: '', result: '', notes: '' });
    }
  };

  const handleSaveSTAR = () => {
    if (!selectedQuestion) return;
    saveQuestionAnswer(
      selectedQuestion.id,
      {
        situation: starData.situation,
        task: starData.task,
        action: starData.action,
        result: starData.result,
      },
      starData.notes
    );
    toast({
      title: 'STAR Answer Saved',
      description: 'Your rehearsal response is saved to your private question bank.',
      type: 'success',
    });
    setSelectedQuestion(null);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInterview.company_name || !newInterview.interview_date) return;
    addInterview({
      company_name: newInterview.company_name,
      role: newInterview.role || 'Software Engineer',
      round_name: newInterview.round_name,
      round_type: newInterview.round_type,
      interview_date: newInterview.interview_date,
      meeting_link: newInterview.meeting_link,
      status: 'scheduled',
      preparation_notes: newInterview.preparation_notes,
    });
    toast({ title: 'Interview Scheduled', description: newInterview.company_name, type: 'success' });
    setIsScheduleModalOpen(false);
  };

  const handleSaveFeedback = () => {
    if (!feedbackInterview) return;
    updateInterview(feedbackInterview.id, {
      status: 'completed',
      self_rating_tech: ratings.tech,
      self_rating_comm: ratings.comm,
      self_rating_overall: ratings.overall,
      feedback_notes: ratings.notes,
      result: ratings.result,
    });
    toast({ title: 'Feedback & Self-Assessment Logged', type: 'success' });
    setFeedbackInterview(null);
  };

  const filteredQuestions = interviewQuestions.filter((q) => {
    const matchesCat = activeCategory === 'all' || q.category === activeCategory;
    const matchesSearch =
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.subcategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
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
                <span>Interview Preparation & Question Bank</span>
                <Badge variant="secondary" className="text-xs">
                  {interviewQuestions.length} Questions
                </Badge>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Practice verified placement interview questions, formulate STAR responses, and log post-interview feedback.
              </p>
            </div>

            <Button
              size="sm"
              onClick={() => setIsScheduleModalOpen(true)}
              className="gap-1.5 text-xs font-semibold shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Schedule Interview</span>
            </Button>
          </div>

          {/* Scheduled Interviews Cards */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <span>Scheduled Interviews & Self-Assessments</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {interviews.map((intv) => (
                <Card key={intv.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {intv.company_name}
                      </span>
                      <p className="text-xs text-slate-500">{intv.role}</p>
                    </div>
                    <Badge variant={intv.status === 'completed' ? 'success' : 'warning'}>
                      {intv.status}
                    </Badge>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg">
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {intv.round_name}
                    </div>
                    <div className="text-indigo-600 dark:text-indigo-400 font-semibold">
                      {formatDateTimeIST(intv.interview_date)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                    {intv.meeting_link ? (
                      <a
                        href={intv.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-indigo-600 font-semibold hover:underline"
                      >
                        <Video className="h-3.5 w-3.5" />
                        <span>Join Meeting</span>
                      </a>
                    ) : (
                      <span className="text-slate-400">Offline / In-person</span>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setFeedbackInterview(intv);
                        setRatings({
                          tech: intv.self_rating_tech || 4,
                          comm: intv.self_rating_comm || 4,
                          overall: intv.self_rating_overall || 4,
                          notes: intv.feedback_notes || '',
                          result: intv.result || 'pending',
                        });
                      }}
                      className="h-7 text-[11px]"
                    >
                      {intv.status === 'completed' ? 'View Review' : 'Log Feedback'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Question Bank Filter & Tabs */}
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              {/* Category tabs */}
              <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl dark:bg-slate-800 text-xs">
                {[
                  { id: 'all', label: 'All Questions' },
                  { id: 'technical', label: 'Technical & CS' },
                  { id: 'behavioral', label: 'Behavioral & STAR' },
                  { id: 'hr', label: 'HR & Fitment' },
                  { id: 'group_discussion', label: 'Group Discussion' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                      activeCategory === cat.id
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  placeholder="Search questions or topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>
            </div>

            {/* Questions List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredQuestions.map((q) => {
                const practiced = userQuestionPractice[q.id];

                return (
                  <Card
                    key={q.id}
                    onClick={() => openQuestionModal(q)}
                    className="p-5 cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col justify-between space-y-3 group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          {q.subcategory}
                        </span>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-[9px] uppercase font-bold">
                            {q.difficulty}
                          </Badge>
                          {practiced && (
                            <Badge variant="success" className="text-[9px]">
                              Rehearsed ✓
                            </Badge>
                          )}
                        </div>
                      </div>

                      <h3 className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors leading-snug">
                        {q.question}
                      </h3>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex flex-wrap gap-1">
                        {q.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="bg-slate-100 dark:bg-slate-800 text-[10px] px-2 py-0.5 rounded text-slate-600 dark:text-slate-400"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center space-x-1">
                        <span>Formulate Response</span>
                        <span>→</span>
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      {/* STAR Answer Builder & Detail Modal */}
      <Dialog open={selectedQuestion !== null} onOpenChange={() => setSelectedQuestion(null)}>
        {selectedQuestion && (
          <div>
            <DialogHeader>
              <div className="flex items-center space-x-2 mb-1">
                <Badge variant="default" className="text-[10px] uppercase font-bold">
                  {selectedQuestion.category}
                </Badge>
                <span className="text-xs text-slate-400">{selectedQuestion.subcategory}</span>
              </div>
              <DialogTitle className="text-base font-bold leading-normal">
                {selectedQuestion.question}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs max-h-[60vh] overflow-y-auto pr-1">
              {/* Answer Guide */}
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 dark:border-indigo-900 dark:bg-indigo-950/20 space-y-1">
                <span className="font-bold text-indigo-900 dark:text-indigo-300">
                  Concept & Solution Guide:
                </span>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {selectedQuestion.answer_guide}
                </p>
              </div>

              {/* STAR Form (Especially for Behavioral / HR) */}
              <div className="space-y-3 border-t pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Your STAR Framework Response</span>
                  </span>
                  <span className="text-[10px] text-slate-400">Situation • Task • Action • Result</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                      Situation (Context, project, or problem faced):
                    </label>
                    <Textarea
                      rows={2}
                      value={starData.situation}
                      onChange={(e) => setStarData({ ...starData, situation: e.target.value })}
                      placeholder="During our 6th-semester database project..."
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                      Task (What needed to be solved or delivered):
                    </label>
                    <Textarea
                      rows={2}
                      value={starData.task}
                      onChange={(e) => setStarData({ ...starData, task: e.target.value })}
                      placeholder="We needed to reduce query execution time..."
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                      Action (The specific steps YOU took):
                    </label>
                    <Textarea
                      rows={2}
                      value={starData.action}
                      onChange={(e) => setStarData({ ...starData, action: e.target.value })}
                      placeholder="I profiled the queries using EXPLAIN ANALYZE and created composite indexes..."
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                      Result (Measurable impact or outcome):
                    </label>
                    <Textarea
                      rows={2}
                      value={starData.result}
                      onChange={(e) => setStarData({ ...starData, result: e.target.value })}
                      placeholder="Query latency dropped by 82% and we received an A grade..."
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedQuestion(null)}>
                Close
              </Button>
              <Button onClick={handleSaveSTAR}>Save Answer Response</Button>
            </DialogFooter>
          </div>
        )}
      </Dialog>

      {/* Schedule Interview Dialog */}
      <Dialog open={isScheduleModalOpen} onOpenChange={setIsScheduleModalOpen}>
        <DialogHeader>
          <DialogTitle>Schedule Interview Round</DialogTitle>
          <DialogDescription>
            Record upcoming technical, managerial, or HR interview rounds with meeting link.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleScheduleSubmit} className="space-y-4 py-2 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <Input
                required
                value={newInterview.company_name}
                onChange={(e) => setNewInterview({ ...newInterview, company_name: e.target.value })}
                placeholder="Google / Swiggy / Infosys"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Round Title *</label>
              <Input
                required
                value={newInterview.round_name}
                onChange={(e) => setNewInterview({ ...newInterview, round_name: e.target.value })}
                placeholder="Technical Round 1 (DSA & System Design)"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Date & Time *</label>
              <Input
                required
                type="datetime-local"
                value={newInterview.interview_date}
                onChange={(e) => setNewInterview({ ...newInterview, interview_date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Video Meeting Link</label>
              <Input
                type="url"
                value={newInterview.meeting_link}
                onChange={(e) => setNewInterview({ ...newInterview, meeting_link: e.target.value })}
                placeholder="https://meet.google.com/xyz"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsScheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Round</Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Post-Interview Feedback Modal */}
      <Dialog open={feedbackInterview !== null} onOpenChange={() => setFeedbackInterview(null)}>
        {feedbackInterview && (
          <div>
            <DialogHeader>
              <DialogTitle>Interview Self-Assessment & Review</DialogTitle>
              <DialogDescription>
                Rate your performance and note questions asked for future rounds.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Technical Depth (1-5)</label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={ratings.tech}
                    onChange={(e) => setRatings({ ...ratings, tech: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Communication (1-5)</label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={ratings.comm}
                    onChange={(e) => setRatings({ ...ratings, comm: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Outcome</label>
                  <select
                    className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                    value={ratings.result}
                    onChange={(e) => setRatings({ ...ratings, result: e.target.value as any })}
                  >
                    <option value="passed">Cleared / Passed Round</option>
                    <option value="pending">Waiting for Results</option>
                    <option value="failed">Did Not Clear</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Self-Reflection & Key Questions Asked
                </label>
                <Textarea
                  rows={3}
                  value={ratings.notes}
                  onChange={(e) => setRatings({ ...ratings, notes: e.target.value })}
                  placeholder="Questions asked: Graph BFS cycle detection, SQL subquery. Felt confident on DSA but need to polish system design latency..."
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setFeedbackInterview(null)}>
                Cancel
              </Button>
              <Button onClick={handleSaveFeedback}>Save Assessment</Button>
            </DialogFooter>
          </div>
        )}
      </Dialog>
    </div>
  );
}
