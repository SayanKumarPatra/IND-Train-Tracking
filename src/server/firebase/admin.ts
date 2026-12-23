import {
  cert,
  getApps,
  initializeApp,
  type App,
} from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getServerEnv } from '../config/env.ts';
import { AppApiError } from '../utils/errors.ts';

/**
 * Server-only Firebase Admin SDK singleton initializer.
 *
 * SECURITY:
 * - Never import from frontend/browser code.
 * - Reads strictly from server-side environment variables (never VITE_*).
 * - Never creates fake credentials or logs private key material.
 */

let cachedApp: App | null = null;

export function isFirebaseAdminConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(
    env.firebaseProjectId &&
      env.firebaseClientEmail &&
      env.firebasePrivateKey
  );
}

export function getFirebaseAdminStatus() {
  const env = getServerEnv();
  const missing: string[] = [];
  if (!env.firebaseProjectId) missing.push('FIREBASE_PROJECT_ID');
  if (!env.firebaseClientEmail) missing.push('FIREBASE_CLIENT_EMAIL');
  if (!env.firebasePrivateKey) missing.push('FIREBASE_PRIVATE_KEY');

  return {
    projectId: env.firebaseProjectId,
    configured: missing.length === 0,
    initialized: cachedApp !== null || getApps().length > 0,
    missingServerVars: missing,
  };
}

export function getFirebaseAdminApp(): App {
  if (cachedApp) return cachedApp;

  const existingApps = getApps();
  if (existingApps.length > 0) {
    cachedApp = existingApps[0];
    return cachedApp;
  }

  const env = getServerEnv();
  if (!env.firebaseProjectId || !env.firebaseClientEmail || !env.firebasePrivateKey) {
    throw new AppApiError({
      statusCode: 503,
      code: 'CREDENTIALS_MISSING',
      message:
        'Firebase Admin SDK credentials are not configured on the server yet.',
    });
  }

  if (!env.firebasePrivateKey.includes('PRIVATE KEY')) {
    throw new AppApiError({
      statusCode: 503,
      code: 'CREDENTIALS_MISSING',
      message: 'FIREBASE_PRIVATE_KEY appears malformed. Check escaped newlines (\\n).',
    });
  }

  cachedApp = initializeApp({
    credential: cert({
      projectId: env.firebaseProjectId,
      clientEmail: env.firebaseClientEmail,
      privateKey: env.firebasePrivateKey,
    }),
    projectId: env.firebaseProjectId,
  });

  return cachedApp;
}

export function getAdminAuth(): Auth {
  return getAuth(getFirebaseAdminApp());
}

export function getAdminFirestore(): Firestore {
  return getFirestore(getFirebaseAdminApp());
}
