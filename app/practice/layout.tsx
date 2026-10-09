'use client';

import React from 'react';
import { ProtectedRoute } from '@/components/firebase/protected-route';

export default function PracticeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
