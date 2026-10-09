'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  UserProfile,
  JobApplication,
  Company,
  CompanyNote,
  JobListing,
  ResumeVersion,
  InterviewRecord,
  InterviewQuestion,
  UserQuestionPractice,
  PracticeQuestion,
  QuizAttempt,
  StudyTask,
  CareerRoadmap,
  NotificationItem,
  CampusDrive,
  CampusRegistration,
  AuditLog,
  UserRole,
} from './types';
import {
  INITIAL_COMPANIES,
  INITIAL_DISCOVERY_JOBS,
  INITIAL_INTERVIEW_QUESTIONS,
  INITIAL_PRACTICE_QUESTIONS,
  INITIAL_ROADMAPS,
  INITIAL_USER_PROFILE,
  INITIAL_APPLICATIONS,
  INITIAL_INTERVIEW_RECORDS,
  INITIAL_RESUME,
  INITIAL_CAMPUS_DRIVES,
} from './seed-data';
import { calculateResumeScore } from './utils';
import * as firestoreService from './firebase/firestore-service';
import { useAuth } from './firebase/auth-context';

const STORAGE_KEY = 'placement_pilot_data_v1';

export interface AppStoreData {
  user: UserProfile;
  applications: JobApplication[];
  companies: Company[];
  companyNotes: Record<string, CompanyNote>;
  discoveryJobs: JobListing[];
  savedJobIds: string[];
  resumes: ResumeVersion[];
  interviews: InterviewRecord[];
  interviewQuestions: InterviewQuestion[];
  userQuestionPractice: Record<string, UserQuestionPractice>;
  practiceQuestions: PracticeQuestion[];
  quizAttempts: QuizAttempt[];
  studyTasks: StudyTask[];
  roadmaps: CareerRoadmap[];
  notifications: NotificationItem[];
  campusDrives: CampusDrive[];
  campusRegistrations: CampusRegistration[];
  auditLogs: AuditLog[];
  theme: 'light' | 'dark';
}

export interface PlacementStoreContextType extends AppStoreData {
  isLoaded: boolean;
  toggleTheme: () => void;
  switchRole: (newRole: UserRole) => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  addApplication: (
    app: Omit<JobApplication, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'status_history'>
  ) => Promise<JobApplication>;
  updateApplication: (id: string, updates: Partial<JobApplication>) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  convertJobToApplication: (jobId: string) => Promise<{ success: boolean; message?: string; app?: JobApplication }>;
  updateResume: (id: string, updates: Partial<ResumeVersion>) => Promise<void>;
  addResume: (title: string, target_role: string) => Promise<ResumeVersion>;
  deleteResume: (id: string) => Promise<void>;
  addInterview: (interview: Omit<InterviewRecord, 'id' | 'user_id' | 'created_at'>) => Promise<InterviewRecord>;
  updateInterview: (id: string, updates: Partial<InterviewRecord>) => Promise<void>;
  deleteInterview: (id: string) => Promise<void>;
  saveQuestionAnswer: (
    questionId: string,
    starAnswer: { situation: string; task: string; action: string; result: string },
    notes?: string
  ) => Promise<void>;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'user_id' | 'attempted_at'>) => Promise<QuizAttempt>;
  addTask: (task: Omit<StudyTask, 'id' | 'user_id' | 'created_at'>) => Promise<StudyTask>;
  toggleTaskStatus: (id: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  addCampusDrive: (drive: Omit<CampusDrive, 'id' | 'campus_id' | 'registration_count' | 'created_at'>) => Promise<CampusDrive>;
  registerForCampusDrive: (driveId: string) => Promise<{ success: boolean; message?: string }>;
  resetToDemoData: () => void;
}

