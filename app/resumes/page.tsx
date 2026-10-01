'use client';

import React, { useState, useRef, useCallback } from 'react';
import {
  FileText,
  Plus,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  Loader2,
  FolderOpen,
  Sparkles,
  LayoutTemplate,
  Edit3,
  Eye,
  X,
  PlusCircle,
  Star,
} from 'lucide-react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { usePlacementStore } from '@/lib/store';
import { useAuth } from '@/lib/firebase/auth-context';
import { calculateResumeScore } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { ResumeVersion } from '@/lib/types';
import { uploadResumePdf } from '@/lib/firebase/storage-service';
import { updateResumePdfPath } from '@/lib/firebase/firestore-service';

// ─── Template Definitions ────────────────────────────────────────────────────

type TemplateId = 'ats_classic' | 'modern_accent' | 'minimal' | 'two_column';

interface Template {
  id: TemplateId;
  name: string;
  description: string;
  accent: string;
  preview: string;
}

const TEMPLATES: Template[] = [
  {
    id: 'ats_classic',
    name: 'ATS Classic',
    description: 'Clean black-and-white, optimized for Applicant Tracking Systems',
    accent: '#1e293b',
    preview: '🖤',
  },
  {
    id: 'modern_accent',
    name: 'Modern Accent',
    description: 'Professional with indigo color accents — great for tech companies',
    accent: '#4f46e5',
    preview: '💜',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Ultra-clean minimal layout with generous spacing',
    accent: '#0f172a',
    preview: '⬜',
  },
  {
    id: 'two_column',
    name: 'Two Column',
    description: 'Sidebar layout — skills & contact left, experience right',
    accent: '#0369a1',
    preview: '🔵',
  },
];

// ─── ATS Classic Template ────────────────────────────────────────────────────

