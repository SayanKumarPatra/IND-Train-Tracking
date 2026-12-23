import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

/**
 * Firebase Web Client SDK initializer (IND-Train-Tracking / ind-train-tracking).
 *
 * SECURITY & HONESTY:
 * - Reads ONLY public Vite client environment variables (VITE_FIREBASE_*).
 * - Never reads or embeds Firebase Admin private keys or Railway API keys.
 * - Does NOT invent fake credentials or initialize when env vars are missing.
 */

const DEFAULT_PROJECT_ID = 'ind-train-tracking';

export interface FirebaseClientStatus {
  configured: boolean;
  projectId: string;
  missingClientVars: string[];
}

function readClientEnv(key: string): string {
  const val = import.meta.env?.[key as keyof ImportMetaEnv];
  return typeof val === 'string' ? val.trim() : '';
}

export function getFirebaseClientConfig(): {
  options: FirebaseOptions | null;
  status: FirebaseClientStatus;
} {
  const apiKey = readClientEnv('VITE_FIREBASE_API_KEY');
  const authDomain = readClientEnv('VITE_FIREBASE_AUTH_DOMAIN');
  const projectId = readClientEnv('VITE_FIREBASE_PROJECT_ID') || DEFAULT_PROJECT_ID;
  const storageBucket = readClientEnv('VITE_FIREBASE_STORAGE_BUCKET');
  const messagingSenderId = readClientEnv('VITE_FIREBASE_MESSAGING_SENDER_ID');
  const appId = readClientEnv('VITE_FIREBASE_APP_ID');

  const missingClientVars: string[] = [];
  if (!apiKey) missingClientVars.push('VITE_FIREBASE_API_KEY');
  if (!authDomain) missingClientVars.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!projectId) missingClientVars.push('VITE_FIREBASE_PROJECT_ID');
  if (!appId) missingClientVars.push('VITE_FIREBASE_APP_ID');

  if (missingClientVars.length > 0) {
    return {
      options: null,
      status: {
        configured: false,
        projectId,
        missingClientVars,
      },
    };
  }

  return {
    options: {
      apiKey,
      authDomain,
      projectId,
      ...(storageBucket ? { storageBucket } : {}),
      ...(messagingSenderId ? { messagingSenderId } : {}),
      appId,
    },
    status: {
      configured: true,
      projectId,
      missingClientVars: [],
    },
  };
}

export function isFirebaseClientConfigured(): boolean {
  return getFirebaseClientConfig().status.configured;
}

export function getFirebaseClientApp(): FirebaseApp | null {
  const { options } = getFirebaseClientConfig();
  if (!options) return null;
  return getApps().length > 0 ? getApp() : initializeApp(options);
}

export function getFirebaseClientAuth(): Auth | null {
  const app = getFirebaseClientApp();
  return app ? getAuth(app) : null;
}

export function getFirebaseClientFirestore(): Firestore | null {
  const app = getFirebaseClientApp();
  return app ? getFirestore(app) : null;
}
