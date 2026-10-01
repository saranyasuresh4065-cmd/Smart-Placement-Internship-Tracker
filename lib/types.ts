export type UserRole = 'student' | 'coordinator' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  college: string;
  degree: string; // e.g. B.Tech, BE, BCA, MCA, B.Sc, M.Tech, MBA
  branch: string; // e.g. CSE, IT, ECE, EEE, AI/DS, Mechanical
  grad_year: number;
  cgpa: number;
  skills: string[];
  preferred_roles: string[];
  preferred_locations: string[];
  target_ctc_lpa?: number;
  bio?: string;
  phone?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  avatar_url?: string;
  onboarding_completed: boolean;
  plan: 'free' | 'pro' | 'campus';
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'shortlisted'
  | 'interview'
  | 'offered'
  | 'rejected'
  | 'withdrawn';

export type WorkMode = 'remote' | 'hybrid' | 'onsite';
export type JobType = 'internship' | 'fulltime' | 'fte_internship';
export type PriorityLevel = 'low' | 'medium' | 'high';

export interface ApplicationStatusHistory {
  id: string;
  status: ApplicationStatus;
  notes?: string;
  changed_at: string;
}

export interface JobApplication {
  id: string;
  user_id: string;
  company_name: string;
  role: string;
  job_description?: string;
  application_url?: string;
  location: string;
  work_mode: WorkMode;
  job_type: JobType;
  salary_currency: 'INR';
  salary_min?: number;
  salary_max?: number;
  salary_type?: 'LPA' | 'per_month'; // e.g., 12 LPA or 40,000/month stipend
  eligibility_cgpa?: number;
  eligible_branches?: string[];
  required_skills: string[];
  source: 'campus' | 'referral' | 'linkedin' | 'career_portal' | 'other';
  application_date: string;
  deadline?: string;
  status: ApplicationStatus;
  priority: PriorityLevel;
  notes?: string;
  recruiter_name?: string;
  recruiter_email?: string;
  recruiter_phone?: string;
  follow_up_date?: string;
  resume_version_id?: string;
  campus_drive_id?: string;
  status_history: ApplicationStatusHistory[];
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  website?: string;
  logo_url?: string;
  description: string;
  typical_roles: string[];
  locations: string[];
  min_cgpa: number;
  eligible_branches: string[];
  selection_rounds: {
    round_number: number;
    name: string;
    description: string;
  }[];
  average_ctc_lpa: number;
  highest_ctc_lpa: number;
  is_campus_partner: boolean;
  created_at: string;
}

export interface CompanyNote {
  id: string;
  user_id: string;
  company_id: string;
  notes: string;
  checklist: { id: string; label: string; completed: boolean }[];
  is_favorite: boolean;
  updated_at: string;
}

export interface JobListing {
  id: string;
  company_id?: string;
  company_name: string;
  role: string;
  description: string;
  location: string;
  work_mode: WorkMode;
  job_type: JobType;
  salary_range: string;
  eligibility: string;
  skills: string[];
  deadline: string;
  application_url: string;
  is_verified: boolean;
  source: string;
  posted_at: string;
}

export interface ResumeVersion {
  id: string;
  user_id: string;
  title: string;
  target_role: string;
  is_primary: boolean;
  personal_info: {
    full_name: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
    summary: string;
  };
  education: {
    id: string;
    institution: string;
    degree: string;
    branch: string;
    start_year: number;
    end_year: number;
    cgpa_or_percentage: string;
  }[];
  work_experience: {
    id: string;
    company: string;
    role: string;
    location: string;
    start_date: string;
    end_date: string;
    is_current: boolean;
    bullets: string[];
  }[];
  projects: {
    id: string;
    title: string;
    technologies: string[];
    live_url?: string;
    github_url?: string;
    description_bullets: string[];
  }[];
  skills: {
    category: string; // e.g. Languages, Frameworks, Developer Tools, Core CS
    items: string[];
  }[];
  certifications: {
    id: string;
    name: string;
    issuer: string;
    issue_date: string;
    credential_url?: string;
  }[];
  achievements: string[];
  completeness_score: number;
  pdf_storage_path?: string;
  created_at: string;
  updated_at: string;
}

