import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from '@/src/config/app.config';
import { TRANSLATIONS, type TranslationDictionary } from '@/src/lib/i18n/translations';
import { localStorageService } from '@/src/services/storage/local-storage.service';
import type {
  AppNotification,
  CameraMode,
  Language,
  MapDisplayMode,
  ThemeMode,
  UserPreferences,
} from '@/src/types/railway';

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  theme: 'light',
  defaultCameraMode: 'isometric',
  defaultMapView: '3d',
  animationsEnabled: true,
};

const DEFAULT_NOTIFICATIONS: AppNotification[] = [];

interface AppContextValue {
  preferences: UserPreferences;
  t: TranslationDictionary;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setDefaultCameraMode: (mode: CameraMode) => void;
  setDefaultMapView: (mode: MapDisplayMode) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  favourites: string[];
  isFavourite: (trainNumber: string) => boolean;
  toggleFavourite: (trainNumber: string) => void;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  recentTrains: string[];
  addRecentTrain: (trainNumber: string) => void;
  notifications: AppNotification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  onboardingCompleted: boolean;
  completeGuestOnboarding: () => void;
  resetOnboarding: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const saved = localStorageService.get<Partial<UserPreferences>>(
      APP_CONFIG.storageKeys.preferences,
      {}
    );
    return { ...DEFAULT_PREFERENCES, ...saved };
  });

  const [favourites, setFavourites] = useState<string[]>(() =>
    localStorageService.get<string[]>(APP_CONFIG.storageKeys.favourites, [])
  );

  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    localStorageService.get<string[]>(APP_CONFIG.storageKeys.recentSearches, [])
  );

  const [recentTrains, setRecentTrains] = useState<string[]>(() =>
    localStorageService.get<string[]>(APP_CONFIG.storageKeys.recentTrains, [])
  );

  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    localStorageService
      .get<AppNotification[]>(APP_CONFIG.storageKeys.notifications, DEFAULT_NOTIFICATIONS)
      .filter((n) => !n.id.startsWith('demo-'))
  );

  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(() =>
    localStorageService.get<boolean>(APP_CONFIG.storageKeys.onboardingDone, false)
  );

  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = preferences.language;
    localStorageService.set(APP_CONFIG.storageKeys.preferences, preferences);
  }, [preferences]);

  useEffect(() => {
    localStorageService.set(APP_CONFIG.storageKeys.favourites, favourites);
  }, [favourites]);

  useEffect(() => {
    localStorageService.set(APP_CONFIG.storageKeys.recentSearches, recentSearches);
  }, [recentSearches]);

  useEffect(() => {
    localStorageService.set(APP_CONFIG.storageKeys.recentTrains, recentTrains);
  }, [recentTrains]);

  useEffect(() => {
    localStorageService.set(APP_CONFIG.storageKeys.notifications, notifications);
  }, [notifications]);

  const setLanguage = useCallback((language: Language) => {
    setPreferences((prev) => ({ ...prev, language }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPreferences((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setDefaultCameraMode = useCallback((defaultCameraMode: CameraMode) => {
    setPreferences((prev) => ({ ...prev, defaultCameraMode }));
  }, []);

  const setDefaultMapView = useCallback((defaultMapView: MapDisplayMode) => {
    setPreferences((prev) => ({ ...prev, defaultMapView }));
  }, []);

  const setAnimationsEnabled = useCallback((animationsEnabled: boolean) => {
    setPreferences((prev) => ({ ...prev, animationsEnabled }));
  }, []);

  const isFavourite = useCallback(
    (trainNumber: string) => favourites.includes(trainNumber),
    [favourites]
  );

  const toggleFavourite = useCallback((trainNumber: string) => {
    setFavourites((prev) =>
      prev.includes(trainNumber)
        ? prev.filter((id) => id !== trainNumber)
        : [trainNumber, ...prev]
    );
  }, []);

  const addRecentSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches((prev) =>
      [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6)
    );
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const addRecentTrain = useCallback((trainNumber: string) => {
    setRecentTrains((prev) =>
      [trainNumber, ...prev.filter((n) => n !== trainNumber)].slice(0, 6)
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const completeGuestOnboarding = useCallback(() => {
    setOnboardingCompleted(true);
    localStorageService.set(APP_CONFIG.storageKeys.onboardingDone, true);
  }, []);

  const resetOnboarding = useCallback(() => {
    setOnboardingCompleted(false);
    localStorageService.set(APP_CONFIG.storageKeys.onboardingDone, false);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      preferences,
      t: TRANSLATIONS[preferences.language],
      setLanguage,
      setTheme,
      toggleTheme,
      setDefaultCameraMode,
      setDefaultMapView,
      setAnimationsEnabled,
      favourites,
      isFavourite,
      toggleFavourite,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      recentTrains,
      addRecentTrain,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      onboardingCompleted,
      completeGuestOnboarding,
      resetOnboarding,
    }),
    [
      preferences,
      setLanguage,
      setTheme,
      toggleTheme,
      setDefaultCameraMode,
      setDefaultMapView,
      setAnimationsEnabled,
      favourites,
      isFavourite,
      toggleFavourite,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      recentTrains,
      addRecentTrain,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      onboardingCompleted,
      completeGuestOnboarding,
      resetOnboarding,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
