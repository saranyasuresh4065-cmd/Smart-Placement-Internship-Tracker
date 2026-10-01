-- ==============================================================================
-- PlacementPilot - Production PostgreSQL Schema with Row Level Security (RLS)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
CREATE TYPE user_role AS ENUM ('student', 'coordinator', 'admin');
CREATE TYPE application_status AS ENUM ('saved', 'applied', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn');
CREATE TYPE work_mode AS ENUM ('remote', 'hybrid', 'onsite');
CREATE TYPE job_type AS ENUM ('internship', 'fulltime', 'fte_internship');
CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high');
CREATE TYPE plan_tier AS ENUM ('free', 'pro', 'campus');

-- 3. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    college TEXT NOT NULL DEFAULT '',
    degree TEXT NOT NULL DEFAULT 'B.Tech',
    branch TEXT NOT NULL DEFAULT 'CSE',
    grad_year INT NOT NULL DEFAULT 2026,
    cgpa NUMERIC(4, 2) DEFAULT 0.0,
    skills TEXT[] DEFAULT '{}',
    preferred_roles TEXT[] DEFAULT '{}',
    preferred_locations TEXT[] DEFAULT '{}',
    target_ctc_lpa NUMERIC(6, 2) DEFAULT NULL,
    bio TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    linkedin_url TEXT DEFAULT '',
    github_url TEXT DEFAULT '',
    portfolio_url TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '',
    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    plan plan_tier NOT NULL DEFAULT 'free',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CAMPUSES & MEMBERSHIPS (Multi-tenant college governance)
CREATE TABLE IF NOT EXISTS campuses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    location TEXT NOT NULL,
    state TEXT NOT NULL,
    website TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campus_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'student',
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(campus_id, user_id)
);

-- 5. COMPANIES & DIRECTORY
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    industry TEXT NOT NULL,
    website TEXT,
    logo_url TEXT,
    description TEXT NOT NULL,
    typical_roles TEXT[] DEFAULT '{}',
    locations TEXT[] DEFAULT '{}',
    min_cgpa NUMERIC(4, 2) DEFAULT 6.0,
    eligible_branches TEXT[] DEFAULT '{}',
    selection_rounds JSONB NOT NULL DEFAULT '[]'::jsonb,
    average_ctc_lpa NUMERIC(6, 2) DEFAULT 0.0,
    highest_ctc_lpa NUMERIC(6, 2) DEFAULT 0.0,
    is_campus_partner BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS company_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    notes TEXT DEFAULT '',
    checklist JSONB DEFAULT '[]'::jsonb,
    is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, company_id)
);

-- 6. PUBLIC JOB LISTINGS & SAVED JOBS
CREATE TABLE IF NOT EXISTS job_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    company_name TEXT NOT NULL,
    role TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    work_mode work_mode NOT NULL DEFAULT 'onsite',
    job_type job_type NOT NULL DEFAULT 'fulltime',
    salary_range TEXT NOT NULL,
    eligibility TEXT NOT NULL,
    skills TEXT[] DEFAULT '{}',
    deadline DATE,
    application_url TEXT NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT TRUE,
    source TEXT NOT NULL DEFAULT 'PlacementPilot',
    posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saved_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES job_listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, listing_id)
);

-- 7. RESUME VERSIONS
CREATE TABLE IF NOT EXISTS resume_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    target_role TEXT NOT NULL DEFAULT '',
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    personal_info JSONB NOT NULL DEFAULT '{}'::jsonb,
    education JSONB NOT NULL DEFAULT '[]'::jsonb,
    work_experience JSONB NOT NULL DEFAULT '[]'::jsonb,
    projects JSONB NOT NULL DEFAULT '[]'::jsonb,
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
    achievements TEXT[] DEFAULT '{}',
    completeness_score INT NOT NULL DEFAULT 0,
    pdf_storage_path TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. JOB APPLICATIONS & STATUS HISTORY
CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    role TEXT NOT NULL,
    job_description TEXT,
    application_url TEXT,
    location TEXT NOT NULL DEFAULT 'India',
    work_mode work_mode NOT NULL DEFAULT 'onsite',
    job_type job_type NOT NULL DEFAULT 'fulltime',
    salary_currency TEXT NOT NULL DEFAULT 'INR',
    salary_min NUMERIC(10, 2),
    salary_max NUMERIC(10, 2),
    salary_type TEXT NOT NULL DEFAULT 'LPA',
    eligibility_cgpa NUMERIC(4, 2),
    eligible_branches TEXT[] DEFAULT '{}',
    required_skills TEXT[] DEFAULT '{}',
    source TEXT NOT NULL DEFAULT 'campus',
    application_date DATE NOT NULL DEFAULT CURRENT_DATE,
    deadline DATE,
    status application_status NOT NULL DEFAULT 'applied',
    priority priority_level NOT NULL DEFAULT 'medium',
    notes TEXT,
    recruiter_name TEXT,
    recruiter_email TEXT,
    recruiter_phone TEXT,
    follow_up_date DATE,
    resume_version_id UUID REFERENCES resume_versions(id) ON DELETE SET NULL,
    campus_drive_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS application_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    status application_status NOT NULL,
    notes TEXT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. INTERVIEWS & PREPARATION
CREATE TABLE IF NOT EXISTS interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    application_id UUID REFERENCES applications(id) ON DELETE SET NULL,
    company_name TEXT NOT NULL,
    role TEXT NOT NULL,
    interview_date TIMESTAMPTZ NOT NULL,
    round_name TEXT NOT NULL,
    round_type TEXT NOT NULL DEFAULT 'technical',
    status TEXT NOT NULL DEFAULT 'scheduled',
    meeting_link TEXT,
    interviewer_details TEXT,
    preparation_notes TEXT,
    feedback_notes TEXT,
    self_rating_tech INT CHECK (self_rating_tech BETWEEN 1 AND 5),
    self_rating_comm INT CHECK (self_rating_comm BETWEEN 1 AND 5),
    self_rating_overall INT CHECK (self_rating_overall BETWEEN 1 AND 5),
    result TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interview_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL,
    subcategory TEXT NOT NULL,
    question TEXT NOT NULL,
    answer_guide TEXT NOT NULL,
    star_tips JSONB DEFAULT NULL,
    difficulty TEXT NOT NULL DEFAULT 'medium',
    tags TEXT[] DEFAULT '{}',
    company_tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_question_practice (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
    user_answer TEXT,
    star_answer JSONB,
    is_saved BOOLEAN NOT NULL DEFAULT FALSE,
    confidence_level INT CHECK (confidence_level BETWEEN 1 AND 5),
    notes TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, question_id)
);

-- 10. APTITUDE & TECHNICAL PRACTICE
CREATE TABLE IF NOT EXISTS practice_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL,
    topic TEXT NOT NULL,
    question TEXT NOT NULL,
    options TEXT[] NOT NULL,
    correct_option_index INT NOT NULL,
    explanation TEXT NOT NULL,
    difficulty TEXT NOT NULL DEFAULT 'easy',
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    time_spent_seconds INT NOT NULL,
    answers JSONB NOT NULL DEFAULT '[]'::jsonb,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. STUDY TASKS & ROADMAP
CREATE TABLE IF NOT EXISTS study_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'dsa',
    priority priority_level NOT NULL DEFAULT 'medium',
    due_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'todo',
    roadmap_id TEXT,
    notes TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'system',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    link TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. CAMPUS DRIVES & REGISTRATIONS (Coordinator Portal)
CREATE TABLE IF NOT EXISTS campus_drives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    role TEXT NOT NULL,
    drive_date DATE NOT NULL,
    deadline DATE NOT NULL,
    ctc_lpa NUMERIC(6, 2) NOT NULL,
    min_cgpa NUMERIC(4, 2) NOT NULL DEFAULT 6.0,
    eligible_branches TEXT[] DEFAULT '{}',
    selection_process TEXT[] DEFAULT '{}',
    rounds_count INT NOT NULL DEFAULT 3,
    registration_count INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'upcoming',
    announcements JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campus_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    drive_id UUID NOT NULL REFERENCES campus_drives(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    branch TEXT NOT NULL,
    cgpa NUMERIC(4, 2) NOT NULL,
    resume_version_title TEXT,
    status TEXT NOT NULL DEFAULT 'registered',
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(drive_id, student_id)
);

