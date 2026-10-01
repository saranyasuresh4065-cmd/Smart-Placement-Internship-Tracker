// lib/firebase/firestore-service.ts
// All Firestore read/write operations for PlacementPilot.
// Called from client components — uses the Firebase Web SDK (not Admin).

import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  Timestamp,
  writeBatch,
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from './client';
import {
  JobApplication,
  ResumeVersion,
  InterviewRecord,
  QuizAttempt,
  StudyTask,
  NotificationItem,
  CampusDrive,
  CampusRegistration,
  CompanyNote,
  UserQuestionPractice,
  ApplicationStatus,
} from '@/lib/types';

// ─── Guard ────────────────────────────────────────────────────────────────────

function requireDb() {
  if (!db) throw new Error('Firestore is not initialised. Set Firebase env vars in .env.local.');
  return db;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Convert Firestore Timestamps to ISO strings recursively on a plain object */
function convertTimestamps<T>(data: Record<string, unknown>): T {
  const result: Record<string, unknown> = { ...data };
  for (const key of Object.keys(result)) {
    if (result[key] instanceof Timestamp) {
      result[key] = (result[key] as Timestamp).toDate().toISOString();
    } else if (result[key] !== null && typeof result[key] === 'object') {
      result[key] = convertTimestamps(result[key] as Record<string, unknown>);
    }
  }
  return result as T;
}

function docToObj<T>(snap: DocumentSnapshot | QueryDocumentSnapshot): T {
  const data = snap.data() ?? {};
  return convertTimestamps<T>({ id: snap.id, ...data });
}

// ─── Applications ─────────────────────────────────────────────────────────────

export async function getApplications(userId: string): Promise<JobApplication[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'applications'),
    where('user_id', '==', userId),
    orderBy('created_at', 'desc')
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<JobApplication>(d));
}

export async function addApplication(
  userId: string,
  data: Omit<JobApplication, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'status_history'>
): Promise<JobApplication> {
  const fsDb = requireDb();
  const now = serverTimestamp();
  const payload = {
    ...data,
    user_id: userId,
    status_history: [
      {
        id: `sh-${Date.now()}`,
        status: data.status,
        notes: 'Application created',
        changed_at: new Date().toISOString(),
      },
    ],
    created_at: now,
    updated_at: now,
  };
  const ref = await addDoc(collection(fsDb, 'applications'), payload);
  return { ...data, id: ref.id, user_id: userId, status_history: payload.status_history, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
}

export async function updateApplication(id: string, updates: Partial<JobApplication>): Promise<void> {
  const fsDb = requireDb();
  await updateDoc(doc(fsDb, 'applications', id), {
    ...updates,
    updated_at: serverTimestamp(),
  });
}

export async function deleteApplication(id: string): Promise<void> {
  const fsDb = requireDb();
  await deleteDoc(doc(fsDb, 'applications', id));
}

// ─── Resumes ──────────────────────────────────────────────────────────────────

export async function getResumes(userId: string): Promise<ResumeVersion[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'resumes'),
    where('user_id', '==', userId),
    orderBy('created_at', 'desc')
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<ResumeVersion>(d));
}

export async function addResumeDoc(userId: string, data: Omit<ResumeVersion, 'id'>): Promise<ResumeVersion> {
  const fsDb = requireDb();
  const payload = { ...data, user_id: userId, created_at: serverTimestamp(), updated_at: serverTimestamp() };
  const ref = await addDoc(collection(fsDb, 'resumes'), payload);
  return { ...data, id: ref.id };
}

export async function updateResumeDoc(id: string, updates: Partial<ResumeVersion>): Promise<void> {
  const fsDb = requireDb();
  await updateDoc(doc(fsDb, 'resumes', id), { ...updates, updated_at: serverTimestamp() });
}

export async function deleteResumeDoc(id: string): Promise<void> {
  const fsDb = requireDb();
  await deleteDoc(doc(fsDb, 'resumes', id));
}

// ─── Resume PDF Storage path record ──────────────────────────────────────────

export async function updateResumePdfPath(resumeId: string, storagePath: string): Promise<void> {
  const fsDb = requireDb();
  await updateDoc(doc(fsDb, 'resumes', resumeId), {
    pdf_storage_path: storagePath,
    updated_at: serverTimestamp(),
  });
}

// ─── Interviews ───────────────────────────────────────────────────────────────