function getInitialData(): AppStoreData {
  return {
    user: INITIAL_USER_PROFILE,
    applications: INITIAL_APPLICATIONS,
    companies: INITIAL_COMPANIES,
    companyNotes: {
      'comp-1': {
        id: 'cn-1',
        user_id: INITIAL_USER_PROFILE.id,
        company_id: 'comp-1',
        notes: 'Prioritize Graphs, Trees & ACID isolation levels for Round 1. Research Razorpay Turbo UPI & Optimizer.',
        checklist: [
          { id: 'cl-1', label: 'Revise Topological Sort (Kahn’s algo)', completed: true },
          { id: 'cl-2', label: 'Read Razorpay Engineering blog on high-throughput webhooks', completed: true },
          { id: 'cl-3', label: 'Prepare STAR answer on payment failure recovery', completed: false },
        ],
        is_favorite: true,
        updated_at: new Date().toISOString(),
      },
    },
    discoveryJobs: INITIAL_DISCOVERY_JOBS,
    savedJobIds: ['disc-1', 'disc-2'],
    resumes: [INITIAL_RESUME],
    interviews: INITIAL_INTERVIEW_RECORDS,
    interviewQuestions: INITIAL_INTERVIEW_QUESTIONS,
    userQuestionPractice: {
      'iq-4': {
        id: 'uqp-1',
        user_id: INITIAL_USER_PROFILE.id,
        question_id: 'iq-4',
        star_answer: {
          situation: 'During our college capstone project, our 4-person team had to choose between PostgreSQL and MongoDB.',
          task: 'The milestone was due in 4 days and teammates were deadlocked over MongoDB vs SQL.',
          action: 'I mapped the relational schemas and showed that 80% of our queries required joins. Conducted a side-by-side benchmark.',
          result: 'Team unanimously aligned on PostgreSQL, achieving an A grade and finishing 3 days ahead of deadline.',
        },
        is_saved: true,
        confidence_level: 5,
        notes: 'Well rehearsed. Ready for behavioral rounds at Amazon/Razorpay.',
        updated_at: new Date().toISOString(),
      },
    },
    practiceQuestions: INITIAL_PRACTICE_QUESTIONS,
    quizAttempts: [
      {
        id: 'qa-1',
        user_id: INITIAL_USER_PROFILE.id,
        category: 'quant',
        score: 3,
        total_questions: 3,
        time_spent_seconds: 145,
        answers: [
          { question_id: 'pq-1', selected_option: 0, is_correct: true },
          { question_id: 'pq-2', selected_option: 0, is_correct: true },
          { question_id: 'pq-3', selected_option: 1, is_correct: true },
        ],
        attempted_at: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    studyTasks: [
      {
        id: 'task-1',
        user_id: INITIAL_USER_PROFILE.id,
        title: 'Revise Dynamic Programming (0/1 Knapsack & LCS variants)',
        category: 'dsa',
        priority: 'high',
        due_date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
        status: 'in_progress',
        roadmap_id: 'roadmap-1',
        notes: 'Focus on bottom-up space-optimized tabulation approaches.',
        created_at: new Date().toISOString(),
      },
    ],
    roadmaps: INITIAL_ROADMAPS,
    notifications: [
      {
        id: 'notif-1',
        user_id: INITIAL_USER_PROFILE.id,
        title: 'Welcome to PlacementPilot',
        message: 'Your placement command center is ready. Set your target roles and upload your resume.',
        type: 'system',
        is_read: false,
        link: '/settings',
        created_at: new Date().toISOString(),
      },
    ],
    campusDrives: INITIAL_CAMPUS_DRIVES,
    campusRegistrations: [],
    auditLogs: [],
    theme: 'light',
  };
}

const PlacementStoreContext = createContext<PlacementStoreContextType | null>(null);

export function PlacementStoreProvider({ children }: { children: React.ReactNode }) {
  const { firebaseUser, userProfile, isFirebaseConfigured } = useAuth();

  const [data, setData] = useState<AppStoreData>(() => {
    if (typeof window === 'undefined') return getInitialData();
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to load store from localStorage', e);
    }
    return getInitialData();
  });

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Save to localStorage only when user is authenticated
  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') return;
    if (firebaseUser) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        console.error('Failed to persist store to localStorage', e);
      }
    } else {
      // Clear storage so unauthenticated visits never retain fake login state
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
    }
  }, [data, isLoaded, firebaseUser]);

  // Synchronize state with real Firestore when signed in
  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseUser) return;
    let isCancelled = false;

    async function syncFirestore() {
      try {
        const uid = firebaseUser!.uid;
        const [
          realApps,
          realResumes,
          realInterviews,
          realTasks,
          realQuizzes,
          realNotifs,
          realDrives,
          realRegs,
        ] = await Promise.all([
          firestoreService.getApplications(uid).catch(() => []),
          firestoreService.getResumes(uid).catch(() => []),
          firestoreService.getInterviews(uid).catch(() => []),
          firestoreService.getStudyTasks(uid).catch(() => []),
          firestoreService.getQuizAttempts(uid).catch(() => []),
          firestoreService.getNotifications(uid).catch(() => []),
          firestoreService.getAllCampusDrives().catch(() => []),
          firestoreService.getStudentCampusRegistrations(uid).catch(() => []),
        ]);

        if (isCancelled) return;

        const resolvedName = userProfile?.full_name || firebaseUser!.displayName || 'Student';

        setData((prev) => ({
          ...prev,
          user: userProfile ?? {
            ...prev.user,
            id: uid,
            email: firebaseUser!.email || prev.user.email,
            full_name: resolvedName,
          },
          applications: realApps,
          resumes: realResumes.length > 0 ? realResumes : [
            {
              ...INITIAL_RESUME,
              id: `res-${uid.slice(0, 8)}`,
              user_id: uid,
              personal_info: {
                ...INITIAL_RESUME.personal_info,
                full_name: resolvedName,
                email: firebaseUser!.email || '',
              },
            },
          ],
          interviews: realInterviews,
          studyTasks: realTasks,
          quizAttempts: realQuizzes,
          notifications: realNotifs,
          campusDrives: realDrives.length > 0 ? realDrives : INITIAL_CAMPUS_DRIVES,
          campusRegistrations: realRegs,
        }));
      } catch (err) {
        console.error('[PlacementStore] Firestore synchronization error:', err);
      }
    }

    syncFirestore();
    return () => {
      isCancelled = true;
    };
  }, [firebaseUser, userProfile, isFirebaseConfigured]);

  // Apply theme class to document body
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (data.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data.theme]);

  // ── Actions ─────────────────────────────────────────────────────────────────

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const switchRole = useCallback((newRole: UserRole) => {
    setData((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        role: newRole,
      },
    }));
  }, []);

  const updateUserProfile = useCallback((updates: Partial<UserProfile>) => {
    setData((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        ...updates,
        updated_at: new Date().toISOString(),
      },
    }));
  }, []);

  // Applications CRUD
  const addApplication = useCallback(
    async (
      app: Omit<JobApplication, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'status_history'>
    ): Promise<JobApplication> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          const created = await firestoreService.addApplication(firebaseUser.uid, app);
          setData((prev) => ({
            ...prev,
            applications: [created, ...prev.applications],
          }));
          return created;
        } catch (err) {
          console.error('[Firestore] addApplication failed, using local store:', err);
        }
      }

      const newId = `app-${Date.now()}`;
      const newApp: JobApplication = {
        ...app,
        id: newId,
        user_id: data.user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        status_history: [
          {
            id: `sh-${Date.now()}`,
            status: app.status,
            notes: 'Application created',
            changed_at: new Date().toISOString(),
          },
        ],
      };

      setData((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
      }));
      return newApp;
    },
    [isFirebaseConfigured, firebaseUser, data.user.id]
  );

  const updateApplication = useCallback(
    async (id: string, updates: Partial<JobApplication>): Promise<void> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.updateApplication(id, updates);
        } catch (err) {
          console.error('[Firestore] updateApplication failed, using local store:', err);
        }
      }

      setData((prev) => {
        const existing = prev.applications.find((a) => a.id === id);
        if (!existing) return prev;

        let statusHistory = existing.status_history;
        if (updates.status && updates.status !== existing.status) {
          statusHistory = [
            ...statusHistory,
            {
              id: `sh-${Date.now()}`,
              status: updates.status,
              notes: updates.notes || `Status changed to ${updates.status}`,
              changed_at: new Date().toISOString(),
            },
          ];
        }

        const updatedApps = prev.applications.map((a) =>
          a.id === id
            ? {
                ...a,
                ...updates,
                status_history: statusHistory,
                updated_at: new Date().toISOString(),
              }
            : a
        );

        return {
          ...prev,
          applications: updatedApps,
        };
      });
    },
    [isFirebaseConfigured, firebaseUser]
  );

  const deleteApplication = useCallback(
    async (id: string): Promise<void> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.deleteApplication(id);
        } catch (err) {
          console.error('[Firestore] deleteApplication failed, using local store:', err);
        }
      }

      setData((prev) => ({
        ...prev,
        applications: prev.applications.filter((a) => a.id !== id),
      }));
    },
    [isFirebaseConfigured, firebaseUser]
  );

  // Convert Job Discovery item to tracked application
  const convertJobToApplication = useCallback(
    async (jobId: string) => {
      const job = data.discoveryJobs.find((j) => j.id === jobId);
      if (!job) return { success: false, message: 'Job not found' };

      const duplicate = data.applications.find(
        (a) =>
          a.company_name.toLowerCase() === job.company_name.toLowerCase() &&
          a.role.toLowerCase() === job.role.toLowerCase()
      );
      if (duplicate) {
        return { success: false, message: 'Already exists in your tracked applications!' };
      }

      const newApp = await addApplication({
        company_name: job.company_name,
        role: job.role,
        job_description: job.description,
        application_url: job.application_url,
        location: job.location,
        work_mode: job.work_mode,
        job_type: job.job_type,
        salary_currency: 'INR',
        required_skills: job.skills,
        source: 'career_portal',
        application_date: new Date().toISOString().slice(0, 10),
        deadline: job.deadline,
        status: 'saved',
        priority: 'high',
        notes: `Imported from Job Discovery (${job.source})`,
      });

      return { success: true, app: newApp };
    },
    [data.discoveryJobs, data.applications, addApplication]
  );

  // Resumes CRUD
  const updateResume = useCallback(
    async (id: string, updates: Partial<ResumeVersion>): Promise<void> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.updateResumeDoc(id, updates);
        } catch (err) {
          console.error('[Firestore] updateResumeDoc error:', err);
        }
      }

      setData((prev) => {
        const updatedResumes = prev.resumes.map((r) => {
          if (r.id === id) {
            const merged = { ...r, ...updates, updated_at: new Date().toISOString() };
            const { score } = calculateResumeScore(merged);
            return { ...merged, completeness_score: score };
          }
          return r;
        });
        return { ...prev, resumes: updatedResumes };
      });
    },
    [isFirebaseConfigured, firebaseUser]
  );

  const addResume = useCallback(
    async (title: string, target_role: string): Promise<ResumeVersion> => {
      const baseResume: Omit<ResumeVersion, 'id'> = {
        ...INITIAL_RESUME,
        user_id: firebaseUser?.uid || data.user.id,
        title,
        target_role,
        is_primary: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      if (isFirebaseConfigured && firebaseUser) {
        try {
          const created = await firestoreService.addResumeDoc(firebaseUser.uid, baseResume);
          setData((prev) => ({
            ...prev,
            resumes: [...prev.resumes, created],
          }));
          return created;
        } catch (err) {
          console.error('[Firestore] addResumeDoc error:', err);
        }
      }

      const newResume: ResumeVersion = {
        ...baseResume,
        id: `res-${Date.now()}`,
      };

      setData((prev) => ({
        ...prev,
        resumes: [...prev.resumes, newResume],
      }));
      return newResume;
    },
    [isFirebaseConfigured, firebaseUser, data.user.id]
  );

  const deleteResume = useCallback(
    async (id: string): Promise<void> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.deleteResumeDoc(id);
        } catch (err) {
          console.error('[Firestore] deleteResumeDoc error:', err);
        }
      }

      setData((prev) => ({
        ...prev,
        resumes: prev.resumes.filter((r) => r.id !== id),
      }));
    },
    [isFirebaseConfigured, firebaseUser]
  );

  // Interviews CRUD
  const addInterview = useCallback(
    async (
      interview: Omit<InterviewRecord, 'id' | 'user_id' | 'created_at'>
    ): Promise<InterviewRecord> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          const created = await firestoreService.addInterview(firebaseUser.uid, interview);
          setData((prev) => ({
            ...prev,
            interviews: [created, ...prev.interviews],
          }));
          return created;
        } catch (err) {
          console.error('[Firestore] addInterview error:', err);
        }
      }

      const newRecord: InterviewRecord = {
        ...interview,
        id: `int-${Date.now()}`,
        user_id: data.user.id,
        created_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        interviews: [newRecord, ...prev.interviews],
      }));
      return newRecord;
    },
    [isFirebaseConfigured, firebaseUser, data.user.id]
  );

  const updateInterview = useCallback(
    async (id: string, updates: Partial<InterviewRecord>): Promise<void> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.updateInterview(id, updates);
        } catch (err) {
          console.error('[Firestore] updateInterview error:', err);
        }
      }

      setData((prev) => ({
        ...prev,
        interviews: prev.interviews.map((i) => (i.id === id ? { ...i, ...updates } : i)),
      }));
    },
    [isFirebaseConfigured, firebaseUser]
  );

  const deleteInterview = useCallback(
    async (id: string): Promise<void> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.deleteInterview(id);
        } catch (err) {
          console.error('[Firestore] deleteInterview error:', err);
        }
      }

      setData((prev) => ({
        ...prev,
        interviews: prev.interviews.filter((i) => i.id !== id),
      }));
    },
    [isFirebaseConfigured, firebaseUser]
  );

  // Question Practice
  const saveQuestionAnswer = useCallback(
    async (
      questionId: string,
      starAnswer: { situation: string; task: string; action: string; result: string },
      notes?: string
    ) => {
      const practiceData = {
        question_id: questionId,
        star_answer: starAnswer,
        is_saved: true,
        confidence_level: 5 as const,
        notes,
        updated_at: new Date().toISOString(),
      };

      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.saveQuestionPractice(firebaseUser.uid, questionId, practiceData);
        } catch (err) {
          console.error('[Firestore] saveQuestionPractice error:', err);
        }
      }

      setData((prev) => ({
        ...prev,
        userQuestionPractice: {
          ...prev.userQuestionPractice,
          [questionId]: {
            id: `uqp-${Date.now()}`,
            user_id: prev.user.id,
            ...practiceData,
          },
        },
      }));
    },
    [isFirebaseConfigured, firebaseUser]
  );

  // Quizzes
  const recordQuizAttempt = useCallback(
    async (attempt: Omit<QuizAttempt, 'id' | 'user_id' | 'attempted_at'>): Promise<QuizAttempt> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          const created = await firestoreService.addQuizAttempt(firebaseUser.uid, attempt);
          setData((prev) => ({
            ...prev,
            quizAttempts: [created, ...prev.quizAttempts],
          }));
          return created;
        } catch (err) {
          console.error('[Firestore] addQuizAttempt error:', err);
        }
      }

      const newAttempt: QuizAttempt = {
        ...attempt,
        id: `qa-${Date.now()}`,
        user_id: data.user.id,
        attempted_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        quizAttempts: [newAttempt, ...prev.quizAttempts],
      }));
      return newAttempt;
    },
    [isFirebaseConfigured, firebaseUser, data.user.id]
  );

  // Tasks
  const addTask = useCallback(
    async (task: Omit<StudyTask, 'id' | 'user_id' | 'created_at'>): Promise<StudyTask> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          const created = await firestoreService.addStudyTask(firebaseUser.uid, task);
          setData((prev) => ({
            ...prev,
            studyTasks: [created, ...prev.studyTasks],
          }));
          return created;
        } catch (err) {
          console.error('[Firestore] addStudyTask error:', err);
        }
      }

      const newTask: StudyTask = {
        ...task,
        id: `task-${Date.now()}`,
        user_id: data.user.id,
        created_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        studyTasks: [newTask, ...prev.studyTasks],
      }));
      return newTask;
    },
    [isFirebaseConfigured, firebaseUser, data.user.id]
  );

  const toggleTaskStatus = useCallback(
    async (id: string) => {
      const task = data.studyTasks.find((t) => t.id === id);
      const isDone = task?.status === 'completed';
      const newStatus = isDone ? 'todo' : 'completed';
      const completedAt = isDone ? undefined : new Date().toISOString();

      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.updateStudyTask(id, {
            status: newStatus,
            completed_at: completedAt,
          });
        } catch (err) {
          console.error('[Firestore] updateStudyTask error:', err);
        }
      }

      setData((prev) => ({
        ...prev,
        studyTasks: prev.studyTasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status: newStatus,
                completed_at: completedAt,
              }
            : t
        ),
      }));
    },
    [data.studyTasks, isFirebaseConfigured, firebaseUser]
  );

  // Notifications
  const markNotificationRead = useCallback(
    async (id: string) => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          await firestoreService.markNotificationRead(id);
        } catch (err) {
          console.error('[Firestore] markNotificationRead error:', err);
        }
      }

      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      }));
    },
    [isFirebaseConfigured, firebaseUser]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (isFirebaseConfigured && firebaseUser) {
      try {
        await firestoreService.markAllNotificationsRead(firebaseUser.uid);
      } catch (err) {
        console.error('[Firestore] markAllNotificationsRead error:', err);
      }
    }

    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, is_read: true })),
    }));
  }, [isFirebaseConfigured, firebaseUser]);

  // Campus Drives (Coordinator actions)
  const addCampusDrive = useCallback(
    async (
      drive: Omit<CampusDrive, 'id' | 'campus_id' | 'registration_count' | 'created_at'>
    ): Promise<CampusDrive> => {
      if (isFirebaseConfigured && firebaseUser) {
        try {
          const created = await firestoreService.addCampusDrive('vit-vellore', drive);
          setData((prev) => ({
            ...prev,
            campusDrives: [created, ...prev.campusDrives],
          }));
          return created;
        } catch (err) {
          console.error('[Firestore] addCampusDrive error:', err);
        }
      }

      const newDrive: CampusDrive = {
        ...drive,
        id: `drive-${Date.now()}`,
        campus_id: 'vit-vellore',
        registration_count: 0,
        created_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        campusDrives: [newDrive, ...prev.campusDrives],
      }));
      return newDrive;
    },
    [isFirebaseConfigured, firebaseUser]
  );

  const registerForCampusDrive = useCallback(
    async (driveId: string) => {
      const existing = data.campusRegistrations.find(
        (r) => r.drive_id === driveId && r.student_id === data.user.id
      );
      if (existing) return { success: false, message: 'Already registered for this drive' };

      const regPayload: Omit<CampusRegistration, 'id' | 'drive_id' | 'student_id' | 'registered_at'> = {
        student_name: data.user.full_name,
        student_email: data.user.email,
        branch: data.user.branch,
        cgpa: data.user.cgpa,
        resume_version_title: data.resumes[0]?.title || 'Standard Resume',
        status: 'registered',
      };

      if (isFirebaseConfigured && firebaseUser) {
        try {
          const created = await firestoreService.registerForDrive(driveId, firebaseUser.uid, regPayload);
          setData((prev) => ({
            ...prev,
            campusRegistrations: [...prev.campusRegistrations, created],
            campusDrives: prev.campusDrives.map((d) =>
              d.id === driveId ? { ...d, registration_count: d.registration_count + 1 } : d
            ),
          }));
          return { success: true };
        } catch (err) {
          console.error('[Firestore] registerForDrive error:', err);
        }
      }

      const newReg: CampusRegistration = {
        id: `cr-${Date.now()}`,
        drive_id: driveId,
        student_id: data.user.id,
        registered_at: new Date().toISOString(),
        ...regPayload,
      };

      setData((prev) => ({
        ...prev,
        campusRegistrations: [...prev.campusRegistrations, newReg],
        campusDrives: prev.campusDrives.map((d) =>
          d.id === driveId ? { ...d, registration_count: d.registration_count + 1 } : d
        ),
      }));

      return { success: true };
    },
    [data.campusRegistrations, data.user, data.resumes, isFirebaseConfigured, firebaseUser]
  );

  // Reset store to fresh demo state
  const resetToDemoData = useCallback(() => {
    const fresh = getInitialData();
    setData(fresh);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    }
  }, []);

  const value: PlacementStoreContextType = {
    ...data,
    isLoaded,
    toggleTheme,
    switchRole,
    updateUserProfile,
    addApplication,
    updateApplication,
    deleteApplication,
    convertJobToApplication,
    updateResume,
    addResume,
    deleteResume,
    addInterview,
    updateInterview,
    deleteInterview,
    saveQuestionAnswer,
    recordQuizAttempt,
    addTask,
    toggleTaskStatus,
    markNotificationRead,
    markAllNotificationsRead,
    addCampusDrive,
    registerForCampusDrive,
    resetToDemoData,
  };

  return <PlacementStoreContext.Provider value={value}>{children}</PlacementStoreContext.Provider>;
}

