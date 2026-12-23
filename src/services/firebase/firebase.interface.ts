import type { UserPreferences } from '@/src/types/railway';

export interface AuthUserProfile {
  uid: string;
  isAnonymous: boolean;
  displayName: string;
  email?: string;
  createdAt: string;
}

export interface FirebaseAuthServiceInterface {
  getCurrentUser(): AuthUserProfile | null;
  signInAnonymously(): Promise<AuthUserProfile>;
  signOut(): Promise<void>;
}

export interface FirebaseMessagingInterface {
  requestPermissionAndToken(): Promise<string | null>;
  subscribeToTrainAlerts(trainNumber: string): Promise<void>;
  unsubscribeFromTrainAlerts(trainNumber: string): Promise<void>;
}

export interface FirebaseUserDataInterface {
  syncPreferences(uid: string, prefs: UserPreferences): Promise<void>;
  getPreferences(uid: string): Promise<UserPreferences | null>;
  saveFavourites(uid: string, trainNumbers: string[]): Promise<void>;
  getFavourites(uid: string): Promise<string[]>;
  saveRecentSearches(uid: string, queries: string[]): Promise<void>;
}