function ATSClassicTemplate({ resume }: { resume: ResumeVersion }) {
  return (
    <div className="bg-white text-slate-900 font-sans text-[11px] leading-normal space-y-4">
      <div className="text-center pb-3 border-b-2 border-slate-900">
        <h1 className="text-xl font-bold uppercase tracking-widest">{resume.personal_info.full_name}</h1>
        <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-1 mt-1 text-[10px] text-slate-600">
          <span>{resume.personal_info.email}</span>
          <span>•</span>
          <span>{resume.personal_info.phone}</span>
          <span>•</span>
          <span>{resume.personal_info.location}</span>
          {resume.personal_info.linkedin && <><span>•</span><span>{resume.personal_info.linkedin}</span></>}
          {resume.personal_info.github && <><span>•</span><span>{resume.personal_info.github}</span></>}
        </div>
      </div>

      {resume.personal_info.summary && (
        <div className="space-y-1">
          <h2 className="text-[10px] font-bold uppercase tracking-widest border-b border-slate-300 pb-0.5">Professional Summary</h2>
          <p className="text-slate-700 leading-relaxed">{resume.personal_info.summary}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <h2 className="text-[10px] font-bold uppercase tracking-widest border-b border-slate-300 pb-0.5">Education</h2>
        {resume.education.map((edu) => (
          <div key={edu.id} className="flex justify-between">
            <div>
              <div className="font-bold">{edu.institution}</div>
              <div className="text-slate-600">{edu.degree} in {edu.branch}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-semibold">{edu.cgpa_or_percentage}</div>
              <div className="text-slate-500">{edu.start_year} – {edu.end_year}</div>
            </div>
          </div>
        ))}
      </div>

      {resume.skills.length > 0 && (
        <div className="space-y-1">
          <h2 className="text-[10px] font-bold uppercase tracking-widest border-b border-slate-300 pb-0.5">Technical Skills</h2>
          {resume.skills.map((cat, i) => (
            <div key={i} className="flex gap-1">
              <span className="font-bold w-36 shrink-0">{cat.category}:</span>
              <span className="text-slate-700">{cat.items.join(', ')}</span>
            </div>
          ))}
        </div>
      )}

      {resume.work_experience.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-[10px] font-bold uppercase tracking-widest border-b border-slate-300 pb-0.5">Work Experience & Internships</h2>
          {resume.work_experience.map((exp) => (
            <div key={exp.id} className="space-y-0.5">
              <div className="flex justify-between font-bold">
                <span>{exp.company} — {exp.role}</span>
                <span className="shrink-0">{exp.start_date} – {exp.is_current ? 'Present' : exp.end_date}</span>
              </div>
              {exp.location && <div className="text-slate-500 text-[10px]">{exp.location}</div>}
              <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {resume.projects.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-[10px] font-bold uppercase tracking-widest border-b border-slate-300 pb-0.5">Technical Projects</h2>
          {resume.projects.map((proj) => (
            <div key={proj.id} className="space-y-0.5">
              <div className="flex justify-between font-bold">
                <span>{proj.title} <span className="font-normal text-slate-500">| {proj.technologies.join(', ')}</span></span>
                {proj.github_url && <span className="text-slate-500 text-[10px]">{proj.github_url}</span>}
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                {proj.description_bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {(resume.certifications.length > 0 || resume.achievements.length > 0) && (
        <div className="space-y-1">
          <h2 className="text-[10px] font-bold uppercase tracking-widest border-b border-slate-300 pb-0.5">Honors, Achievements & Certifications</h2>
          <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
            {resume.achievements.map((a, i) => <li key={i}>{a}</li>)}
            {resume.certifications.map((c) => (
              <li key={c.id}>{c.name} — <span className="text-slate-500">{c.issuer} ({c.issue_date})</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Modern Accent Template ──────────────────────────────────────────────────

function ModernAccentTemplate({ resume }: { resume: ResumeVersion }) {
  return (
    <div className="bg-white text-slate-900 font-sans text-[11px] leading-normal space-y-4">
      <div className="bg-indigo-600 text-white p-5 rounded-t-sm space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight">{resume.personal_info.full_name}</h1>
        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-indigo-200 text-[10px]">
          <span>{resume.personal_info.email}</span>
          <span>{resume.personal_info.phone}</span>
          <span>{resume.personal_info.location}</span>
          {resume.personal_info.linkedin && <span>{resume.personal_info.linkedin}</span>}
          {resume.personal_info.github && <span>{resume.personal_info.github}</span>}
        </div>
      </div>

      {resume.personal_info.summary && (
        <div className="space-y-1 px-1">
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">About</h2>
          <p className="text-slate-700 leading-relaxed border-l-2 border-indigo-200 pl-3">{resume.personal_info.summary}</p>
        </div>
      )}

      <div className="space-y-1.5 px-1">
        <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Education</h2>
        {resume.education.map((edu) => (
          <div key={edu.id} className="flex justify-between">
            <div>
              <div className="font-bold text-slate-900">{edu.institution}</div>
              <div className="text-slate-600">{edu.degree} in {edu.branch}</div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-indigo-600">{edu.cgpa_or_percentage}</div>
              <div className="text-slate-400">{edu.start_year} – {edu.end_year}</div>
            </div>
          </div>
        ))}
      </div>

      {resume.skills.length > 0 && (
        <div className="space-y-1.5 px-1">
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Technical Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {resume.skills.flatMap((cat) =>
              cat.items.map((item) => (
                <span key={item} className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full text-[10px] font-medium">{item}</span>
              ))
            )}
          </div>
        </div>
      )}

      {resume.work_experience.length > 0 && (
        <div className="space-y-2 px-1">
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Experience</h2>
          {resume.work_experience.map((exp) => (
            <div key={exp.id} className="space-y-0.5 border-l-2 border-indigo-100 pl-3">
              <div className="flex justify-between font-bold text-slate-900">
                <span>{exp.company}</span>
                <span className="shrink-0 text-slate-500 font-normal">{exp.start_date} – {exp.is_current ? 'Present' : exp.end_date}</span>
              </div>
              <div className="text-indigo-600 font-semibold text-[10px]">{exp.role}{exp.location ? ` · ${exp.location}` : ''}</div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {resume.projects.length > 0 && (
        <div className="space-y-2 px-1">
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Projects</h2>
          {resume.projects.map((proj) => (
            <div key={proj.id} className="space-y-0.5 border-l-2 border-indigo-100 pl-3">
              <div className="font-bold text-slate-900">{proj.title}</div>
              <div className="flex flex-wrap gap-1">
                {proj.technologies.map((t) => (
                  <span key={t} className="bg-slate-100 text-slate-600 text-[9px] px-1.5 py-0.5 rounded">{t}</span>
                ))}
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                {proj.description_bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {(resume.certifications.length > 0 || resume.achievements.length > 0) && (
        <div className="space-y-1 px-1">
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Achievements & Certifications</h2>
          <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
            {resume.achievements.map((a, i) => <li key={i}>{a}</li>)}
            {resume.certifications.map((c) => (
              <li key={c.id}>{c.name} — <span className="text-slate-500">{c.issuer} ({c.issue_date})</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Minimal Template ────────────────────────────────────────────────────────

function MinimalTemplate({ resume }: { resume: ResumeVersion }) {
  return (
    <div className="bg-white text-slate-900 font-sans text-[11px] leading-relaxed space-y-5">
      <div className="space-y-0.5">
        <h1 className="text-3xl font-light tracking-tight text-slate-900">{resume.personal_info.full_name}</h1>
        <div className="flex flex-wrap gap-x-4 text-[10px] text-slate-400">
          <span>{resume.personal_info.email}</span>
          <span>{resume.personal_info.phone}</span>
          <span>{resume.personal_info.location}</span>
          {resume.personal_info.linkedin && <span>{resume.personal_info.linkedin}</span>}
          {resume.personal_info.github && <span>{resume.personal_info.github}</span>}
        </div>
      </div>

      {resume.personal_info.summary && (
        <p className="text-slate-500 italic border-t pt-4">{resume.personal_info.summary}</p>
      )}

      <div className="space-y-2 border-t pt-4">
        <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">Education</h2>
        {resume.education.map((edu) => (
          <div key={edu.id} className="flex justify-between">
            <div>
              <div className="font-medium">{edu.institution}</div>
              <div className="text-slate-500">{edu.degree} in {edu.branch} · {edu.cgpa_or_percentage}</div>
            </div>
            <div className="text-slate-400 text-[10px] shrink-0">{edu.start_year} – {edu.end_year}</div>
          </div>
        ))}
      </div>

      {resume.skills.length > 0 && (
        <div className="space-y-1 border-t pt-4">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">Skills</h2>
          {resume.skills.map((cat, i) => (
            <div key={i} className="flex gap-1 text-[10px]">
              <span className="font-medium text-slate-600 w-32 shrink-0">{cat.category}</span>
              <span className="text-slate-500">{cat.items.join(' · ')}</span>
            </div>
          ))}
        </div>
      )}

      {resume.work_experience.length > 0 && (
        <div className="space-y-3 border-t pt-4">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">Experience</h2>
          {resume.work_experience.map((exp) => (
            <div key={exp.id} className="space-y-1">
              <div className="flex justify-between">
                <div>
                  <span className="font-medium">{exp.company}</span>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span className="text-slate-600">{exp.role}</span>
                </div>
                <span className="text-slate-400 text-[10px] shrink-0">{exp.start_date} – {exp.is_current ? 'Present' : exp.end_date}</span>
              </div>
              <ul className="space-y-0.5 text-slate-600 pl-2">
                {exp.bullets.map((b, i) => <li key={i} className="flex gap-1.5"><span className="shrink-0 text-slate-300 mt-0.5">–</span><span>{b}</span></li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {resume.projects.length > 0 && (
        <div className="space-y-3 border-t pt-4">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">Projects</h2>
          {resume.projects.map((proj) => (
            <div key={proj.id} className="space-y-0.5">
              <div className="font-medium">{proj.title} <span className="font-normal text-slate-400">({proj.technologies.join(', ')})</span></div>
              <ul className="space-y-0.5 text-slate-600 pl-2">
                {proj.description_bullets.map((b, i) => <li key={i} className="flex gap-1.5"><span className="shrink-0 text-slate-300 mt-0.5">–</span><span>{b}</span></li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {(resume.certifications.length > 0 || resume.achievements.length > 0) && (
        <div className="space-y-1 border-t pt-4">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">Achievements & Certifications</h2>
          {resume.achievements.map((a, i) => (
            <div key={i} className="flex gap-1.5 text-slate-600"><span className="text-slate-300 shrink-0">–</span><span>{a}</span></div>
          ))}
          {resume.certifications.map((c) => (
            <div key={c.id} className="flex gap-1.5 text-slate-600"><span className="text-slate-300 shrink-0">–</span><span>{c.name} — {c.issuer} ({c.issue_date})</span></div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Two Column Template ─────────────────────────────────────────────────────

function TwoColumnTemplate({ resume }: { resume: ResumeVersion }) {
  return (
    <div className="bg-white text-slate-900 font-sans text-[10px] leading-normal flex" style={{ minHeight: '842px' }}>
      <div className="w-[200px] shrink-0 bg-sky-800 text-white p-4 space-y-4">
        <div className="space-y-1 pb-3 border-b border-sky-600">
          <h1 className="text-sm font-bold leading-tight">{resume.personal_info.full_name}</h1>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-[8px] font-bold uppercase tracking-widest text-sky-300">Contact</h2>
          <div className="space-y-1 text-[9px] text-sky-100">
            <div>{resume.personal_info.email}</div>
            <div>{resume.personal_info.phone}</div>
            <div>{resume.personal_info.location}</div>
            {resume.personal_info.linkedin && <div>{resume.personal_info.linkedin}</div>}
            {resume.personal_info.github && <div>{resume.personal_info.github}</div>}
          </div>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-[8px] font-bold uppercase tracking-widest text-sky-300">Skills</h2>
          {resume.skills.map((cat, i) => (
            <div key={i} className="space-y-0.5">
              <div className="font-semibold text-sky-200 text-[8px]">{cat.category}</div>
              <div className="text-sky-100 text-[9px]">{cat.items.join(', ')}</div>
            </div>
          ))}
        </div>
        {resume.certifications.length > 0 && (
          <div className="space-y-1.5">
            <h2 className="text-[8px] font-bold uppercase tracking-widest text-sky-300">Certifications</h2>
            {resume.certifications.map((c) => (
              <div key={c.id} className="text-sky-100 text-[9px]">
                <div className="font-semibold">{c.name}</div>
                <div className="text-sky-300">{c.issuer} · {c.issue_date}</div>
              </div>
            ))}
          </div>
        )}
        {resume.achievements.length > 0 && (
          <div className="space-y-1.5">
            <h2 className="text-[8px] font-bold uppercase tracking-widest text-sky-300">Achievements</h2>
            {resume.achievements.map((a, i) => (
              <div key={i} className="text-sky-100 text-[9px]">· {a}</div>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 p-5 space-y-4">
        {resume.personal_info.summary && (
          <div className="space-y-1">
            <h2 className="text-[9px] font-bold uppercase tracking-widest text-sky-700 border-b border-sky-200 pb-0.5">Profile</h2>
            <p className="text-slate-600 leading-relaxed">{resume.personal_info.summary}</p>
          </div>
        )}
        <div className="space-y-1.5">
          <h2 className="text-[9px] font-bold uppercase tracking-widest text-sky-700 border-b border-sky-200 pb-0.5">Education</h2>
          {resume.education.map((edu) => (
            <div key={edu.id} className="flex justify-between">
              <div>
                <div className="font-bold text-slate-800">{edu.institution}</div>
                <div className="text-slate-500">{edu.degree} in {edu.branch}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-sky-700">{edu.cgpa_or_percentage}</div>
                <div className="text-slate-400">{edu.start_year} – {edu.end_year}</div>
              </div>
            </div>
          ))}
        </div>
        {resume.work_experience.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-[9px] font-bold uppercase tracking-widest text-sky-700 border-b border-sky-200 pb-0.5">Work Experience</h2>
            {resume.work_experience.map((exp) => (
              <div key={exp.id} className="space-y-0.5">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>{exp.company}</span>
                  <span className="shrink-0 font-normal text-slate-400">{exp.start_date} – {exp.is_current ? 'Present' : exp.end_date}</span>
                </div>
                <div className="text-sky-600 font-semibold">{exp.role}</div>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                  {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}
        {resume.projects.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-[9px] font-bold uppercase tracking-widest text-sky-700 border-b border-sky-200 pb-0.5">Projects</h2>
            {resume.projects.map((proj) => (
              <div key={proj.id} className="space-y-0.5">
                <div className="font-bold text-slate-800">{proj.title}</div>
                <div className="flex flex-wrap gap-1">
                  {proj.technologies.map((t) => (
                    <span key={t} className="bg-sky-50 text-sky-700 border border-sky-200 text-[8px] px-1.5 py-0.5 rounded">{t}</span>
                  ))}
                </div>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                  {proj.description_bullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Template Registry ───────────────────────────────────────────────────────

const TEMPLATE_COMPONENTS: Record<TemplateId, React.ComponentType<{ resume: ResumeVersion }>> = {
  ats_classic: ATSClassicTemplate,
  modern_accent: ModernAccentTemplate,
  minimal: MinimalTemplate,
  two_column: TwoColumnTemplate,
};

type TabId = 'preview' | 'template' | 'edit' | 'upload';

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function ResumesPage() {
  const { resumes, addResume, updateResume } = usePlacementStore();
  const { firebaseUser, isFirebaseConfigured } = useAuth();
  const { toast } = useToast();

  const [activeResumeId, setActiveResumeId] = useState<string>(resumes[0]?.id || 'res-1');
  const [activeTab, setActiveTab] = useState<TabId>('preview');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('ats_classic');
  const [isExporting, setIsExporting] = useState(false);

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTargetRole, setNewTargetRole] = useState('');

  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

  const resumeRef = useRef<HTMLDivElement>(null);

  const currentResume = resumes.find((r) => r.id === activeResumeId) || resumes[0];
  const { score, suggestions } = calculateResumeScore(currentResume || {});
  const TemplateComponent = TEMPLATE_COMPONENTS[selectedTemplate];

  const handleCreateVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    const newRes = await addResume(newTitle, newTargetRole || 'Software Development Engineer');
    setActiveResumeId(newRes.id);
    setIsNewModalOpen(false);
    setNewTitle('');
    setNewTargetRole('');
    toast({ title: 'Resume Version Created', description: newTitle, type: 'success' });
  };

  const handleExportPDF = useCallback(async () => {
    if (!resumeRef.current) return;
    setIsExporting(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const { default: jsPDF } = await import('jspdf');
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = pdfWidth * (canvas.height / canvas.width);
      if (imgHeight <= pdfHeight) {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
      } else {
        let y = 0;
        while (y < imgHeight) {
          if (y > 0) pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, -y, pdfWidth, imgHeight);
          y += pdfHeight;
        }
      }
      const filename = `${currentResume.personal_info.full_name.replace(/\s+/g, '_')}_Resume_${selectedTemplate}.pdf`;
      pdf.save(filename);
      toast({ title: '✅ PDF Downloaded', description: filename, type: 'success' });
    } catch (err) {
      console.error('PDF export failed', err);
      toast({ title: 'PDF export failed', description: 'Please try again.', type: 'error' });
    } finally {
      setIsExporting(false);
    }
  }, [currentResume, selectedTemplate, toast]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) { setUploadError('Only valid .pdf files are accepted.'); return; }
    if (file.size > 5 * 1024 * 1024) { setUploadError('File size exceeds the 5MB maximum limit.'); return; }
    setUploadError(null);
    if (isFirebaseConfigured && firebaseUser && currentResume) {
      setIsUploading(true); setUploadProgress(0);
      try {
        const { promise } = uploadResumePdf(firebaseUser.uid, currentResume.id, file, (prog) => setUploadProgress(Math.round(prog.percent)));
        const { storagePath } = await promise;
        await updateResumePdfPath(currentResume.id, storagePath);
        updateResume(currentResume.id, { pdf_storage_path: storagePath });
        setUploadedFileName(file.name);
        toast({ title: '✅ Resume uploaded to Firebase Storage', description: `Private path: ${storagePath}`, type: 'success' });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        setUploadError(message);
        toast({ title: 'Upload failed', description: message, type: 'error' });
      } finally { setIsUploading(false); setUploadProgress(0); }
    } else {
      setUploadedFileName(file.name);
      toast({ title: 'PDF stored locally (Demo Mode)', description: `${file.name} — configure Firebase to enable cloud storage.`, type: 'info' });
    }
  };

  // ── Editor helpers ─────────────────────────────────────────────────────────

  const updatePersonalInfo = (field: string, value: string) =>
    updateResume(currentResume.id, { personal_info: { ...currentResume.personal_info, [field]: value } });

  const updateEducation = (idx: number, field: string, value: string | number) => {
    const updated = currentResume.education.map((edu, i) => i === idx ? { ...edu, [field]: value } : edu);
    updateResume(currentResume.id, { education: updated });
  };

  const updateSkillCategory = (idx: number, field: 'category' | 'items', value: string) => {
    const updated = currentResume.skills.map((s, i) =>
      i === idx ? { ...s, [field]: field === 'items' ? value.split(',').map((v) => v.trim()).filter(Boolean) : value } : s
    );
    updateResume(currentResume.id, { skills: updated });
  };

  const addSkillCategory = () =>
    updateResume(currentResume.id, { skills: [...currentResume.skills, { category: 'New Category', items: [] }] });

  const removeSkillCategory = (idx: number) =>
    updateResume(currentResume.id, { skills: currentResume.skills.filter((_, i) => i !== idx) });

  const updateExperience = (idx: number, field: string, value: string | boolean | string[]) => {
    const updated = currentResume.work_experience.map((exp, i) => i === idx ? { ...exp, [field]: value } : exp);
    updateResume(currentResume.id, { work_experience: updated });
  };

  const addExperienceBullet = (idx: number) => {
    const updated = currentResume.work_experience.map((exp, i) =>
      i === idx ? { ...exp, bullets: [...exp.bullets, ''] } : exp
    );
    updateResume(currentResume.id, { work_experience: updated });
  };

  const removeExperienceBullet = (expIdx: number, bulletIdx: number) => {
    const updated = currentResume.work_experience.map((exp, i) =>
      i === expIdx ? { ...exp, bullets: exp.bullets.filter((_, bi) => bi !== bulletIdx) } : exp
    );
    updateResume(currentResume.id, { work_experience: updated });
  };

  const addExperience = () => {
    updateResume(currentResume.id, {
      work_experience: [...currentResume.work_experience, { id: `exp-${Date.now()}`, company: '', role: '', location: '', start_date: '', end_date: '', is_current: false, bullets: [''] }],
    });
  };

  const removeExperience = (idx: number) =>
    updateResume(currentResume.id, { work_experience: currentResume.work_experience.filter((_, i) => i !== idx) });

  const updateProject = (idx: number, field: string, value: string | string[]) => {
    const updated = currentResume.projects.map((p, i) => i === idx ? { ...p, [field]: value } : p);
    updateResume(currentResume.id, { projects: updated });
  };

  const addProjectBullet = (idx: number) => {
    const updated = currentResume.projects.map((p, i) =>
      i === idx ? { ...p, description_bullets: [...p.description_bullets, ''] } : p
    );
    updateResume(currentResume.id, { projects: updated });
  };

  const removeProjectBullet = (projIdx: number, bulletIdx: number) => {
    const updated = currentResume.projects.map((p, i) =>
      i === projIdx ? { ...p, description_bullets: p.description_bullets.filter((_, bi) => bi !== bulletIdx) } : p
    );
    updateResume(currentResume.id, { projects: updated });
  };

  const addProject = () => {
    updateResume(currentResume.id, {
      projects: [...currentResume.projects, { id: `proj-${Date.now()}`, title: '', technologies: [], description_bullets: [''] }],
    });
  };

  const removeProject = (idx: number) =>
    updateResume(currentResume.id, { projects: currentResume.projects.filter((_, i) => i !== idx) });

  const updateAchievement = (idx: number, value: string) => {
    const updated = currentResume.achievements.map((a, i) => i === idx ? value : a);
    updateResume(currentResume.id, { achievements: updated });
  };

  const addAchievement = () =>
    updateResume(currentResume.id, { achievements: [...currentResume.achievements, ''] });

  const removeAchievement = (idx: number) =>
    updateResume(currentResume.id, { achievements: currentResume.achievements.filter((_, i) => i !== idx) });

  const updateCertification = (idx: number, field: string, value: string) => {
    const updated = currentResume.certifications.map((c, i) => i === idx ? { ...c, [field]: value } : c);
    updateResume(currentResume.id, { certifications: updated });
  };

  const addCertification = () => {
    updateResume(currentResume.id, {
      certifications: [...currentResume.certifications, { id: `cert-${Date.now()}`, name: '', issuer: '', issue_date: '' }],
    });
  };

  const removeCertification = (idx: number) =>
    updateResume(currentResume.id, { certifications: currentResume.certifications.filter((_, i) => i !== idx) });

  const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'preview', label: 'Live Preview', icon: <Eye className="h-3.5 w-3.5" /> },
    { id: 'template', label: 'Templates', icon: <LayoutTemplate className="h-3.5 w-3.5" /> },
    { id: 'edit', label: 'Edit Sections', icon: <Edit3 className="h-3.5 w-3.5" /> },
    { id: 'upload', label: 'PDF Storage', icon: <FolderOpen className="h-3.5 w-3.5" /> },
  ];

  if (!currentResume) return null;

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
                <span>Resume Workspace</span>
                <Badge variant="secondary" className="text-xs">{resumes.length} Versions</Badge>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Build ATS-optimized resumes across 4 professional templates. Export pixel-perfect PDFs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPDF}
                disabled={isExporting}
                className="gap-1.5 text-xs font-semibold shadow-sm"
              >
                {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                <span>{isExporting ? 'Exporting…' : 'Download PDF'}</span>
              </Button>
              <Button size="sm" onClick={() => setIsNewModalOpen(true)} className="gap-1.5 text-xs font-semibold shadow-sm">
                <Plus className="h-3.5 w-3.5" />
                <span>New Version</span>
              </Button>
            </div>
          </div>

          {/* Version Selector + Score */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 p-3.5 shadow-sm space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Active Version</label>
              <select
                value={activeResumeId}
                onChange={(e) => setActiveResumeId(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>{r.title} ({r.target_role})</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 p-3.5 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <span>Completeness Score: {score}%</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {score >= 90 ? '🌟 Highly Competitive' : score >= 70 ? '⚠️ Almost there' : '❌ Add more sections'}
                </span>
              </div>
              <Progress value={score} max={100} className="h-2" />
              {suggestions.length > 0 && (
                <div className="text-[11px] text-slate-500 flex items-center space-x-1">
                  <span className="font-semibold text-indigo-600">Tip:</span>
                  <span>{suggestions[0]}</span>
                </div>
              )}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-0 border-b border-slate-200 dark:border-slate-800">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors -mb-px ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── TAB: LIVE PREVIEW ─────────────────────────────────────────── */}
          {activeTab === 'preview' && (
            <div className="flex justify-center">
              <div
                ref={resumeRef}
                className={`w-full max-w-4xl bg-white shadow-xl border border-slate-200 rounded-sm overflow-hidden ${
                  selectedTemplate === 'two_column' ? '' : 'p-8 sm:p-10'
                }`}
                style={{ minHeight: '1122px' }}
              >
                <TemplateComponent resume={currentResume} />
              </div>
            </div>
          )}

          {/* ── TAB: TEMPLATE PICKER ──────────────────────────────────────── */}
          {activeTab === 'template' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Choose a Resume Template</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Switch between templates instantly — your content is preserved. Export any template as PDF.
                </p>
              </div>

              {/* Template Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    onClick={() => { setSelectedTemplate(tmpl.id); setActiveTab('preview'); }}
                    className={`relative group rounded-2xl border-2 p-5 text-left transition-all hover:shadow-lg ${
                      selectedTemplate === tmpl.id
                        ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300'
                    }`}
                  >
                    {selectedTemplate === tmpl.id && (
                      <div className="absolute top-2.5 right-2.5">
                        <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                      </div>
                    )}
                    <div className="text-3xl mb-3">{tmpl.preview}</div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{tmpl.name}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{tmpl.description}</p>
                    <div className="mt-3 h-1 rounded-full" style={{ backgroundColor: tmpl.accent, opacity: 0.6 }} />
                  </button>
                ))}
              </div>

              {/* Scaled live preview thumbnails */}
              <div>
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">Live Template Previews (using your resume data)</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {TEMPLATES.map((tmpl) => {
                    const PreviewComp = TEMPLATE_COMPONENTS[tmpl.id];
                    return (
                      <div
                        key={tmpl.id}
                        className={`rounded-xl border overflow-hidden cursor-pointer transition-all hover:shadow-lg relative ${
                          selectedTemplate === tmpl.id ? 'ring-2 ring-indigo-500 border-indigo-300' : 'border-slate-200 dark:border-slate-700'
                        }`}
                        style={{ height: '280px' }}
                        onClick={() => { setSelectedTemplate(tmpl.id); setActiveTab('preview'); }}
                      >
                        <div
                          style={{
                            transform: 'scale(0.33)',
                            transformOrigin: 'top left',
                            width: '303%',
                            height: '303%',
                            pointerEvents: 'none',
                            overflow: 'hidden',
                          }}
                        >
                          <div className={`bg-white ${tmpl.id === 'two_column' ? '' : 'p-6'}`} style={{ minHeight: '842px' }}>
                            <PreviewComp resume={currentResume} />
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-700 px-3 py-1.5">
                          <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{tmpl.name}</span>
                          {selectedTemplate === tmpl.id && (
                            <Badge variant="default" className="ml-2 text-[9px] py-0">Active</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: EDIT SECTIONS ────────────────────────────────────────── */}
          {activeTab === 'edit' && (
            <div className="space-y-5">

              {/* Personal Info */}
              <Card className="p-6 space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-indigo-600" /> Personal Information & Summary
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { field: 'full_name', label: 'Full Name' },
                    { field: 'email', label: 'Email' },
                    { field: 'phone', label: 'Phone' },
                    { field: 'location', label: 'Location (City, State)' },
                    { field: 'linkedin', label: 'LinkedIn URL' },
                    { field: 'github', label: 'GitHub URL' },
                    { field: 'portfolio', label: 'Portfolio URL' },
                  ].map(({ field, label }) => (
                    <div key={field} className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
                      <Input
                        value={(currentResume.personal_info as any)[field] || ''}
                        onChange={(e) => updatePersonalInfo(field, e.target.value)}
                        placeholder={label}
                        className="text-xs"
                      />
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Professional Summary (2–3 impactful sentences)</label>
                  <Textarea
                    rows={3}
                    value={currentResume.personal_info.summary || ''}
                    onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                    placeholder="Motivated Computer Science student with strong DSA skills and a passion for backend systems..."
                    className="text-xs"
                  />
                </div>
              </Card>

              {/* Education */}
              <Card className="p-6 space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Education</h3>
                {currentResume.education.map((edu, idx) => (
                  <div key={edu.id} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pb-4 border-b dark:border-slate-800 last:border-0 last:pb-0">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Institution</label>
                      <Input value={edu.institution} onChange={(e) => updateEducation(idx, 'institution', e.target.value)} className="text-xs" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Degree</label>
                      <Input value={edu.degree} onChange={(e) => updateEducation(idx, 'degree', e.target.value)} className="text-xs" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Branch / Major</label>
                      <Input value={edu.branch} onChange={(e) => updateEducation(idx, 'branch', e.target.value)} className="text-xs" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">CGPA / %</label>
                      <Input value={edu.cgpa_or_percentage} onChange={(e) => updateEducation(idx, 'cgpa_or_percentage', e.target.value)} className="text-xs" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Start Year</label>
                      <Input type="number" value={edu.start_year} onChange={(e) => updateEducation(idx, 'start_year', parseInt(e.target.value))} className="text-xs" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">End Year</label>
                      <Input type="number" value={edu.end_year} onChange={(e) => updateEducation(idx, 'end_year', parseInt(e.target.value))} className="text-xs" />
                    </div>
                  </div>
                ))}
              </Card>

              {/* Technical Skills */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Technical Skills</h3>
                  <Button size="sm" variant="outline" onClick={addSkillCategory} className="gap-1 text-xs h-7">
                    <PlusCircle className="h-3.5 w-3.5" /> Add Category
                  </Button>
                </div>
                <p className="text-[11px] text-slate-500">Enter comma-separated skills per category (e.g. Python, Java, C++)</p>
                {currentResume.skills.map((cat, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
                      <Input value={cat.category} onChange={(e) => updateSkillCategory(idx, 'category', e.target.value)} placeholder="e.g. Languages" className="text-xs" />
                    </div>
                    <div className="sm:col-span-3 space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Skills (comma-separated)</label>
                      <Input value={cat.items.join(', ')} onChange={(e) => updateSkillCategory(idx, 'items', e.target.value)} placeholder="Python, Java, C++" className="text-xs" />
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => removeSkillCategory(idx)} className="h-9 text-rose-500 hover:bg-rose-50">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </Card>

              {/* Work Experience */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Work Experience & Internships</h3>
                  <Button size="sm" variant="outline" onClick={addExperience} className="gap-1 text-xs h-7">
                    <PlusCircle className="h-3.5 w-3.5" /> Add Entry
                  </Button>
                </div>
                {currentResume.work_experience.map((exp, idx) => (
                  <div key={exp.id} className="space-y-3 pb-5 border-b dark:border-slate-800 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Entry {idx + 1}</span>
                      <Button size="sm" variant="ghost" onClick={() => removeExperience(idx)} className="h-6 text-rose-500 hover:bg-rose-50 text-xs">
                        <Trash2 className="h-3 w-3 mr-1" /> Remove
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { field: 'company', label: 'Company', placeholder: 'Infosys / Google' },
                        { field: 'role', label: 'Role', placeholder: 'Software Engineering Intern' },
                        { field: 'location', label: 'Location', placeholder: 'Bengaluru / Remote' },
                        { field: 'start_date', label: 'Start Date', placeholder: 'Jun 2024' },
                        { field: 'end_date', label: 'End Date', placeholder: 'Aug 2024' },
                      ].map(({ field, label, placeholder }) => (
                        <div key={field} className="space-y-1">
                          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
                          <Input
                            value={(exp as any)[field] || ''}
                            onChange={(e) => updateExperience(idx, field, e.target.value)}
                            disabled={field === 'end_date' && exp.is_current}
                            placeholder={placeholder}
                            className="text-xs"
                          />
                        </div>
                      ))}
                      <div className="flex items-end pb-1">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <input type="checkbox" checked={exp.is_current} onChange={(e) => updateExperience(idx, 'is_current', e.target.checked)} className="rounded" />
                          Currently Here
                        </label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Achievement Bullets</label>
                      {exp.bullets.map((bullet, bi) => (
                        <div key={bi} className="flex items-start gap-2">
                          <span className="text-slate-400 mt-2 text-xs">•</span>
                          <Input
                            value={bullet}
                            onChange={(e) => {
                              const updated = exp.bullets.map((b, i) => i === bi ? e.target.value : b);
                              updateExperience(idx, 'bullets', updated);
                            }}
                            className="text-xs flex-1"
                            placeholder="Reduced API latency by 40% using Redis caching..."
                          />
                          <Button size="sm" variant="ghost" onClick={() => removeExperienceBullet(idx, bi)} className="h-8 text-slate-400 hover:text-rose-500 shrink-0">
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      <Button size="sm" variant="outline" onClick={() => addExperienceBullet(idx)} className="h-7 text-xs gap-1">
                        <Plus className="h-3 w-3" /> Add Bullet
                      </Button>
                    </div>
                  </div>
                ))}
              </Card>

              {/* Projects */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Technical Projects</h3>
                  <Button size="sm" variant="outline" onClick={addProject} className="gap-1 text-xs h-7">
                    <PlusCircle className="h-3.5 w-3.5" /> Add Project
                  </Button>
                </div>
                {currentResume.projects.map((proj, idx) => (
                  <div key={proj.id} className="space-y-3 pb-5 border-b dark:border-slate-800 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Project {idx + 1}</span>
                      <Button size="sm" variant="ghost" onClick={() => removeProject(idx)} className="h-6 text-rose-500 hover:bg-rose-50 text-xs">
                        <Trash2 className="h-3 w-3 mr-1" /> Remove
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Project Title</label>
                        <Input value={proj.title} onChange={(e) => updateProject(idx, 'title', e.target.value)} className="text-xs" placeholder="PlacementPilot" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Technologies (comma-separated)</label>
                        <Input
                          value={proj.technologies.join(', ')}
                          onChange={(e) => updateProject(idx, 'technologies', e.target.value.split(',').map((v) => v.trim()).filter(Boolean))}
                          className="text-xs" placeholder="Next.js, Firebase, TypeScript"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GitHub URL</label>
                        <Input value={proj.github_url || ''} onChange={(e) => updateProject(idx, 'github_url', e.target.value)} className="text-xs" placeholder="https://github.com/..." />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Live Demo URL</label>
                        <Input value={proj.live_url || ''} onChange={(e) => updateProject(idx, 'live_url', e.target.value)} className="text-xs" placeholder="https://..." />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description Bullets</label>
                      {proj.description_bullets.map((bullet, bi) => (
                        <div key={bi} className="flex items-start gap-2">
                          <span className="text-slate-400 mt-2 text-xs">•</span>
                          <Input
                            value={bullet}
                            onChange={(e) => {
                              const updated = proj.description_bullets.map((b, i) => i === bi ? e.target.value : b);
                              updateProject(idx, 'description_bullets', updated);
                            }}
                            className="text-xs flex-1"
                            placeholder="Built real-time notifications using Firebase Cloud Messaging..."
                          />
                          <Button size="sm" variant="ghost" onClick={() => removeProjectBullet(idx, bi)} className="h-8 text-slate-400 hover:text-rose-500 shrink-0">
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      <Button size="sm" variant="outline" onClick={() => addProjectBullet(idx)} className="h-7 text-xs gap-1">
                        <Plus className="h-3 w-3" /> Add Bullet
                      </Button>
                    </div>
                  </div>
                ))}
              </Card>

              {/* Certifications */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Certifications</h3>
                  <Button size="sm" variant="outline" onClick={addCertification} className="gap-1 text-xs h-7">
                    <PlusCircle className="h-3.5 w-3.5" /> Add Certificate
                  </Button>
                </div>
                {currentResume.certifications.map((cert, idx) => (
                  <div key={cert.id} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pb-3 border-b dark:border-slate-800 last:border-0 last:pb-0">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Certificate Name</label>
                      <Input value={cert.name} onChange={(e) => updateCertification(idx, 'name', e.target.value)} className="text-xs" placeholder="AWS Cloud Practitioner" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Issuer</label>
                      <Input value={cert.issuer} onChange={(e) => updateCertification(idx, 'issuer', e.target.value)} className="text-xs" placeholder="Amazon / NPTEL" />
                    </div>
                    <div className="flex gap-2 items-end">
                      <div className="space-y-1 flex-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Date</label>
                        <Input value={cert.issue_date} onChange={(e) => updateCertification(idx, 'issue_date', e.target.value)} className="text-xs" placeholder="Jun 2024" />
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => removeCertification(idx)} className="h-9 text-rose-500 hover:bg-rose-50 shrink-0">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </Card>

              {/* Achievements */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Star className="h-4 w-4 text-amber-500" /> Achievements & Honors
                  </h3>
                  <Button size="sm" variant="outline" onClick={addAchievement} className="gap-1 text-xs h-7">
                    <PlusCircle className="h-3.5 w-3.5" /> Add Achievement
                  </Button>
                </div>
                {currentResume.achievements.map((ach, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-amber-500 mt-2 text-xs">★</span>
                    <Input
                      value={ach}
                      onChange={(e) => updateAchievement(idx, e.target.value)}
                      className="text-xs flex-1"
                      placeholder="Department rank 3 out of 240 · All-India rank 487 in GATE CS 2024"
                    />
                    <Button size="sm" variant="ghost" onClick={() => removeAchievement(idx)} className="h-8 text-slate-400 hover:text-rose-500 shrink-0">
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </Card>
            </div>
          )}

          {/* ── TAB: PRIVATE PDF STORAGE ──────────────────────────────────── */}
          {activeTab === 'upload' && (
            <Card className="p-8 max-w-xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <FolderOpen className="h-10 w-10 text-indigo-600 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Private Cloud PDF Storage</h3>
                <p className="text-xs text-slate-500">
                  Upload a resume PDF to your{' '}
                  {isFirebaseConfigured ? (
                    <span className="font-semibold text-indigo-600">Firebase Storage</span>
                  ) : (
                    <span className="font-semibold text-amber-600">local demo storage</span>
                  )}{' '}
                  — scoped strictly to your authenticated session.
                </p>
              </div>

              {uploadError && (
                <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{uploadError}</div>
              )}

              {isUploading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-indigo-700 dark:text-indigo-300">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Uploading to Firebase Storage…
                    </span>
                    <span className="text-slate-500">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} max={100} className="h-1.5" />
                </div>
              )}

              <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
                <label className="cursor-pointer block space-y-2">
                  <input type="file" accept=".pdf" onChange={handleFileUpload} disabled={isUploading} className="hidden" />
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-indigo-600 hover:underline">Click to choose PDF</span>
                    <span className="text-xs text-slate-500"> or drag and drop</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block">PDF only (Max size 5 MB)</span>
                </label>
              </div>

              {uploadedFileName && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-800 dark:bg-emerald-950/20 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{uploadedFileName}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => { setUploadedFileName(null); toast({ title: 'File removed from storage', type: 'info' }); }} className="h-7 text-xs text-rose-600 hover:bg-rose-50">
                    Delete
                  </Button>
                </div>
              )}
            </Card>
          )}
        </main>
      </div>

      {/* New Version Dialog */}
      <Dialog open={isNewModalOpen} onOpenChange={setIsNewModalOpen}>
        <DialogHeader>
          <DialogTitle>Create New Resume Version</DialogTitle>
          <DialogDescription>Tailor a version for specific company profiles (e.g. SDE vs Data Analyst).</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateVersion} className="space-y-4 py-2 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Version Title *</label>
            <Input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Frontend Engineering Resume" />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Target Role *</label>
            <Input required value={newTargetRole} onChange={(e) => setNewTargetRole(e.target.value)} placeholder="Frontend Engineer" />
          </div>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => setIsNewModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Version</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
