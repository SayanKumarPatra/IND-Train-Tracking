/**
 * Proposed unified Firestore schema for IND Train Tracking (Phase 3 proposal).
 *
 * No live Firestore documents or Security Rules are modified by this file.
 * Consolidates user-specific data cleanly under `users/{uid}` as preferred.
 *
 * PRIVACY:
 * - Never store Railway API keys or secrets in Firestore.
 * - Never store PNR numbers or passenger travel records in Firestore.
 */

export const PROPOSED_FIRESTORE_PATHS = {
  /** Single user root doc: profile, language, theme, default camera/map settings */
  userProfile: (uid: string) => `users/${uid}`,
  /** Subcollection of saved/favourite trains keyed by 5-digit trainNumber */
  savedTrain: (uid: string, trainNumber: string) => `users/${uid}/saved_trains/${trainNumber}`,
  /** Subcollection of saved stations keyed by stationCode */
  savedStation: (uid: string, stationCode: string) => `users/${uid}/saved_stations/${stationCode}`,
  /** Single doc holding notification preferences (no sensitive PNR data) */
  notificationPrefs: (uid: string) => `users/${uid}/settings/notifications`,
} as const;

export interface UserProfileDoc {
  uid: string;
  isAnonymous: boolean;
  displayName: string;
  preferences: {
    language: 'en' | 'bn' | 'hi';
    theme: 'light' | 'dark';
    defaultCameraMode: 'isometric' | 'top';
    defaultMapView: 'map' | '3d';
    animationsEnabled: boolean;
  };
  updatedAtIso: string;
}

export interface SavedTrainDoc {
  trainNumber: string;
  label?: string;
  addedAtIso: string;
}

export interface SavedStationDoc {
  stationCode: string;
  label?: string;
  addedAtIso: string;
}

/**
 * Proposed minimal diff comparison vs existing `firebase.rules.example`:
 *
 * Existing repo `firebase.rules.example` uses 4 separate top-level collections:
 *   - /users/{uid}
 *   - /user_favourites/{uid}
 *   - /user_recent_searches/{uid}
 *   - /notification_preferences/{uid}
 *
 * Proposed unified `users/{uid}` layout (WAIT FOR APPROVAL before publishing):
 *
 *   match /users/{uid} {
 *     allow read, write: if request.auth != null && request.auth.uid == uid;
 *
 *     match /saved_trains/{trainNumber} {
 *       allow read, write: if request.auth != null && request.auth.uid == uid
 *         && trainNumber.matches('^[0-9]{5}$');
 *     }
 *     match /saved_stations/{stationCode} {
 *       allow read, write: if request.auth != null && request.auth.uid == uid
 *         && stationCode.matches('^[A-Z0-9]{1,6}$');
 *     }
 *     match /settings/{settingId} {
 *       allow read, write: if request.auth != null && request.auth.uid == uid;
 *     }
 *   }
 */
