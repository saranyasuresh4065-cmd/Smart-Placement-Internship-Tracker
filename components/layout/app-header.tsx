'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Sun,
  Moon,
  Compass,
  CheckCircle2,
  Calendar,
  Building,
  UserCheck,
  ChevronDown,
  Sparkles,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import { usePlacementStore } from '@/lib/store';
import { useAuth } from '@/lib/firebase/auth-context';
import { formatDateTimeIST } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserRole } from '@/lib/types';

export function AppHeader() {
  const {
    user,
    theme,
    toggleTheme,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    switchRole,
  } = usePlacementStore();

  const { firebaseUser, userProfile, logOut, isFirebaseConfigured } = useAuth();

  // When Firebase user is active, prefer its profile name/email over the fallback store
  const displayName = firebaseUser
    ? (userProfile?.full_name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || user.full_name)
    : user.full_name;
  const displayInitials = (displayName || 'U')
    .split(' ')
    .filter(Boolean)
    .map((n: string) => n[0])
    .join('')
    .toUpperCase() || 'U';

  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 sm:px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      {/* Mobile brand & breadcrumb */}
      <div className="flex items-center space-x-3">
        <Link href="/dashboard" className="flex items-center space-x-2 md:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Compass className="h-4 w-4" />
          </div>
          <span className="font-bold text-slate-900 dark:text-white">PlacementPilot</span>
        </Link>
        <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">{user.college}</span>
          <span>•</span>
          <span>Batch of {user.grad_year}</span>
          <span>•</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{user.cgpa} CGPA</span>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Role Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen(!roleMenuOpen)}
            className="flex items-center space-x-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            <UserCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="capitalize">{user.role} View</span>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </button>

          {roleMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-400">
                Switch Role Persona
              </p>
              {(['student', 'coordinator', 'admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    switchRole(r);
                    setRoleMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                    user.role === r
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="capitalize font-medium">{r}</span>
                  {user.role === r && <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          className="h-8 w-8 rounded-full"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" />
          )}
        </Button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative h-8 w-8 rounded-full"
          >
            <Bell className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                {unreadCount}
              </span>
            )}
          </Button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 z-50 animate-fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <Badge variant="default" className="text-[10px] py-0 px-1.5">
                      {unreadCount} new
                    </Badge>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto mt-2">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No notifications right now.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`py-3 px-2 flex items-start space-x-3 rounded-lg cursor-pointer transition-colors ${
                        !n.is_read
                          ? 'bg-indigo-50/50 dark:bg-indigo-950/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="mt-0.5 rounded-full p-1.5 bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
                        {n.type === 'interview' && <Calendar className="h-3.5 w-3.5" />}
                        {n.type === 'drive' && <Building className="h-3.5 w-3.5" />}
                        {n.type === 'system' && <Sparkles className="h-3.5 w-3.5" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {n.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {n.message}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {formatDateTimeIST(n.created_at)}
                        </span>
                      </div>
                      {n.link && (
                        <Link
                          href={n.link}
                          onClick={() => setNotifOpen(false)}
                          className="text-slate-400 hover:text-indigo-600"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Name */}
        <Link
          href="/settings"
          className="flex items-center space-x-2 rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-xs font-bold text-white">
            {displayInitials}
          </div>
          <span className="hidden lg:inline text-xs font-semibold text-slate-800 dark:text-slate-200">
            {displayName.split(' ')[0]}
          </span>
        </Link>

        {/* Logout button */}
        {firebaseUser && (
          <Button
            variant="outline"
            size="icon"
            onClick={logOut}
            className="h-8 w-8 rounded-full text-rose-500 hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        )}
      </div>
    </header>
  );
}