export async function getInterviews(userId: string): Promise<InterviewRecord[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'interviews'),
    where('user_id', '==', userId),
    orderBy('interview_date', 'desc')
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<InterviewRecord>(d));
}

export async function addInterview(userId: string, data: Omit<InterviewRecord, 'id' | 'user_id' | 'created_at'>): Promise<InterviewRecord> {
  const fsDb = requireDb();
  const payload = { ...data, user_id: userId, created_at: serverTimestamp() };
  const ref = await addDoc(collection(fsDb, 'interviews'), payload);
  return { ...data, id: ref.id, user_id: userId, created_at: new Date().toISOString() };
}

export async function updateInterview(id: string, updates: Partial<InterviewRecord>): Promise<void> {
  const fsDb = requireDb();
  await updateDoc(doc(fsDb, 'interviews', id), updates);
}

export async function deleteInterview(id: string): Promise<void> {
  const fsDb = requireDb();
  await deleteDoc(doc(fsDb, 'interviews', id));
}

// ─── Quiz Attempts ────────────────────────────────────────────────────────────

export async function getQuizAttempts(userId: string): Promise<QuizAttempt[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'quiz_attempts'),
    where('user_id', '==', userId),
    orderBy('attempted_at', 'desc'),
    limit(50)
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<QuizAttempt>(d));
}

export async function addQuizAttempt(userId: string, data: Omit<QuizAttempt, 'id' | 'user_id' | 'attempted_at'>): Promise<QuizAttempt> {
  const fsDb = requireDb();
  const payload = { ...data, user_id: userId, attempted_at: serverTimestamp() };
  const ref = await addDoc(collection(fsDb, 'quiz_attempts'), payload);
  return { ...data, id: ref.id, user_id: userId, attempted_at: new Date().toISOString() };
}

// ─── Study Tasks ──────────────────────────────────────────────────────────────

export async function getStudyTasks(userId: string): Promise<StudyTask[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'study_tasks'),
    where('user_id', '==', userId),
    orderBy('created_at', 'desc')
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<StudyTask>(d));
}

export async function addStudyTask(userId: string, data: Omit<StudyTask, 'id' | 'user_id' | 'created_at'>): Promise<StudyTask> {
  const fsDb = requireDb();
  const payload = { ...data, user_id: userId, created_at: serverTimestamp() };
  const ref = await addDoc(collection(fsDb, 'study_tasks'), payload);
  return { ...data, id: ref.id, user_id: userId, created_at: new Date().toISOString() };
}

export async function updateStudyTask(id: string, updates: Partial<StudyTask>): Promise<void> {
  const fsDb = requireDb();
  await updateDoc(doc(fsDb, 'study_tasks', id), updates);
}

export async function deleteStudyTask(id: string): Promise<void> {
  const fsDb = requireDb();
  await deleteDoc(doc(fsDb, 'study_tasks', id));
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getNotifications(userId: string): Promise<NotificationItem[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'notifications'),
    where('user_id', '==', userId),
    orderBy('created_at', 'desc'),
    limit(30)
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<NotificationItem>(d));
}

export async function markNotificationRead(id: string): Promise<void> {
  const fsDb = requireDb();
  await updateDoc(doc(fsDb, 'notifications', id), { is_read: true });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'notifications'),
    where('user_id', '==', userId),
    where('is_read', '==', false)
  );
  const snaps = await getDocs(q);
  const batch = writeBatch(fsDb);
  snaps.docs.forEach((d) => batch.update(d.ref, { is_read: true }));
  await batch.commit();
}

export async function createNotification(
  userId: string,
  data: Omit<NotificationItem, 'id' | 'user_id' | 'created_at'>
): Promise<void> {
  const fsDb = requireDb();
  await addDoc(collection(fsDb, 'notifications'), {
    ...data,
    user_id: userId,
    created_at: serverTimestamp(),
  });
}

// ─── Campus Drives ────────────────────────────────────────────────────────────

export async function getCampusDrives(campusId: string): Promise<CampusDrive[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'campus_drives'),
    where('campus_id', '==', campusId),
    orderBy('drive_date', 'desc')
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<CampusDrive>(d));
}

export async function addCampusDrive(
  campusId: string,
  data: Omit<CampusDrive, 'id' | 'campus_id' | 'registration_count' | 'created_at'>
): Promise<CampusDrive> {
  const fsDb = requireDb();
  const payload = { ...data, campus_id: campusId, registration_count: 0, created_at: serverTimestamp() };
  const ref = await addDoc(collection(fsDb, 'campus_drives'), payload);
  return { ...data, id: ref.id, campus_id: campusId, registration_count: 0, created_at: new Date().toISOString() };
}

