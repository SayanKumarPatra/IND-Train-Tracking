export const APP_CONFIG = {
  name: 'IND Train Tracking',
  shortName: 'IND Tracker',
  version: '1.0.0-frontend-demo',
  tagline: 'Indian Railway 3D Tracking Platform',
  demoMode: true,
  apiBudgetLabel: '₹0 (Frontend Demo Phase)',
  assets: {
    appIcon: '/assets/aistudio/IND_Train_Tracking_App_Icon_74b15401.png',
    loadingIcon: '/assets/aistudio/Stylized_Orange_Train_Icon_0e5c9b5e.png',
  },
  colors: {
    primary: '#F07818',
    secondary: '#FF9A3D',
    light: '#FFF0E3',
    white: '#FFFFFF',
    textMain: '#292929',
    textMuted: '#777777',
    surfaceLight: '#F7F7F7',
    borderLight: '#EAEAEA',
  },
  models3d: {
    express: '/models/express-train.glb',
    vandeBharat: '/models/vande-bharat.glb',
  },
  map: {
    /**
     * Configurable MapLibre style JSON URL.
     * Leave empty to use the built-in offline India railway schematic map.
     * Example future value: VITE_MAPLIBRE_STYLE_URL="https://demotiles.maplibre.org/style.json"
     */
    styleUrl: (import.meta.env.VITE_MAPLIBRE_STYLE_URL as string | undefined) || '',
    defaultCenter: [78.9629, 22.5937] as [number, number],
    defaultZoom: 4.5,
    indiaBounds: [
      [66.5, 6.5],
      [98.5, 36.5],
    ] as [[number, number], [number, number]],
  },
  api: {
    // Future integration base URL; unused in frontend-only demo phase.
    baseUrl: (import.meta.env.VITE_RAILWAY_API_BASE_URL as string | undefined) || '',
    providerMode: 'mock' as 'mock' | 'live',
  },
  storageKeys: {
    preferences: 'ind_train_tracking_prefs_v1',
    favourites: 'ind_train_tracking_favourites_v1',
    recentSearches: 'ind_train_tracking_recent_searches_v1',
    recentTrains: 'ind_train_tracking_recent_trains_v1',
    notifications: 'ind_train_tracking_notifications_v1',
    onboardingDone: 'ind_train_tracking_onboarding_v1',
  },
} as const;