-- 14. SUBSCRIPTION PLANS & ENTITLEMENTS
CREATE TABLE IF NOT EXISTS subscription_plans (
    id plan_tier PRIMARY KEY,
    name TEXT NOT NULL,
    price_inr INT NOT NULL,
    billing_cycle TEXT NOT NULL DEFAULT 'monthly',
    max_applications INT NOT NULL,
    max_resumes INT NOT NULL,
    has_ai_mock_feedback BOOLEAN NOT NULL DEFAULT FALSE,
    has_unlimited_aptitude BOOLEAN NOT NULL DEFAULT FALSE,
    has_campus_drives BOOLEAN NOT NULL DEFAULT FALSE,
    features TEXT[] DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    plan_id plan_tier NOT NULL REFERENCES subscription_plans(id),
    status TEXT NOT NULL DEFAULT 'active',
    current_period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    current_period_end TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    payment_provider TEXT DEFAULT 'simulation',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. AUDIT LOGS (Admin only)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    details TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR HIGH QUERY PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_interviews_user_id ON interviews(user_id);
CREATE INDEX IF NOT EXISTS idx_resume_versions_user_id ON resume_versions(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_study_tasks_user_id ON study_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_campus_drives_campus_id ON campus_drives(campus_id);
CREATE INDEX IF NOT EXISTS idx_campus_registrations_drive_id ON campus_registrations(drive_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all user-facing tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_question_practice ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE campus_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE campus_drives ENABLE ROW LEVEL SECURITY;
ALTER TABLE campus_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES
CREATE POLICY "Public profiles are readable by authenticated users"
ON profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- 2. APPLICATIONS (Strict multi-tenant student isolation)
CREATE POLICY "Users view only their own applications"
ON applications FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users create their own applications"
ON applications FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update their own applications"
ON applications FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users delete their own applications"
ON applications FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- 3. APPLICATION STATUS HISTORY
CREATE POLICY "Users view their application status history"
ON application_status_history FOR SELECT TO authenticated
USING (EXISTS (
    SELECT 1 FROM applications WHERE applications.id = application_status_history.application_id AND applications.user_id = auth.uid()
));

CREATE POLICY "Users insert application status history"
ON application_status_history FOR INSERT TO authenticated
WITH CHECK (EXISTS (
    SELECT 1 FROM applications WHERE applications.id = application_status_history.application_id AND applications.user_id = auth.uid()
));

-- 4. RESUMES
CREATE POLICY "Users view only their own resumes"
ON resume_versions FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users manage their own resumes"
ON resume_versions FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 5. INTERVIEWS
CREATE POLICY "Users view only their own interviews"
ON interviews FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users manage their own interviews"
ON interviews FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 6. COMPANY NOTES (Private student research)
CREATE POLICY "Users manage only their own company notes"
ON company_notes FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 7. SAVED JOBS & PRACTICE
CREATE POLICY "Users manage their own saved jobs"
ON saved_jobs FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage their own question practice notes"
ON user_question_practice FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage their own quiz attempts"
ON quiz_attempts FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage their own study tasks"
ON study_tasks FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage their own notifications"
ON notifications FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 8. PUBLIC CONTENT (Companies, Practice Questions, Question Bank, Plans)
CREATE POLICY "Anyone authenticated can view companies"
ON companies FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone authenticated can view job listings"
ON job_listings FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone authenticated can view interview questions"
ON interview_questions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone authenticated can view practice questions"
ON practice_questions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone can view subscription plans"
ON subscription_plans FOR SELECT TO authenticated USING (true);

-- 9. CAMPUS DRIVES & REGISTRATIONS (Scoping for College Coordinators)
CREATE POLICY "Students and coordinators can view drives for their campus"
ON campus_drives FOR SELECT TO authenticated USING (true);

CREATE POLICY "Coordinators can create and manage drives"
ON campus_drives FOR ALL TO authenticated
USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'coordinator' OR profiles.role = 'admin')
));

CREATE POLICY "Students view and register for campus drives"
ON campus_registrations FOR SELECT TO authenticated
USING (student_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'coordinator' OR profiles.role = 'admin')
));

CREATE POLICY "Students insert their own registration"
ON campus_registrations FOR INSERT TO authenticated
WITH CHECK (student_id = auth.uid());

-- 10. AUDIT LOGS (Admin only)
CREATE POLICY "Only admins can view audit logs"
ON audit_logs FOR SELECT TO authenticated
USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
));
