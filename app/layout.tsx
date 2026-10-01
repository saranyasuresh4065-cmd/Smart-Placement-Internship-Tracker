import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ui/toast';
import { AuthProvider } from '@/lib/firebase/auth-context';
import { PlacementStoreProvider } from '@/lib/store';
import { FirebaseConfigBanner } from '@/components/firebase/firebase-config-banner';

export const metadata: Metadata = {
  title: 'PlacementPilot — Smart Placement & Internship Tracker',
  description:
    'PlacementPilot is the ultimate career management platform for Indian college students, placement coordinators, and freshers. Track applications, build ATS resumes, practice aptitude, and master interviews in one place.',
  keywords: [
    'placement tracker',
    'internship tracker',
    'college placements India',
    'resume builder',
    'aptitude practice',
    'interview preparation',
    'TPO software',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased font-sans">
        <AuthProvider>
          <PlacementStoreProvider>
            <ToastProvider>
              <FirebaseConfigBanner />
              {children}
            </ToastProvider>
          </PlacementStoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
