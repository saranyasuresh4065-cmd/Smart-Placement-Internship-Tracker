'use client';

import React from 'react';
import { ProtectedRoute } from '@/components/firebase/protected-route';

export default function CompaniesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
