'use client';

import React, { useState, useEffect } from 'react';
import {
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Sparkles,
  HelpCircle,
  BarChart2,
  BookOpen,
} from 'lucide-react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { usePlacementStore } from '@/lib/store';
import { formatDateTimeIST } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { PracticeCategory, PracticeQuestion, QuizAttempt } from '@/lib/types';

export default function PracticePage() {
  const {
    practiceQuestions,
    quizAttempts,
    recordQuizAttempt,
  } = usePlacementStore();

  const { toast } = useToast();

  const categories: { id: PracticeCategory; label: string; desc: string; icon: string }[] = [
    { id: 'quant', label: 'Quantitative Aptitude', desc: 'Time & work, profit/loss, percentages, speed', icon: '🧮' },
    { id: 'logical', label: 'Logical Reasoning', desc: 'Syllogisms, blood relations, series, seating', icon: '🧩' },
    { id: 'verbal', label: 'Verbal Ability', desc: 'Sentence correction, vocabulary, grammar, reading', icon: '📖' },
    { id: 'python', label: 'Python Programming', desc: 'Mutability, generators, OOP, list comprehensions', icon: '🐍' },
    { id: 'java', label: 'Core Java', desc: 'Memory pool, threading, collections, interfaces', icon: '☕' },
    { id: 'sql', label: 'SQL & Database Queries', desc: 'Joins, aggregate grouping, subqueries, indexing', icon: '💾' },
    { id: 'dsa', label: 'Data Structures & Algorithms', desc: 'Trees, sorting complexities, HashMap hashing', icon: '⚡' },
    { id: 'core_cs', label: 'Core Computer Science', desc: 'Operating systems, computer networks, architecture', icon: '💻' },
  ];

  // Quiz Runner States
  const [selectedCategory, setSelectedCategory] = useState<PracticeCategory>('quant');
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [activeQuestions, setActiveQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [timeSpentSeconds, setTimeSpentSeconds] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  // Timer Effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isQuizActive && !quizFinished) {
      timer = setInterval(() => {
        setTimeSpentSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isQuizActive, quizFinished]);

  const startQuiz = (cat: PracticeCategory) => {
    const questionsForCat = practiceQuestions.filter((q) => q.category === cat);
    if (questionsForCat.length === 0) {
      toast({ title: 'No questions available for this category yet', type: 'info' });
      return;
    }
    setSelectedCategory(cat);
    setActiveQuestions(questionsForCat);
    setCurrentIdx(0);
    setUserAnswers({});
    setTimeSpentSeconds(0);
    setQuizFinished(false);
    setIsQuizActive(true);
  };

  const handleSelectOption = (optionIndex: number) => {
    setUserAnswers({
      ...userAnswers,
      [currentIdx]: optionIndex,
    });
  };

  const handleSubmitQuiz = async () => {
    let score = 0;
    const recordedAnswers = activeQuestions.map((q, idx) => {
      const selected = userAnswers[idx] !== undefined ? userAnswers[idx] : -1;
      const isCorrect = selected === q.correct_option_index;
      if (isCorrect) score += 1;
      return {
        question_id: q.id,
        selected_option: selected,
        is_correct: isCorrect,
      };
    });

    const attempt = await recordQuizAttempt({
      category: selectedCategory,
      score,
      total_questions: activeQuestions.length,
      time_spent_seconds: timeSpentSeconds,
      answers: recordedAnswers,
    });

    setLastAttempt(attempt);
    setQuizFinished(true);
    setIsQuizActive(false);

    toast({
      title: `Quiz Completed! Score: ${score}/${activeQuestions.length}`,
      description: `Time spent: ${Math.floor(timeSpentSeconds / 60)}m ${timeSpentSeconds % 60}s`,
      type: 'success',
    });
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
                <span>Aptitude & Technical Practice</span>
                <Badge variant="secondary" className="text-xs">
                  8 Categories
                </Badge>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Timed placement rounds, instant verified step-by-step solutions, and performance tracking.
              </p>
            </div>
          </div>

          {/* ACTIVE QUIZ RUNNER */}
          {isQuizActive && activeQuestions.length > 0 && (
            <Card className="p-6 sm:p-8 shadow-xl border-indigo-200 dark:border-indigo-900">
              <div className="space-y-6">
                {/* Header with timer */}
                <div className="flex items-center justify-between border-b pb-4 dark:border-slate-800">
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {selectedCategory.toUpperCase()} QUIZ
                    </span>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      Question {currentIdx + 1} of {activeQuestions.length}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-2 bg-indigo-50 dark:bg-indigo-950/60 px-3.5 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                    <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                    <span className="font-mono font-bold text-sm text-indigo-900 dark:text-indigo-200">
                      {formatTimer(timeSpentSeconds)}
                    </span>
                  </div>
                </div>

                {/* Question */}
                <div className="space-y-4">
                  <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {activeQuestions[currentIdx].question}
                  </div>

                  {/* Options */}
                  <div className="space-y-2.5 pt-2">
                    {activeQuestions[currentIdx].options.map((option, optIdx) => {
                      const isSelected = userAnswers[currentIdx] === optIdx;

                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleSelectOption(optIdx)}
                          className={`flex items-center space-x-3 p-3.5 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer transition-all ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100 shadow-sm'
                              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/80'
                          }`}
                        >
                          <span
                            className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="flex-1">{option}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quiz Navigation */}
                <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx(currentIdx - 1)}
                  >
                    Previous
                  </Button>

                  <div className="flex items-center space-x-2">
                    {currentIdx < activeQuestions.length - 1 ? (
                      <Button size="sm" onClick={() => setCurrentIdx(currentIdx + 1)}>
                        Next Question
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={handleSubmitQuiz}
                        className="bg-emerald-600 hover:bg-emerald-700 font-semibold"
                      >
                        Submit Quiz
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* QUIZ REVIEW / RESULTS SCREEN */}
          {quizFinished && lastAttempt && (
            <Card className="p-6 sm:p-8 space-y-6 border-emerald-200 dark:border-emerald-900">
              <div className="text-center space-y-2 border-b pb-6 dark:border-slate-800">
                <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto dark:bg-emerald-950 dark:text-emerald-400">
                  <Award className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Quiz Completed: {lastAttempt.score} / {lastAttempt.total_questions}
                </h2>
                <p className="text-xs text-slate-500">
                  Accuracy: {Math.round((lastAttempt.score / lastAttempt.total_questions) * 100)}% • Time: {formatTimer(lastAttempt.time_spent_seconds)}
                </p>
                <div className="pt-2">
                  <Button size="sm" variant="outline" onClick={() => startQuiz(selectedCategory)} className="gap-1.5 text-xs">
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake Quiz</span>
                  </Button>
                </div>
              </div>

              {/* Detailed Question Review */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Step-by-Step Solutions & Review
                </h3>

                <div className="space-y-4">
                  {activeQuestions.map((q, idx) => {
                    const ans = lastAttempt.answers[idx];
                    const isCorrect = ans?.is_correct;

                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-xl border space-y-3 text-xs ${
                          isCorrect
                            ? 'border-emerald-200 bg-emerald-50/20 dark:border-emerald-900/60 dark:bg-emerald-950/10'
                            : 'border-rose-200 bg-rose-50/20 dark:border-rose-900/60 dark:bg-rose-950/10'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <span className="font-semibold text-slate-900 dark:text-white text-sm">
                            Q{idx + 1}. {q.question}
                          </span>
                          {isCorrect ? (
                            <Badge variant="success" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Correct</span>
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              <span>Incorrect</span>
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-slate-600 dark:text-slate-400">
                            <strong>Your Answer:</strong>{' '}
                            {ans.selected_option >= 0
                              ? `${String.fromCharCode(65 + ans.selected_option)}. ${q.options[ans.selected_option]}`
                              : 'Skipped'}
                          </p>
                          <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            <strong>Correct Answer:</strong>{' '}
                            {String.fromCharCode(65 + q.correct_option_index)}. {q.options[q.correct_option_index]}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/80 p-3 space-y-1 text-slate-700 dark:text-slate-300">
                          <span className="font-bold text-[11px] uppercase tracking-wider text-slate-500">
                            Detailed Explanation:
                          </span>
                          <p className="whitespace-pre-line leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          )}

          {/* CATEGORY GRID */}
          {!isQuizActive && !quizFinished && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {categories.map((cat) => {
                  const count = practiceQuestions.filter((q) => q.category === cat.id).length;

                  return (
                    <Card
                      key={cat.id}
                      className="p-5 flex flex-col justify-between hover:border-indigo-400 dark:hover:border-indigo-600 transition-all space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{cat.icon}</span>
                          <Badge variant="secondary" className="text-[10px]">
                            {count} Questions
                          </Badge>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                          {cat.label}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {cat.desc}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => startQuiz(cat.id)}
                        className="w-full gap-1.5 text-xs font-semibold"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>Start Timed Quiz</span>
                      </Button>
                    </Card>
                  );
                })}
              </div>

              {/* Past Attempts History */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <BarChart2 className="h-4 w-4 text-indigo-600" />
                    <span>Recent Practice Quiz Attempts</span>
                  </h3>
                  <span className="text-xs text-slate-400">{quizAttempts.length} Total Sessions</span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {quizAttempts.map((attempt) => (
                    <div key={attempt.id} className="py-3 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                          {attempt.category}
                        </span>
                        <span className="text-slate-400 block text-[11px]">
                          {formatDateTimeIST(attempt.attempted_at)}
                        </span>
                      </div>

                      <div className="flex items-center space-x-4">
                        <span className="font-semibold text-slate-600 dark:text-slate-400">
                          Time: {formatTimer(attempt.time_spent_seconds)}
                        </span>
                        <Badge
                          variant={attempt.score / attempt.total_questions >= 0.7 ? 'success' : 'warning'}
                          className="font-bold"
                        >
                          {attempt.score} / {attempt.total_questions} ({Math.round((attempt.score / attempt.total_questions) * 100)}%)
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
