import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ApplicationStatus, PriorityLevel, ResumeVersion } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(
  amount?: number | null,
  type: 'LPA' | 'per_month' = 'LPA'
): string {
  if (amount === undefined || amount === null || isNaN(amount)) return 'Not disclosed';
  if (type === 'LPA') {
    return `₹${amount.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })} LPA`;
  }
  return `₹${amount.toLocaleString('en-IN')}/month`;
}

export function formatDateIndian(dateStr?: string | null): string {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatDateTimeIST(dateStr?: string | null): string {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return (
      d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      }) +
      ', ' +
      d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      }) +
      ' IST'
    );
  } catch {
    return dateStr;
  }
}

export function getStatusBadgeStyle(status: ApplicationStatus): {
  bg: string;
  text: string;
  border: string;
  label: string;
} {
  switch (status) {
    case 'saved':
      return {
        bg: 'bg-slate-100 dark:bg-slate-800',
        text: 'text-slate-700 dark:text-slate-300',
        border: 'border-slate-200 dark:border-slate-700',
        label: 'Saved',
      };
    case 'applied':
      return {
        bg: 'bg-blue-50 dark:bg-blue-950/40',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-200 dark:border-blue-800',
        label: 'Applied',
      };
    case 'shortlisted':
      return {
        bg: 'bg-purple-50 dark:bg-purple-950/40',
        text: 'text-purple-700 dark:text-purple-300',
        border: 'border-purple-200 dark:border-purple-800',
        label: 'Shortlisted',
      };
    case 'interview':
      return {
        bg: 'bg-amber-50 dark:bg-amber-950/40',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200 dark:border-amber-800',
        label: 'Interview',
      };
    case 'offered':
      return {
        bg: 'bg-emerald-50 dark:bg-emerald-950/40',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-200 dark:border-emerald-800',
        label: 'Offered',
      };
    case 'rejected':
      return {
        bg: 'bg-rose-50 dark:bg-rose-950/40',
        text: 'text-rose-700 dark:text-rose-300',
        border: 'border-rose-200 dark:border-rose-800',
        label: 'Rejected',
      };
    case 'withdrawn':
      return {
        bg: 'bg-zinc-100 dark:bg-zinc-800',
        text: 'text-zinc-600 dark:text-zinc-400',
        border: 'border-zinc-200 dark:border-zinc-700',
        label: 'Withdrawn',
      };
    default:
      return {
        bg: 'bg-slate-50',
        text: 'text-slate-600',
        border: 'border-slate-200',
        label: status,
      };
  }
}

export function getPriorityBadgeStyle(priority: PriorityLevel): {
  bg: string;
  text: string;
  dot: string;
} {
  switch (priority) {
    case 'high':
      return {
        bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800',
        text: 'High Priority',
        dot: 'bg-rose-500',
      };
    case 'medium':
      return {
        bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800',
        text: 'Medium',
        dot: 'bg-amber-500',
      };
    case 'low':
      return {
        bg: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
        text: 'Low',
        dot: 'bg-slate-400',
      };
  }
}

export function calculateResumeScore(resume: Partial<ResumeVersion>): {
  score: number;
  suggestions: string[];
} {
  let score = 0;
  const suggestions: string[] = [];

  // Personal Info (20)
  if (resume.personal_info?.full_name && resume.personal_info?.email) {
    score += 10;
  } else {
    suggestions.push('Add full contact details (name, email, phone)');
  }
  if (resume.personal_info?.summary && resume.personal_info.summary.length > 50) {
    score += 10;
  } else {
    suggestions.push('Add a professional 2-3 sentence summary');
  }

  // Education (20)
  if (resume.education && resume.education.length > 0) {
    score += 20;
  } else {
    suggestions.push('Add your college degree and CGPA details');
  }

  // Skills (20)
  const skillsCount =
    resume.skills?.reduce((acc, cat) => acc + cat.items.length, 0) || 0;
  if (skillsCount >= 6) {
    score += 20;
  } else if (skillsCount > 0) {
    score += 10;
    suggestions.push('List at least 6 technical skills with categorized headings');
  } else {
    suggestions.push('Add technical and domain skills');
  }

  // Projects (20)
  if (resume.projects && resume.projects.length >= 2) {
    score += 20;
  } else if (resume.projects && resume.projects.length === 1) {
    score += 12;
    suggestions.push('Add at least 2 strong projects with GitHub links');
  } else {
    suggestions.push('Add projects highlighting relevant technologies');
  }

  // Experience / Internships (10)
  if (resume.work_experience && resume.work_experience.length > 0) {
    score += 10;
  } else {
    suggestions.push('Add internships or virtual experiences if available');
  }

  // Certifications / Achievements (10)
  if (
    (resume.certifications && resume.certifications.length > 0) ||
    (resume.achievements && resume.achievements.length > 0)
  ) {
    score += 10;
  } else {
    suggestions.push('Add verifiable certifications or competitive programming achievements');
  }

  return {
    score: Math.min(100, score),
    suggestions,
  };
}

export function exportApplicationsToCSV(applications: any[]): void {
  const headers = [
    'Company',
    'Role',
    'Status',
    'Priority',
    'Work Mode',
    'Job Type',
    'Salary/Stipend',
    'Location',
    'Application Date',
    'Deadline',
    'Recruiter Name',
    'Recruiter Email',
    'Notes',
  ];

  const rows = applications.map((app) => [
    `"${(app.company_name || '').replace(/"/g, '""')}"`,
    `"${(app.role || '').replace(/"/g, '""')}"`,
    app.status || 'applied',
    app.priority || 'medium',
    app.work_mode || 'onsite',
    app.job_type || 'fulltime',
    app.salary_min ? `${app.salary_min} ${app.salary_type || 'LPA'}` : '',
    `"${(app.location || '').replace(/"/g, '""')}"`,
    app.application_date || '',
    app.deadline || '',
    `"${(app.recruiter_name || '').replace(/"/g, '""')}"`,
    `"${(app.recruiter_email || '').replace(/"/g, '""')}"`,
    `"${(app.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute(
    'download',
    `placementpilot_applications_${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