// ─── Campus Registrations ─────────────────────────────────────────────────────

export async function registerForDrive(
  driveId: string,
  userId: string,
  data: Omit<CampusRegistration, 'id' | 'drive_id' | 'student_id' | 'registered_at'>
): Promise<CampusRegistration> {
  const fsDb = requireDb();
  const payload = { ...data, drive_id: driveId, student_id: userId, registered_at: serverTimestamp() };
  const ref = await addDoc(collection(fsDb, 'campus_registrations'), payload);
  // Increment registration count on the drive
  await updateDoc(doc(fsDb, 'campus_drives', driveId), {
    registration_count: ((await getDoc(doc(fsDb, 'campus_drives', driveId))).data()?.registration_count ?? 0) + 1,
  });
  return { ...data, id: ref.id, drive_id: driveId, student_id: userId, registered_at: new Date().toISOString() };
}

export async function getRegistrationsForDrive(driveId: string): Promise<CampusRegistration[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'campus_registrations'),
    where('drive_id', '==', driveId)
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<CampusRegistration>(d));
}

// ─── Company Notes ────────────────────────────────────────────────────────────

export async function getCompanyNote(userId: string, companyId: string): Promise<CompanyNote | null> {
  const fsDb = requireDb();
  const id = `${userId}_${companyId}`;
  const snap = await getDoc(doc(fsDb, 'company_notes', id));
  if (!snap.exists()) return null;
  return docToObj<CompanyNote>(snap);
}

export async function upsertCompanyNote(userId: string, companyId: string, data: Partial<CompanyNote>): Promise<void> {
  const fsDb = requireDb();
  const id = `${userId}_${companyId}`;
  await setDoc(doc(fsDb, 'company_notes', id), {
    ...data,
    id,
    user_id: userId,
    company_id: companyId,
    updated_at: serverTimestamp(),
  }, { merge: true });
}

// ─── User Question Practice ────────────────────────────────────────────────────

export async function getUserQuestionPractice(userId: string): Promise<Record<string, UserQuestionPractice>> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'question_practice'),
    where('user_id', '==', userId)
  );
  const snaps = await getDocs(q);
  const result: Record<string, UserQuestionPractice> = {};
  snaps.docs.forEach((d) => {
    const obj = docToObj<UserQuestionPractice>(d);
    result[obj.question_id] = obj;
  });
  return result;
}

export async function saveQuestionPractice(
  userId: string,
  questionId: string,
  data: Partial<UserQuestionPractice>
): Promise<void> {
  const fsDb = requireDb();
  const id = `${userId}_${questionId}`;
  await setDoc(doc(fsDb, 'question_practice', id), {
    ...data,
    id,
    user_id: userId,
    question_id: questionId,
    updated_at: serverTimestamp(),
  }, { merge: true });
}

// ─── Audit Logs (admin-write via server) ──────────────────────────────────────

export async function getAuditLogs(limitCount = 50) {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'audit_logs'),
    orderBy('created_at', 'desc'),
    limit(limitCount)
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj(d));
}

// ─── Additional Campus & Admin Queries ────────────────────────────────────────

export async function getAllCampusDrives(): Promise<CampusDrive[]> {
  const fsDb = requireDb();
  const q = query(collection(fsDb, 'campus_drives'), orderBy('drive_date', 'desc'));
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<CampusDrive>(d));
}

export async function deleteCampusDrive(id: string): Promise<void> {
  const fsDb = requireDb();
  await deleteDoc(doc(fsDb, 'campus_drives', id));
}

export async function getStudentCampusRegistrations(studentId: string): Promise<CampusRegistration[]> {
  const fsDb = requireDb();
  const q = query(
    collection(fsDb, 'campus_registrations'),
    where('student_id', '==', studentId)
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj<CampusRegistration>(d));
}

export async function updateCampusRegistrationStatus(
  regId: string,
  status: CampusRegistration['status']
): Promise<void> {
  const fsDb = requireDb();
  await updateDoc(doc(fsDb, 'campus_registrations', regId), { status });
}

export async function getAllUsers(limitCount = 100): Promise<any[]> {
  const fsDb = requireDb();
  const q = query(collection(fsDb, 'users'), limit(limitCount));
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => docToObj(d));
}
