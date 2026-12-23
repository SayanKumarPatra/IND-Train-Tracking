/**
 * Example Firebase configuration shape for future Phase 2 integration.
 *
 * TODO: Do NOT put real credentials in source control.
 * Populate via environment variables (VITE_FIREBASE_* or NEXT_PUBLIC_FIREBASE_*).
 */
export interface FirebaseClientConfigExample {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const FIREBASE_CONFIG_EXAMPLE: FirebaseClientConfigExample = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'your-project-id.firebaseapp.com',
  projectId: 'your-project-id',
  storageBucket: 'your-project-id.appspot.com',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_FIREBASE_APP_ID',
};
