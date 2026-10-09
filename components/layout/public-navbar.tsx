'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, Sun, Moon, ArrowRight } from 'lucide-react';
import { usePlacementStore } from '@/lib/store';
import { useAuth } from '@/lib/firebase/auth-context';
import { Button } from '@/components/ui/button';

export function PublicNavbar() {
  const { theme, toggleTheme } = usePlacementStore();
  const { firebaseUser, loading } = useAuth();
  const isAuthenticated = !loading && Boolean(firebaseUser);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center space-x-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              PlacementPilot
            </span>
          </div>
        </Link>

        {/* Center Links */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Link href="/#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Features
          </Link>
          <Link href="/#modules" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Modules
          </Link>
          <Link href="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Pricing
          </Link>
          <Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            For Colleges
          </Link>
        </nav>

        {/* Right CTA */}
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            className="h-8 w-8 rounded-full"
            title="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" />
            )}
          </Button>

          {!isAuthenticated && (
            <Link href="/login">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-xs">
                Sign In
              </Button>
            </Link>
          )}

          <Link href={isAuthenticated ? '/dashboard' : '/login'}>
            <Button size="sm" className="text-xs font-semibold gap-1.5 shadow-md shadow-indigo-500/20">
              <span>Go to App</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