// React custom hook for global state with automatic persistence & context sharing
export function usePlacementStore(): PlacementStoreContextType {
  const context = useContext(PlacementStoreContext);
  if (!context) {
    // Graceful fallback for components rendered outside the provider during tests or SSR
    const initial = getInitialData();
    return {
      ...initial,
      isLoaded: true,
      toggleTheme: () => {},
      switchRole: () => {},
      updateUserProfile: () => {},
      addApplication: async (app) => ({
        ...app,
        id: `app-${Date.now()}`,
        user_id: initial.user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        status_history: [],
      }),
      updateApplication: async () => {},
      deleteApplication: async () => {},
      convertJobToApplication: async () => ({ success: false }),
      updateResume: async () => {},
      addResume: async (title, target_role) => ({
        ...INITIAL_RESUME,
        id: `res-${Date.now()}`,
        title,
        target_role,
        is_primary: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
      deleteResume: async () => {},
      addInterview: async (int) => ({
        ...int,
        id: `int-${Date.now()}`,
        user_id: initial.user.id,
        created_at: new Date().toISOString(),
      }),
      updateInterview: async () => {},
      deleteInterview: async () => {},
      saveQuestionAnswer: async () => {},
      recordQuizAttempt: async (att) => ({
        ...att,
        id: `qa-${Date.now()}`,
        user_id: initial.user.id,
        attempted_at: new Date().toISOString(),
      }),
      addTask: async (task) => ({
        ...task,
        id: `task-${Date.now()}`,
        user_id: initial.user.id,
        created_at: new Date().toISOString(),
      }),
      toggleTaskStatus: async () => {},
      markNotificationRead: async () => {},
      markAllNotificationsRead: async () => {},
      addCampusDrive: async (drive) => ({
        ...drive,
        id: `drive-${Date.now()}`,
        campus_id: 'vit-vellore',
        registration_count: 0,
        created_at: new Date().toISOString(),
      }),
      registerForCampusDrive: async () => ({ success: false }),
      resetToDemoData: () => {},
    };
  }
  return context;
}
