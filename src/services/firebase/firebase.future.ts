import type {
  AuthUserProfile,
  FirebaseAuthServiceInterface,
  FirebaseMessagingInterface,
  FirebaseUserDataInterface,
} from './firebase.interface';
import type { UserPreferences } from '@/src/types/railway';

/**
 * Future Firebase adapter placeholder.
 * Intentionally does NOT import or initialize the Firebase SDK in Phase 1 (Frontend Demo).
 *
 * TODO: Replace method bodies with real Firebase Auth / Cloud Firestore / FCM calls
 * once a Firebase project is provisioned in Phase 2.
 */
export class FutureFirebaseAuthAdapter implements FirebaseAuthServiceInterface {
  getCurrentUser(): AuthUserProfile | null {
    return {
      uid: 'guest-local',
      isAnonymous: true,
      displayName: 'Guest Traveller',
      createdAt: new Date().toISOString(),
    };
  }

  async signInAnonymously(): Promise<AuthUserProfile> {
    throw new Error('Firebase Anonymous Authentication is not connected in Phase 1.');
  }

  async signOut(): Promise<void> {
    // TODO: Implement firebase/auth signOut()
  }
}

export class FutureFirebaseUserDataAdapter implements FirebaseUserDataInterface {
  async syncPreferences(_uid: string, _prefs: UserPreferences): Promise<void> {
    // TODO: Write to Firestore users/{uid}
  }

  async getPreferences(_uid: string): Promise<UserPreferences | null> {
    return null;
  }

  async saveFavourites(_uid: string, _trainNumbers: string[]): Promise<void> {
    // TODO: Persist to Firestore user_favourites/{uid}
  }

  async getFavourites(_uid: string): Promise<string[]> {
    return [];
  }

  async saveRecentSearches(_uid: string, _queries: string[]): Promise<void> {
    // TODO: Persist recent searches to Firestore
  }
}

export class FutureFirebaseMessagingAdapter implements FirebaseMessagingInterface {
  async requestPermissionAndToken(): Promise<string | null> {
    // TODO: Implement FCM getToken()
    return null;
  }

  async subscribeToTrainAlerts(_trainNumber: string): Promise<void> {
    // TODO: Register topic subscription server-side
  }

  async unsubscribeFromTrainAlerts(_trainNumber: string): Promise<void> {
    // TODO: Remove topic subscription server-side
  }
}
