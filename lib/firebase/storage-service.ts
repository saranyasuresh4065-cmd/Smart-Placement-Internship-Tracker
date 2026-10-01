// lib/firebase/storage-service.ts
// Firebase Storage helpers for private resume PDF uploads.
// Downloads are signed via getDownloadURL which requires authentication.

import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  UploadTask,
} from 'firebase/storage';
import { storage } from './client';

// ─── Guard ────────────────────────────────────────────────────────────────────

function requireStorage() {
  if (!storage) throw new Error('Firebase Storage not initialised. Set Firebase env vars in .env.local.');
  return storage;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  percent: number;
}

// ─── Resume PDF Upload ────────────────────────────────────────────────────────

/**
 * Upload a resume PDF to a private, user-scoped path.
 * Storage path: resumes/{userId}/{resumeId}/filename.pdf
 *
 * @returns storagePath and downloadURL
 */
export function uploadResumePdf(
  userId: string,
  resumeId: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void
): {
  task: UploadTask;
  storagePath: string;
  promise: Promise<{ storagePath: string; downloadUrl: string }>;
} {
  const stor = requireStorage();

  if (!file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Only PDF files are accepted.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File size exceeds the 5 MB limit.');
  }

  const storagePath = `resumes/${userId}/${resumeId}/${Date.now()}_${file.name}`;
  const storageRef = ref(stor, storagePath);

  const metadata = {
    contentType: 'application/pdf',
    customMetadata: {
      userId,
      resumeId,
      originalName: file.name,
    },
  };

  const task = uploadBytesResumable(storageRef, file, metadata);

  const promise = new Promise<{ storagePath: string; downloadUrl: string }>((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        const percent = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.({
          bytesTransferred: snapshot.bytesTransferred,
          totalBytes: snapshot.totalBytes,
          percent,
        });
      },
      (error) => reject(error),
      async () => {
        const downloadUrl = await getDownloadURL(task.snapshot.ref);
        resolve({ storagePath, downloadUrl });
      }
    );
  });

  return { task, storagePath, promise };
}

/**
 * Get a download URL for an existing resume PDF by its storage path.
 * Requires the caller to be authenticated (enforced by Storage Security Rules).
 */
export async function getResumePdfUrl(storagePath: string): Promise<string> {
  const stor = requireStorage();
  const storageRef = ref(stor, storagePath);
  return getDownloadURL(storageRef);
}

/**
 * Delete a resume PDF from Storage.
 */
export async function deleteResumePdf(storagePath: string): Promise<void> {
  const stor = requireStorage();
  const storageRef = ref(stor, storagePath);
  await deleteObject(storageRef);
}

// ─── Profile Avatar Upload ────────────────────────────────────────────────────

export function uploadProfileAvatar(
  userId: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void
): {
  task: UploadTask;
  storagePath: string;
  promise: Promise<{ storagePath: string; downloadUrl: string }>;
} {
  const stor = requireStorage();

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPEG, PNG, or WebP images are accepted.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('Avatar size exceeds the 2 MB limit.');
  }

  const ext = file.name.split('.').pop();
  const storagePath = `avatars/${userId}/avatar.${ext}`;
  const storageRef = ref(stor, storagePath);

  const metadata = {
    contentType: file.type,
    customMetadata: { userId },
  };

  const task = uploadBytesResumable(storageRef, file, metadata);

  const promise = new Promise<{ storagePath: string; downloadUrl: string }>((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        const percent = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.({
          bytesTransferred: snapshot.bytesTransferred,
          totalBytes: snapshot.totalBytes,
          percent,
        });
      },
      (error) => reject(error),
      async () => {
        const downloadUrl = await getDownloadURL(task.snapshot.ref);
        resolve({ storagePath, downloadUrl });
      }
    );
  });

  return { task, storagePath, promise };
}
