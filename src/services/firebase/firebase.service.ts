import {
  onAuthStateChanged,
  signInAnonymously as fbSignInAnonymously,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import type { UserPreferences } from '@/src/types/railway';
import {
  getFirebaseClientAuth,
  getFirebaseClientConfig,
  getFirebaseClientFirestore,
} from './firebase.client';
import type { AuthUserProfile, FirebaseAuthServiceInterface } from './firebase.interface';

/**
 * Approved unified Cloud Firestore paths under `users/{uid}`.
 * Matches the Phase 3 approved schema:
 *   users/{uid}
 *     saved_trains/{trainNumber}
 *     saved_stations/{stationCode}
 *     settings/{settingId}
 */
export const UNIFIED_USER_COLLECTIONS = {
  userDoc: (uid: string) => ['users', uid] as const,
  savedTrainsCol: (uid: string) => ['users', uid, 'saved_trains'] as const,
  savedTrainDoc: (uid: string, trainNumber: string) =>
    ['users', uid, 'saved_trains', trainNumber] as const,
  savedStationsCol: (uid: string) => ['users', uid, 'saved_stations'] as const,
  savedStationDoc: (uid: string, stationCode: string) =>
    ['users', uid, 'saved_stations', stationCode] as const,
  notificationSettingsDoc: (uid: string) =>
    ['users', uid, 'settings', 'notifications'] as const,
};

function mapFirebaseUser(user: User): AuthUserProfile {
  return {
    uid: user.uid,
    isAnonymous: user.isAnonymous,
    displayName: user.displayName || (user.isAnonymous ? 'Guest Traveller' : 'Rail User'),
    ...(user.email ? { email: user.email } : {}),
    createdAt: user.metadata.creationTime || new Date().toISOString(),
  };
}

class FirebaseClientAuthService implements FirebaseAuthServiceInterface {
  getStatus() {
    return getFirebaseClientConfig().status;
  }

  getCurrentUser(): AuthUserProfile | null {
    const auth = getFirebaseClientAuth();
    if (!auth?.currentUser) return null;
    return mapFirebaseUser(auth.currentUser);
  }

  async signInAnonymously(): Promise<AuthUserProfile> {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      throw new Error(
        'Firebase Client SDK is not configured yet. Set VITE_FIREBASE_* environment variables.'
      );
    }
    const credential = await fbSignInAnonymously(auth);
    return mapFirebaseUser(credential.user);
  }

  async getIdToken(forceRefresh = false): Promise<string | null> {
    const auth = getFirebaseClientAuth();
    if (!auth?.currentUser) return null;
    return auth.currentUser.getIdToken(forceRefresh);
  }

  subscribeAuthState(callback: (user: AuthUserProfile | null) => void): () => void {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      callback(null);
      return () => {};
    }
    return onAuthStateChanged(auth, (fbUser) => {
      callback(fbUser ? mapFirebaseUser(fbUser) : null);
    });
  }

  async signOut(): Promise<void> {
    const auth = getFirebaseClientAuth();
    if (!auth) return;
    await fbSignOut(auth);
  }
}

class FirebaseUnifiedUserDataService {
  private requireDbAndUid(): { db: NonNullable<ReturnType<typeof getFirebaseClientFirestore>>; uid: string } {
    const auth = getFirebaseClientAuth();
    const db = getFirebaseClientFirestore();
    if (!auth || !db) {
      throw new Error('Firebase Client SDK is not configured yet.');
    }
    const uid = auth.currentUser?.uid;
    if (!uid) {
      throw new Error('User is not signed in. Anonymous authentication is required first.');
    }
    return { db, uid };
  }

  async syncPreferences(prefs: UserPreferences): Promise<void> {
    const { db, uid } = this.requireDbAndUid();
    await setDoc(
      doc(db, ...UNIFIED_USER_COLLECTIONS.userDoc(uid)),
      {
        uid,
        isAnonymous: getFirebaseClientAuth()?.currentUser?.isAnonymous ?? true,
        preferences: prefs,
        updatedAtIso: new Date().toISOString(),
      },
      { merge: true }
    );
  }

  async getPreferences(): Promise<UserPreferences | null> {
    const { db, uid } = this.requireDbAndUid();
    const snap = await getDoc(doc(db, ...UNIFIED_USER_COLLECTIONS.userDoc(uid)));
    if (!snap.exists()) return null;
    const data = snap.data();
    return (data.preferences as UserPreferences | undefined) ?? null;
  }

  async saveTrain(trainNumber: string, label?: string): Promise<void> {
    const clean = trainNumber.trim();
    if (!/^\d{5}$/.test(clean)) {
      throw new Error('Train number must be exactly 5 digits.');
    }
    const { db, uid } = this.requireDbAndUid();
    await setDoc(doc(db, ...UNIFIED_USER_COLLECTIONS.savedTrainDoc(uid, clean)), {
      trainNumber: clean,
      ...(label ? { label: label.trim().slice(0, 80) } : {}),
      addedAtIso: new Date().toISOString(),
    });
  }

  async removeTrain(trainNumber: string): Promise<void> {
    const clean = trainNumber.trim();
    if (!/^\d{5}$/.test(clean)) return;
    const { db, uid } = this.requireDbAndUid();
    await deleteDoc(doc(db, ...UNIFIED_USER_COLLECTIONS.savedTrainDoc(uid, clean)));
  }

  async listSavedTrains(): Promise<string[]> {
    const { db, uid } = this.requireDbAndUid();
    const snap = await getDocs(collection(db, ...UNIFIED_USER_COLLECTIONS.savedTrainsCol(uid)));
    return snap.docs.map((d) => d.id);
  }

  async saveStation(stationCode: string, label?: string): Promise<void> {
    const clean = stationCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{1,6}$/.test(clean)) {
      throw new Error('Invalid station code.');
    }
    const { db, uid } = this.requireDbAndUid();
    await setDoc(doc(db, ...UNIFIED_USER_COLLECTIONS.savedStationDoc(uid, clean)), {
      stationCode: clean,
      ...(label ? { label: label.trim().slice(0, 80) } : {}),
      addedAtIso: new Date().toISOString(),
    });
  }

  async removeStation(stationCode: string): Promise<void> {
    const clean = stationCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{1,6}$/.test(clean)) return;
    const { db, uid } = this.requireDbAndUid();
    await deleteDoc(doc(db, ...UNIFIED_USER_COLLECTIONS.savedStationDoc(uid, clean)));
  }

  async listSavedStations(): Promise<string[]> {
    const { db, uid } = this.requireDbAndUid();
    const snap = await getDocs(collection(db, ...UNIFIED_USER_COLLECTIONS.savedStationsCol(uid)));
    return snap.docs.map((d) => d.id);
  }
}

export const firebaseAuthService = new FirebaseClientAuthService();
export const firebaseUserDataService = new FirebaseUnifiedUserDataService();
