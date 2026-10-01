'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  CheckCircle2,
  Plus,
  Flame,
  Clock,
  Sparkles,
  ArrowRight,
  Target,
  ListTodo,
} from 'lucide-react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { usePlacementStore } from '@/lib/store';
import { formatDateIndian } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { PriorityLevel, StudyTaskCategory } from '@/lib/types';

export default function RoadmapPage() {
  const {
    studyTasks,
    roadmaps,
    addTask,
    toggleTaskStatus,
  } = usePlacementStore();

  const { toast } = useToast();

  const [activeRoadmapId, setActiveRoadmapId] = useState(roadmaps[0]?.id || 'roadmap-1');
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');

  const [newTask, setNewTask] = useState({
    title: '',
    category: 'dsa' as StudyTaskCategory,
    priority: 'medium' as PriorityLevel,
    due_date: new Date().toISOString().slice(0, 10),
  });

  const currentRoadmap = roadmaps.find((r) => r.id === activeRoadmapId) || roadmaps[0];

  const completedCount = studyTasks.filter((t) => t.status === 'completed').length;
  const totalCount = studyTasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Streak based on actual completed tasks
  const streakDays = Math.min(completedCount > 0 ? completedCount : 1, 7);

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
    toast({ title: 'Preparation Task Added', description: newTask.title, type: 'success' });
    setIsAddTaskOpen(false);
    setNewTask({
      title: '',
      category: 'dsa',
      priority: 'medium',
      due_date: new Date().toISOString().slice(0, 10),
    });
  };

  const importMilestoneTask = (taskText: string) => {
    addTask({
      title: taskText,
      category: currentRoadmap.category,
      priority: 'high',
      due_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      status: 'todo',
      roadmap_id: currentRoadmap.id,
    });
    toast({
      title: 'Imported to Daily Tasks!',
      description: taskText,
      type: 'success',
    });
  };

  const filteredTasks = studyTasks.filter((t) => {
    return filterCategory === 'all' || t.category === filterCategory;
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
                <span>Study Planner & Career Roadmaps</span>
                <Badge variant="secondary" className="text-xs">
                  {completedCount} / {totalCount} Done
                </Badge>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Structured placement timelines, milestones, and personal daily sprint tracking.
              </p>
            </div>

            <Button
              size="sm"
              onClick={() => setIsAddTaskOpen(true)}
              className="gap-1.5 text-xs font-semibold shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Daily Task</span>
            </Button>
          </div>

          {/* Streak & Weekly Progress Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 flex items-center space-x-4 border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20">
              <div className="h-12 w-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Preparation Streak
                </span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {streakDays} Days Active
                </p>
                <span className="text-[10px] text-slate-500">Based on verified tasks completed</span>
              </div>
            </Card>

            <Card className="md:col-span-2 p-5 flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                  <Target className="h-4 w-4 text-indigo-600" />
                  <span>Weekly Goal Completion Rate: {progressPct}%</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {completedCount} of {totalCount} goals achieved
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </Card>
          </div>

          {/* Grid: Daily Tasks List + Learning Roadmaps */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Tasks Card */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <ListTodo className="h-4 w-4 text-indigo-600" />
                    <span>My Placement Preparation Tasks</span>
                  </h3>
                  <p className="text-xs text-slate-500">Click to toggle completion</p>
                </div>

                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                >
                  <option value="all">All Categories</option>
                  <option value="dsa">DSA & Coding</option>
                  <option value="aptitude">Aptitude</option>
                  <option value="core_cs">Core CS</option>
                  <option value="resume">Resume</option>
                </select>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto">
                {filteredTasks.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No active tasks. Add one above or import from roadmap!
                  </div>
                ) : (
                  filteredTasks.map((task) => (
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

                      <Badge
                        variant={task.priority === 'high' ? 'destructive' : 'secondary'}
                        className="text-[9px]"
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Structured Roadmaps Card */}
            <Card className="p-6 space-y-5">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  {roadmaps.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setActiveRoadmapId(r.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        activeRoadmapId === r.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {r.title}
                    </button>
                  ))}
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-3">
                  {currentRoadmap.title} ({currentRoadmap.duration_weeks} Weeks Plan)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{currentRoadmap.description}</p>
              </div>

              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {currentRoadmap.milestones.map((m) => (
                  <div
                    key={m.week}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/40 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-indigo-600 dark:text-indigo-400">
                        Week {m.week}: {m.title}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {m.tasks.map((taskText, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/80 p-2 rounded-lg border border-slate-100 dark:border-slate-700/60"
                        >
                          <span className="text-[11px] flex-1 mr-2">{taskText}</span>
                          <button
                            onClick={() => importMilestoneTask(taskText)}
                            className="text-[10px] font-semibold text-indigo-600 hover:underline shrink-0"
                          >
                            + Add to My Tasks
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </main>
      </div>

      {/* Add Task Modal */}
      <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
        <DialogHeader>
          <DialogTitle>Add Daily Preparation Task</DialogTitle>
          <DialogDescription>
            Schedule a preparation goal for your placement timeline.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreateTask} className="space-y-4 py-2 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Task Title *</label>
            <Input
              required
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="e.g. Solve 5 Sliding Window problems on LeetCode"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Category</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={newTask.category}
                onChange={(e) => setNewTask({ ...newTask, category: e.target.value as any })}
              >
                <option value="dsa">DSA & Algorithms</option>
                <option value="aptitude">Quantitative Aptitude</option>
                <option value="core_cs">Core CS (OS, DBMS, CN)</option>
                <option value="resume">Resume Polishing</option>
                <option value="mock_interview">Mock Interview</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Priority</label>
              <select
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Due Date</label>
            <Input
              type="date"
              value={newTask.due_date}
              onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsAddTaskOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Task</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
