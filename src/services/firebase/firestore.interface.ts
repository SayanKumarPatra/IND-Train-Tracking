import type { Language, UserPreferences } from '@/src/types/railway';

/**
 * Planned Cloud Firestore collection layout for IND Train Tracking.
 * See FIREBASE_SETUP.md and firebase.rules.example for access control design.
 */
export const FIRESTORE_COLLECTIONS = {
  users: 'users',
  favourites: 'user_favourites',
  recentSearches: 'user_recent_searches',
  notificationPrefs: 'notification_preferences',
} as const;

export interface FirestoreUserDocument {
  uid: string;
  isGuest: boolean;
  displayName: string;
  language: Language;
  preferences: UserPreferences;
  updatedAtIso: string;
}

export interface FirestoreFavouriteTrainDocument {
  trainNumber: string;
  addedAtIso: string;
}

export interface FirestoreNotificationPreferenceDocument {
  uid: string;
  enabled: boolean;
  fcmToken?: string;
  subscribedTrainNumbers: string[];
  updatedAtIso: string;
}
