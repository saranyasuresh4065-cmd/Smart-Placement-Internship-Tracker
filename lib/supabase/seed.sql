-- ==============================================================================
-- PlacementPilot - Seed Data for PostgreSQL / Supabase
-- ==============================================================================

-- 1. SUBSCRIPTION PLANS
INSERT INTO subscription_plans (id, name, price_inr, billing_cycle, max_applications, max_resumes, has_ai_mock_feedback, has_unlimited_aptitude, has_campus_drives, features)
VALUES 
('free', 'Free Student', 0, 'monthly', 15, 1, false, false, false, ARRAY[
    'Track up to 15 job & internship applications',
    '1 ATS-optimized resume builder version',
    'Basic interview question bank',
    '5 daily aptitude practice quizzes',
    'Standard community support'
]),
('pro', 'Placement Pro', 299, 'monthly', 9999, 10, true, true, true, ARRAY[
    'Unlimited application tracking with Kanban & table views',
    'Up to 10 tailored resume versions & instant PDF export',
    'STAR method interview answer builder with AI feedback',
    'Unlimited aptitude & technical practice quizzes',
    'Company hiring rounds & placement history database',
    'Application deadline & interview email alerts'
]),
('campus', 'Campus Enterprise', 1999, 'yearly', 9999, 20, true, true, true, ARRAY[
    'All Pro features for every enrolled campus student',
    'Campus Placement Cell (TPO) coordinator portal',
    'Company drive management & registration shortlisting',
    'Student eligibility filtering by CGPA & branch',
    'Dedicated placement analytics & coordinator reports'
])
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    price_inr = EXCLUDED.price_inr,
    features = EXCLUDED.features;

-- 2. SAMPLE CAMPUS
INSERT INTO campuses (id, name, slug, location, state, website)
VALUES 
('c0000000-0000-0000-0000-000000000001', 'Vellore Institute of Technology', 'vit-vellore', 'Vellore', 'Tamil Nadu', 'https://vit.ac.in'),
('c0000000-0000-0000-0000-000000000002', 'National Institute of Technology Trichy', 'nitt', 'Tiruchirappalli', 'Tamil Nadu', 'https://nitt.edu'),
('c0000000-0000-0000-0000-000000000003', 'Delhi Technological University', 'dtu', 'New Delhi', 'Delhi', 'https://dtu.ac.in')
ON CONFLICT (slug) DO NOTHING;

-- 3. SAMPLE COMPANIES
INSERT INTO companies (name, industry, website, description, typical_roles, locations, min_cgpa, eligible_branches, average_ctc_lpa, highest_ctc_lpa, is_campus_partner, selection_rounds)
VALUES
(
    'Razorpay', 
    'FinTech / Payments', 
    'https://razorpay.com', 
    'India leading full-stack financial solutions platform powering business banking, payment gateway, and payroll.', 
    ARRAY['Software Development Engineer I', 'Frontend Engineer', 'Product Analyst'], 
    ARRAY['Bengaluru', 'Remote'], 
    7.5, 
    ARRAY['CSE', 'IT', 'ECE', 'AI/DS'], 
    22.0, 
    30.0, 
    true, 
    '[{"round_number": 1, "name": "Online Coding Assessment", "description": "2 DSA problems on HackerRank (90 mins)"}, {"round_number": 2, "name": "Technical Round 1", "description": "Trees, Graphs, DP & live problem solving"}, {"round_number": 3, "name": "Technical Round 2", "description": "LLD, OOPS, Schema design & Project deep dive"}, {"round_number": 4, "name": "Culture & Leadership", "description": "Values, ownership mindset, STAR behavioral scenarios"}]'::jsonb
),
(
    'Swiggy', 
    'Consumer Tech / Quick Commerce', 
    'https://swiggy.com', 
    'India premier on-demand convenience platform operating across food delivery, Instamart, and dining.', 
    ARRAY['SDE-1 (Backend)', 'SDE-1 (Frontend)', 'Associate Data Scientist'], 
    ARRAY['Bengaluru', 'Hyderabad'], 
    7.0, 
    ARRAY['All Engineering Branches'], 
    24.5, 
    33.0, 
    true, 
    '[{"round_number": 1, "name": "Aptitude & Coding Round", "description": "3 algorithmic problems (90 mins)"}, {"round_number": 2, "name": "Technical Round 1", "description": "Data structures, memory & pointers"}, {"round_number": 3, "name": "Technical Round 2", "description": "Microservices, REST, caching, concurrency"}, {"round_number": 4, "name": "Managerial & HR", "description": "Past projects, conflict resolution, fitment"}]'::jsonb
),
(
    'Tata Consultancy Services', 
    'IT Services & Consulting', 
    'https://tcs.com', 
    'Global leader in IT services, consulting, and business solutions present in 55 countries.', 
    ARRAY['Ninja', 'Digital', 'Prime'], 
    ARRAY['Bengaluru', 'Pune', 'Hyderabad', 'Chennai', 'Mumbai', 'Noida'], 
    6.0, 
    ARRAY['All Engineering Streams', 'MCA'], 
    7.0, 
    11.5, 
    true, 
    '[{"round_number": 1, "name": "TCS NQT", "description": "Cognitive + Programming logic & hands-on coding"}, {"round_number": 2, "name": "Technical Interview", "description": "Core C/C++/Java/Python, DBMS, basic DSA"}, {"round_number": 3, "name": "HR Interview", "description": "Willingness to relocate, work shifts, project questions"}]'::jsonb
)
ON CONFLICT (name) DO NOTHING;

-- 4. SAMPLE PUBLIC JOB LISTINGS
INSERT INTO job_listings (company_name, role, description, location, work_mode, job_type, salary_range, eligibility, skills, deadline, application_url, is_verified, source)
VALUES
(
    'Razorpay', 
    'SDE-1 (Graduate 2026)', 
    'Design and build high-throughput payment transaction pipelines. Work with Go, Java, and Redis.', 
    'Bengaluru (Hybrid)', 
    'hybrid', 
    'fulltime', 
    '₹20 - 24 LPA', 
    'B.Tech/BE in CSE/IT/ECE (Min 7.5 CGPA, 2026 Batch)', 
    ARRAY['Java', 'Golang', 'SQL', 'Data Structures', 'Microservices'], 
    '2026-10-15', 
    'https://razorpay.com/careers/sde1-2026', 
    true, 
    'Campus Outreach'
),
(
    'Swiggy', 
    'Software Development Intern (6 Months)', 
    'Work on high-concurrency food delivery dispatch engines and consumer web performance.', 
    'Bengaluru (Onsite)', 
    'onsite', 
    'internship', 
    '₹55,000/month stipend', 
    'Pre-final & Final year students with strong CS fundamentals', 
    ARRAY['Python', 'Django', 'React', 'Redis', 'REST APIs'], 
    '2026-10-25', 
    'https://swiggy.com/careers/intern-sde', 
    true, 
    'University Relations'
);
