'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  Compass,
  Building2,
  FileText,
  MessageSquareCode,
  Award,
  MapPin,
  GraduationCap,
  ShieldCheck,
  CreditCard,
  Settings,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { usePlacementStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface NavItem {
  href: string;
  label: string;
  icon: any;
  badge?: number | string;
  roleProtected?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export function AppSidebar() {
  const pathname = usePathname();
  const { user, applications, resetToDemoData } = usePlacementStore();

  const navGroups: NavGroup[] = [
    {
      label: 'Core',
      items: [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/applications', label: 'Job Tracker', icon: Briefcase, badge: applications.length },
        { href: '/discovery', label: 'Job Discovery', icon: Compass },
        { href: '/companies', label: 'Companies', icon: Building2 },
      ],
    },
    {
      label: 'Preparation',
      items: [
        { href: '/resumes', label: 'Resume Builder', icon: FileText },
        { href: '/interviews', label: 'Interview Prep', icon: MessageSquareCode },
        { href: '/practice', label: 'Aptitude & Tech', icon: Award },
        { href: '/roadmap', label: 'Study Planner', icon: MapPin },
      ],
    },
    {
      label: 'Portals',
      items: [
        {
          href: '/coordinator',
          label: 'Campus Drives',
          icon: GraduationCap,
          roleProtected: 'coordinator',
        },
        {
          href: '/admin',
          label: 'Administration',
          icon: ShieldCheck,
          roleProtected: 'admin',
        },
      ],
    },
    {
      label: 'Account',
      items: [
        { href: '/pricing', label: 'Subscription Plans', icon: CreditCard },
        { href: '/settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const maxFreeApps = 15;
  const isPro = user.plan === 'pro' || user.plan === 'campus';
  const appsUsed = applications.length;

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/50 p-4 shrink-0 h-screen sticky top-0 justify-between">
      {/* Top: Logo & Nav */}
      <div className="space-y-6 overflow-y-auto">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center space-x-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
              PlacementPilot
            </span>
            <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
              Campus Career Hub
            </span>
          </div>
        </Link>

        {/* Navigation list */}
        <nav className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-all group',
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm font-semibold dark:bg-indigo-600'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-200'
                      )}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0 transition-colors',
                            isActive
                              ? 'text-white'
                              : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300'
                          )}
                        />
                        <span>{item.label}</span>
                      </div>

                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            'rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                            isActive
                              ? 'bg-indigo-500 text-white'
                              : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}

                      {item.roleProtected && (
                        <span
                          className={cn(
                            'text-[9px] font-semibold uppercase px-1 rounded',
                            user.role === item.roleProtected
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-slate-200/50 text-slate-500 dark:bg-slate-800'
                          )}
                        >
                          {item.roleProtected}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom: Entitlements & Reset */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
        {/* Entitlement Quota */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center space-x-1">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span>{isPro ? 'Placement Pro' : 'Free Student'}</span>
            </span>
            <Link
              href="/pricing"
              className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {isPro ? 'Manage' : 'Upgrade'}
            </Link>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Applications</span>
              <span>
                {isPro ? `${appsUsed} (Unlimited)` : `${appsUsed} / ${maxFreeApps}`}
              </span>
            </div>
            {!isPro && <Progress value={appsUsed} max={maxFreeApps} className="h-1.5" />}
          </div>
        </div>

        {/* Reset Demo Data button for QA/Testing */}
        <button
          onClick={() => {
            if (confirm('Reset store back to default verified demo data?')) {
              resetToDemoData();
            }
          }}
          className="flex w-full items-center justify-center space-x-1.5 rounded-lg py-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </aside>
  );
}
