# PlacementPilot — Firebase Integration Guide

## Overview

PlacementPilot is a Next.js 14 App Router SaaS application backed by Firebase. This document covers the complete Firebase Console setup, environment configuration, security rules deployment, and emulator testing.

---

## Architecture

```
Client (Browser)
  └─ Firebase Web SDK  ─────────────────────────────┐
       ├─ Authentication  (email/password, Google)  │
       ├─ Firestore       (user data, applications) │  Firebase
       └─ Storage         (private resume PDFs)     │
                                                    │
Server (Next.js API Routes)                         │
  └─ Firebase Admin SDK  ──────────────────────────┘
       ├─ Verify ID tokens
       ├─ Set custom claims (roles)
       └─ Write audit logs
```

**Demo Mode**: When Firebase env vars are empty, the app runs fully with `localStorage`-backed seed data. All UI remains functional.

---

## Step 1 — Create Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → Name it `placement-pilot` → Continue
3. Disable Google Analytics (optional) → **Create project**

---

## Step 2 — Register Web App

1. In your project, click **⚙️ Project Settings** → **General** → **Your apps** → **Add app** (Web `</>`)
2. Name it `PlacementPilot Web` → **Register app**
3. Copy the `firebaseConfig` object values into `.env.local`:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abc123
```

---

## Step 3 — Enable Firebase Services

### Authentication
1. **Build** → **Authentication** → **Get started**
2. Enable **Email/Password** provider
3. Enable **Google** provider (set your project's support email)

### Firestore Database
1. **Build** → **Firestore Database** → **Create database**
2. Choose **production mode** → Select region (e.g. `asia-south1` for India)
3. Click **Done**

### Firebase Storage
1. **Build** → **Storage** → **Get started**
2. Choose **production mode** → Select region
3. Click **Done**

---

## Step 4 — Deploy Security Rules

```bash
# Install Firebase CLI if not already installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize project (select Firestore + Storage + Hosting + Emulators)
firebase init

# Deploy Firestore rules and indexes
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes

# Deploy Storage rules
firebase deploy --only storage

# Deploy all at once
firebase deploy --only firestore,storage
```

---

## Step 5 — Admin SDK Setup (for role management)

1. **Project Settings** → **Service accounts** → **Generate new private key**
2. Download the JSON file (keep it secret — never commit it)
3. Add to `.env.local`:

```bash
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQ...\n-----END PRIVATE KEY-----\n"
```

> **⚠️ Important**: The `FIREBASE_PRIVATE_KEY` must preserve literal `\n` characters. Wrap the value in double quotes in `.env.local`.

---

## Step 6 — First Admin User Setup

After your first real signup, assign the admin role:

```bash
# Using Firebase Admin SDK via your API route
# 1. Sign in as the first user in the app
# 2. Get your Firebase UID from the Firebase Console → Authentication → Users
# 3. Use the Firebase Admin SDK directly or call:

POST /api/admin/set-role
Authorization: Bearer <admin-id-token>
{
  "targetUserId": "abc123uid",
  "newRole": "admin"
}
```

For the very first admin, use the Firebase Admin SDK directly in a one-off script:

```typescript
// scripts/set-first-admin.ts
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const app = initializeApp({ credential: cert('./service-account.json') });
const auth = getAuth(app);

await auth.setCustomUserClaims('YOUR_UID_HERE', { role: 'admin' });
console.log('Admin role set. User must sign out and back in.');
```

---

## Step 7 — Local Testing with Firebase Emulators

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Start all emulators
firebase emulators:start

# Emulator endpoints:
# Auth:       http://localhost:9099
# Firestore:  http://localhost:8080
# Storage:    http://localhost:9199
# Emulator UI:http://localhost:4000
```

To point the app at emulators locally, add to `.env.local`:
```bash
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true
```

Then in `lib/firebase/client.ts`, connect emulators conditionally:
```typescript
if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://localhost:9099');
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectStorageEmulator(storage, 'localhost', 9199);
}
```

---

## Firestore Data Model

| Collection | Document ID | Key Fields |
|---|---|---|
| `users` | `{uid}` | role, plan, college, skills, onboarding_completed |
| `applications` | auto | user_id, company_name, status, status_history[] |
| `resumes` | auto | user_id, title, pdf_storage_path, completeness_score |
| `interviews` | auto | user_id, application_id, interview_date, status |
| `quiz_attempts` | auto | user_id, category, score, answers[] |
| `study_tasks` | auto | user_id, title, status, due_date |
| `notifications` | auto | user_id, is_read, type, created_at |
| `campus_drives` | auto | campus_id, company_name, status, deadline |
| `campus_registrations` | auto | drive_id, student_id, status |
| `company_notes` | `{uid}_{companyId}` | user_id, notes, checklist[], is_favorite |
| `question_practice` | `{uid}_{questionId}` | user_id, star_answer, confidence_level |
| `audit_logs` | auto | user_id, action, target_type, target_id |
| `companies` | auto | name, industry, typical_roles (admin-managed) |
| `job_listings` | auto | company_name, role, deadline (admin-managed) |

---

## Firebase Storage Paths

| Path | Access |
|---|---|
| `resumes/{userId}/{resumeId}/{timestamp}_{filename}.pdf` | Owner only (Auth + UID match) |
| `avatars/{userId}/avatar.{ext}` | Public read, owner write |

---

## Security Model Summary

- **Students**: Read/write only their own documents. Cannot change role, plan, or ownership.
- **Coordinators**: Read campus drives + registrations, update registration status, create drives.
- **Admins**: Full read access, role assignment via server-side API only (never browser).
- **Server Admin SDK**: Writes audit logs, sets custom claims. Never exposed to client.
- **Storage**: Resume PDFs require authenticated ownership. No public access to private files.

---

## What Works Without Firebase (Demo Mode)

When `NEXT_PUBLIC_FIREBASE_API_KEY` is empty:
- ✅ Full UI with seed data (localStorage-backed)
- ✅ Demo login personas (Student/Coordinator/Admin)
- ✅ All CRUD operations (applications, interviews, tasks, etc.)
- ✅ Resume builder and PDF export
- ❌ Real authentication (no persistent accounts)
- ❌ Cloud data sync across devices
- ❌ Firebase Storage PDF upload
- ❌ Real email verification / password reset

---

## What Requires Firebase Credentials

| Feature | Requirement |
|---|---|
| Real signup / login | `NEXT_PUBLIC_FIREBASE_*` vars |
| Google sign-in | Auth provider enabled in Console |
| Data persistence | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| Resume PDF upload | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| Email verification | Authentication enabled |
| Password reset | Authentication enabled |
| Role assignment | `FIREBASE_*` Admin vars + API route |
| Audit logs | Admin SDK |
