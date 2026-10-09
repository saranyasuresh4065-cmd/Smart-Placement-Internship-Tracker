'use client';

import React from 'react';
import { ProtectedRoute } from '@/components/firebase/protected-route';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute requiredRole="admin">{children}</ProtectedRoute>;
}