export type InterviewRoundType =
  | 'technical'
  | 'hr'
  | 'managerial'
  | 'coding'
  | 'system_design'
  | 'group_discussion';

export interface InterviewRecord {
  id: string;
  user_id: string;
  application_id?: string;
  company_name: string;
  role: string;
  interview_date: string; // ISO datetime
  round_name: string;
  round_type: InterviewRoundType;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  meeting_link?: string;
  interviewer_details?: string;
  preparation_notes?: string;
  feedback_notes?: string;
  self_rating_tech?: number; // 1-5
  self_rating_comm?: number; // 1-5
  self_rating_overall?: number; // 1-5
  result?: 'passed' | 'failed' | 'pending';
  created_at: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'technical' | 'hr' | 'behavioral' | 'group_discussion';
  subcategory: string;
  question: string;
  answer_guide: string;
  star_tips?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  company_tags?: string[];
}

export interface UserQuestionPractice {
  id: string;
  user_id: string;
  question_id: string;
  user_answer?: string;
  star_answer?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  is_saved: boolean;
  confidence_level?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  updated_at: string;
}

export type PracticeCategory =
  | 'quant'
  | 'logical'
  | 'verbal'
  | 'python'
  | 'java'
  | 'sql'
  | 'dsa'
  | 'core_cs';

export interface PracticeQuestion {
  id: string;
  category: PracticeCategory;
  topic: string;
  question: string;
  options: string[];
  correct_option_index: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  category: PracticeCategory;
  score: number;
  total_questions: number;
  time_spent_seconds: number;
  answers: {
    question_id: string;
    selected_option: number;
    is_correct: boolean;
  }[];
  attempted_at: string;
}

export type StudyTaskCategory =
  | 'dsa'
  | 'aptitude'
  | 'core_cs'
  | 'projects'
  | 'resume'
  | 'mock_interview'
  | 'other';

export interface StudyTask {
  id: string;
  user_id: string;
  title: string;
  category: StudyTaskCategory;
  priority: PriorityLevel;
  due_date: string;
  status: 'todo' | 'in_progress' | 'completed';
  roadmap_id?: string;
  notes?: string;
  completed_at?: string;
  created_at: string;
}

export interface CareerRoadmap {
  id: string;
  title: string;
  description: string;
  duration_weeks: number;
  category: StudyTaskCategory;
  milestones: {
    week: number;
    title: string;
    tasks: string[];
  }[];
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'interview' | 'deadline' | 'followup' | 'task' | 'drive' | 'system';
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface CampusDrive {
  id: string;
  campus_id: string;
  company_name: string;
  role: string;
  drive_date: string;
  deadline: string;
  ctc_lpa: number;
  min_cgpa: number;
  eligible_branches: string[];
  selection_process: string[];
  rounds_count: number;
  registration_count: number;
  status: 'upcoming' | 'ongoing' | 'shortlisting' | 'completed' | 'cancelled';
  announcements: {
    id: string;
    title: string;
    content: string;
    posted_at: string;
  }[];
  created_at: string;
}

export interface CampusRegistration {
  id: string;
  drive_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  branch: string;
  cgpa: number;
  resume_version_title?: string;
  status: 'registered' | 'shortlisted' | 'interview' | 'selected' | 'rejected';
  registered_at: string;
}

export interface SubscriptionPlan {
  id: 'free' | 'pro' | 'campus';
  name: string;
  price_inr: number;
  billing_cycle: 'monthly' | 'yearly' | 'custom';
  popular?: boolean;
  limits: {
    max_applications: number;
    max_resumes: number;
    has_ai_mock_feedback: boolean;
    has_unlimited_aptitude: boolean;
    has_campus_drives: boolean;
  };
  features: string[];
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  action: string;
  target_type: string;
  target_id: string;
  details: string;
  created_at: string;
}
