import type { Language } from '@/src/types/railway';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  demoNotice: string;
  demoBadge: string;
  simulatedBadge: string;
  estimatedBadge: string;
  liveReportedBadge: string;
  unavailableBadge: string;
  guestMode: string;
  nav: {
    home: string;
    liveTracking: string;
    trackShort: string;
    search: string;
    searchShort: string;
    stationBoard: string;
    pnr: string;
    pnrShort: string;
    myTrains: string;
    settings: string;
    profile: string;
  };
  actions: {
    search: string;
    viewDetails: string;
    viewRoute: string;
    open3DTracking: string;
    addFavourite: string;
    removeFavourite: string;
    swapStations: string;
    play: string;
    pause: string;
    reset: string;
    clearAll: string;
    installApp: string;
    close: string;
    back: string;
    checkPnr: string;
    followTrain: string;
    isometricView: string;
    topView: string;
    mapView: string;
    view3D: string;
    hideControls: string;
    showControls: string;
    refresh: string;
    pullToRefresh: string;
    releaseToRefresh: string;
    refreshing: string;
    filters: string;
    all: string;
    liveTrack: string;
    zoomIn: string;
    zoomOut: string;
    resetMap: string;
    installIos: string;
  };
  stepper: {
    completed: string;
    current: string;
    upcoming: string;
    source: string;
    destination: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    recentSearches: string;
    quickActionsTitle: string;
    quickLiveStatus: string;
    quick3DMap: string;
    quickPnr: string;
    quickStationBoard: string;
    quickBetween: string;
    quickSchedule: string;
    featuredExpress: string;
    featuredVandeBharat: string;
    recentlyViewed: string;
    favouriteTrains: string;
    indiaMapPreview: string;
    infoTitle: string;
    infoSimulatedTitle: string;
    infoSimulatedBody: string;
    infoGuestTitle: string;
    infoGuestBody: string;
    info3DTitle: string;
    info3DBody: string;
    stopsLabel: string;
    demoRoutesLabel: string;
    headerSubtitle: string;
    heroHeadline: string;
    heroShortSub: string;
    searchShortPlaceholder: string;
    qaLiveStatus: string;
    qaBetweenStations: string;
    qaScheduleRoute: string;
    qaPnr: string;
    qaStationBoard: string;
    qaUpdates: string;
    qaRailNetwork: string;
    qaMyTrains: string;
    networkTitleTop: string;
    networkTitleAccent: string;
    networkDesc: string;
    openLiveMap: string;
    updatesTitle: string;
    viewAll: string;
    cancelledTrains: string;
    divertedTrains: string;
    rescheduledTrains: string;
    updatesUnavailableTitle: string;
    updatesUnavailableBody: string;
    featuredTitle: string;
    tabExpress: string;
    tabVandeBharat: string;
    menuTitle: string;
  };
  tracking: {
    title: string;
    subtitle: string;
    selectTrain: string;
    trainInfoSheet: string;
    currentStation: string;
    previousStation: string;
    nextStation: string;
    delay: string;
    onTime: string;
    minsLate: string;
    scheduledArrival: string;
    estimatedArrival: string;
    distanceTravelled: string;
    remainingDistance: string;
    journeyProgress: string;
    lastUpdated: string;
    dataStatus: string;
    currentSpeed: string;
    cameraMode: string;
    modelNotice: string;
    mapFallbackTitle: string;
    mapFallbackBody: string;
    routeLine: string;
    stationMarker: string;
    trainMarker: string;
    legend: string;
    pauseResume: string;
    followCamera: string;
    loading3D: string;
    webglUnavailableTitle: string;
    webglUnavailableBody: string;
    vandeBharat3D: string;
    express3D: string;
    proceduralLabel: string;
  };
  search: {
    title: string;
    tabByTrain: string;
    tabBetween: string;
    placeholderTrain: string;
    allCategories: string;
    fromStation: string;
    toStation: string;
    journeyDate: string;
    noResults: string;
    noResultsHint: string;
    resultsCount: string;
    selectDifferentStations: string;
  };
  details: {
    trainNumber: string;
    category: string;
    trainType: string;
    source: string;
    destination: string;
    totalStops: string;
    totalDistance: string;
    duration: string;
    avgSpeed: string;
    runningDays: string;
    coachConfig: string;
    catering: string;
    pantryYes: string;
    pantryNo: string;
    zoneLabel: string;
    timetable: string;
    fullRouteTitle: string;
    stop: string;
    station: string;
    arrival: string;
    departure: string;
    halt: string;
    distance: string;
    platform: string;
    day: string;
    currentDemoStop: string;
  };
  pnr: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    sampleHint: string;
    invalidError: string;
    boardingStation: string;
    destinationStation: string;
    journeyDate: string;
    travelClass: string;
    chartStatus: string;
    passenger: string;
    bookingStatus: string;
    currentStatus: string;
    coach: string;
    berth: string;
    demoDisclaimer: string;
  };
  station: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    arriving: string;
    departing: string;
    through: string;
    expected: string;
    scheduled: string;
    noTrains: string;
    platforms: string;
    zone: string;
  };
  favourites: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    exploreTrains: string;
    storedLocally: string;
  };
  settings: {
    title: string;
    subtitle: string;
    language: string;
    theme: string;
    lightTheme: string;
    darkTheme: string;
    defaultMapView: string;
    defaultCameraMode: string;
    animations: string;
    animationsDesc: string;
    guestInfoTitle: string;
    guestInfoBody: string;
    appVersion: string;
    dataMode: string;
    privacyTitle: string;
    privacyBody: string;
    architectureTitle: string;
    architectureBody: string;
    offlineNotice: string;
    tableRoute: string;
    tableStatus: string;
    tableNote: string;
    placeholderStatus: string;
    iosInstallTitle: string;
    iosInstallStep1: string;
    iosInstallStep2: string;
  };
  notifications: {
    title: string;
    markAllRead: string;
    empty: string;
    demo1Title: string;
    demo1Body: string;
    demo2Title: string;
    demo2Body: string;
    demo3Title: string;
    demo3Body: string;
    justNow: string;
    minsAgo: string;
    today: string;
  };
  welcome: {
    splashTagline: string;
    headerTagline: string;
    heading: string;
    subtitle: string;
    featureLiveLocation: string;
    featureTrainChat: string;
    featureSchedule: string;
    continueGoogle: string;
    googleSecureNote: string;
    googleNotConnected: string;
    continueGuest: string;
    legalPrefix: string;
    privacyPolicy: string;
    legalAnd: string;
    termsOfUse: string;
    privacyModalBody: string;
    termsModalBody: string;
    restartOnboarding: string;
  };
  loading: string;
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    appName: 'IND Train Tracking',
    tagline: 'Indian Railway 3D Tracking Platform',
    demoNotice: 'Railway data is fetched live on demand from connected APIs. Unavailable services are marked honestly.',
    demoBadge: 'LIVE API',
    simulatedBadge: 'SIMULATED',
    estimatedBadge: 'ESTIMATED',
    liveReportedBadge: 'LIVE REPORTED',
    unavailableBadge: 'UNAVAILABLE',
    guestMode: 'Guest Mode',
    nav: {
      home: 'Home',
      liveTracking: 'Live Tracking',
      trackShort: 'Track',
      search: 'Search Trains',
      searchShort: 'Search',
      stationBoard: 'Station Board',
      pnr: 'PNR Status',
      pnrShort: 'PNR',
      myTrains: 'My Trains',
      settings: 'Settings',
      profile: 'Profile',
    },
    actions: {
      search: 'Search',
      viewDetails: 'View Details',
      viewRoute: 'Full Route',
      open3DTracking: 'Open 3D Tracking',
      addFavourite: 'Save Train',
      removeFavourite: 'Saved',
      swapStations: 'Swap stations',
      play: 'Resume',
      pause: 'Pause',
      reset: 'Reset View',
      clearAll: 'Clear',
      installApp: 'Install App',
      close: 'Close',
      back: 'Back',
      checkPnr: 'Check PNR',
      followTrain: 'Follow Train',
      isometricView: '3D Isometric',
      topView: 'Top View',
      mapView: 'India Map',
      view3D: '3D Train',
      hideControls: 'Hide Controls',
      showControls: 'Show Controls',
      refresh: 'Refresh',
      pullToRefresh: 'Pull to refresh',
      releaseToRefresh: 'Release to refresh',
      refreshing: 'Updating...',
      filters: 'Filters',
      all: 'All',
      liveTrack: 'Live Track',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetMap: 'Reset map view',
      installIos: 'Install on iOS',
    },
    stepper: {
      completed: 'Completed',
      current: 'Current',
      upcoming: 'Upcoming',
      source: 'Source',
      destination: 'Destination',
    },
    home: {
      heroTitle: 'Track Indian Railways in 3D and real-time clarity.',
      heroSubtitle:
        'Explore Express and Vande Bharat routes across India, inspect demo station boards, check sample PNR statuses, and switch between 3D isometric and top views.',
      searchPlaceholder: 'Search by train number (e.g. 22436) or train name...',
      recentSearches: 'Recent Searches',
      quickActionsTitle: 'Quick Actions',
      quickLiveStatus: 'Live Train Status',
      quick3DMap: '3D Live Map',
      quickPnr: 'PNR Status',
      quickStationBoard: 'Station Live Board',
      quickBetween: 'Trains Between Stations',
      quickSchedule: 'Train Schedule',
      featuredExpress: 'Featured Express Trains',
      featuredVandeBharat: 'Featured Vande Bharat Trains',
      recentlyViewed: 'Recently Viewed Trains',
      favouriteTrains: 'Favourite Trains',
      indiaMapPreview: 'India Railway Network Preview',
      infoTitle: 'Platform Information',
      infoSimulatedTitle: 'Simulated Demo Data',
      infoSimulatedBody:
        'No live railway API is connected in this frontend phase. Every train position, delay, and PNR record is clearly marked as demo or simulated.',
      infoGuestTitle: 'Instant Guest Mode',
      infoGuestBody:
        'Search trains, save favourites locally, and explore 3D scenes without signing in. Firebase Anonymous Auth can be enabled later.',
      info3DTitle: 'Modular 3D Models',
      info3DBody:
        'Built with procedural Indian Express and Vande Bharat 3D assemblies ready to load external GLB files from public/models/.',
      stopsLabel: 'stops',
      demoRoutesLabel: 'demo routes',
      headerSubtitle: 'Indian Railways Information',
      heroHeadline: 'Track Your Train',
      heroShortSub: 'Live • Route • Schedule',
      searchShortPlaceholder: 'Search Train Number or Name',
      qaLiveStatus: 'Live Train Status',
      qaBetweenStations: 'Trains Between Stations',
      qaScheduleRoute: 'Train Schedule & Route',
      qaPnr: 'PNR Status',
      qaStationBoard: 'Station Live Board',
      qaUpdates: 'Railway Updates',
      qaRailNetwork: 'India Rail Network',
      qaMyTrains: 'My Trains',
      networkTitleTop: "Explore India's",
      networkTitleAccent: 'Rail Network',
      networkDesc: 'View routes, key stations and track trains on an interactive map.',
      openLiveMap: 'Open Live Map',
      updatesTitle: "Today's Railway Updates",
      viewAll: 'View All',
      cancelledTrains: 'Cancelled Trains',
      divertedTrains: 'Diverted Trains',
      rescheduledTrains: 'Rescheduled Trains',
      updatesUnavailableTitle: 'Live railway updates unavailable',
      updatesUnavailableBody:
        'No live Indian Railways feed is connected in this frontend demo phase. Cancelled, diverted, and rescheduled counts are intentionally left blank instead of showing fabricated data.',
      featuredTitle: 'Featured Trains',
      tabExpress: 'Express',
      tabVandeBharat: 'Vande Bharat',
      menuTitle: 'Navigation',
    },
    tracking: {
      title: 'Live Train Tracking',
      subtitle: 'Interactive India schematic map and 3D locomotive visualization using simulated route playback.',
      selectTrain: 'Select Train',
      trainInfoSheet: 'Train Status & Route',
      currentStation: 'Current Station',
      previousStation: 'Previous Station',
      nextStation: 'Next Station',
      delay: 'Delay Status',
      onTime: 'On Time',
      minsLate: 'min delayed',
      scheduledArrival: 'Scheduled Arrival',
      estimatedArrival: 'Estimated Arrival',
      distanceTravelled: 'Distance Travelled',
      remainingDistance: 'Remaining Distance',
      journeyProgress: 'Journey Progress',
      lastUpdated: 'Last Updated',
      dataStatus: 'Tracking Data Status',
      currentSpeed: 'Simulated Speed',
      cameraMode: 'Camera Mode',
      modelNotice: 'Procedural 3D placeholder model — drop licensed GLB files into public/models/ to replace automatically.',
      mapFallbackTitle: 'Built-in India Railway Schematic Map',
      mapFallbackBody:
        'No external MapLibre tile style URL is configured (₹0 API budget). Set VITE_MAPLIBRE_STYLE_URL to load live vector map tiles.',
      routeLine: 'Route Corridor',
      stationMarker: 'Station',
      trainMarker: 'Simulated Train',
      legend: 'Legend',
      pauseResume: 'Animation',
      followCamera: 'Camera Follow',
      loading3D: 'Loading 3D train...',
      webglUnavailableTitle: '3D Viewport Unavailable on This Device',
      webglUnavailableBody: 'WebGL could not initialize. Switch to the India Map tab above to track this train interactively.',
      vandeBharat3D: 'Vande Bharat 3D',
      express3D: 'Indian Express 3D',
      proceduralLabel: 'Procedural Placeholder',
    },
    search: {
      title: 'Search Trains',
      tabByTrain: 'By Number or Name',
      tabBetween: 'Between Stations',
      placeholderTrain: 'Enter train number or name...',
      allCategories: 'All Categories',
      fromStation: 'From Station',
      toStation: 'To Station',
      journeyDate: 'Journey Date',
      noResults: 'No matching trains found',
      noResultsHint: 'Try searching for 22436, 12301, Rajdhani, Vande Bharat, or Coromandel.',
      resultsCount: 'trains found',
      selectDifferentStations: 'Choose two different stations to search available routes.',
    },
    details: {
      trainNumber: 'Train Number',
      category: 'Category',
      trainType: 'Train Type',
      source: 'Source Station',
      destination: 'Destination Station',
      totalStops: 'Total Stations',
      totalDistance: 'Total Distance',
      duration: 'Journey Duration',
      avgSpeed: 'Average Speed',
      runningDays: 'Running Days (Placeholder)',
      coachConfig: 'Coach Configuration (Placeholder)',
      catering: 'Catering',
      pantryYes: 'Available',
      pantryNo: 'Not attached',
      zoneLabel: 'Zone',
      timetable: 'Route Timetable',
      fullRouteTitle: 'Full Train Route Timeline',
      stop: 'Stop',
      station: 'Station',
      arrival: 'Arrival',
      departure: 'Departure',
      halt: 'Halt',
      distance: 'Distance',
      platform: 'Platform',
      day: 'Day',
      currentDemoStop: 'Current Simulated Segment',
    },
    pnr: {
      title: 'PNR Status Enquiry',
      subtitle: 'Check the frontend enquiry workflow using sample 10-digit PNR numbers.',
      inputLabel: '10-Digit PNR Number',
      inputPlaceholder: 'Enter 10-digit PNR (e.g. 2415678901)',
      sampleHint: 'Try sample PNRs:',
      invalidError: 'Please enter a valid 10-digit numeric PNR number.',
      boardingStation: 'Boarding Station',
      destinationStation: 'Destination Station',
      journeyDate: 'Journey Date',
      travelClass: 'Class',
      chartStatus: 'Chart Status',
      passenger: 'Passenger',
      bookingStatus: 'Booking Status',
      currentStatus: 'Current Status',
      coach: 'Coach',
      berth: 'Berth / Seat',
      demoDisclaimer: 'DEMO DATA — Simulated placeholder only. No live reservation system is queried.',
    },
    station: {
      title: 'Station Live Board',
      subtitle: 'Browse simulated arriving, departing, and passing trains at major Indian junctions.',
      searchPlaceholder: 'Search station name or code (e.g. NDLS, HWH, MMCT)...',
      arriving: 'Arriving',
      departing: 'Departing',
      through: 'Passing',
      expected: 'Expected',
      scheduled: 'Scheduled',
      noTrains: 'No demo trains listed for this station yet.',
      platforms: 'Platforms',
      zone: 'Zone',
    },
    favourites: {
      title: 'My Trains',
      subtitle: 'Manage your saved favourite trains and recently viewed journeys stored in this browser.',
      emptyTitle: 'No saved trains yet',
      emptyBody: 'Save any Express or Vande Bharat train while searching or viewing details to access it quickly here.',
      exploreTrains: 'Search Trains',
      storedLocally: 'Stored locally in browser storage (Firestore adapter prepared for future sync).',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Customize language, theme, camera defaults, and view platform architecture status.',
      language: 'Display Language',
      theme: 'Appearance Theme',
      lightTheme: 'Light (Orange & White)',
      darkTheme: 'Dark Charcoal',
      defaultMapView: 'Default Tracking Panel',
      defaultCameraMode: 'Default 3D Camera Mode',
      animations: 'Train Route Animations',
      animationsDesc: 'Smoothly animate locomotives along the corridor and enable damped camera movement.',
      guestInfoTitle: 'Guest Mode Active',
      guestInfoBody: 'You are browsing without an account. All preferences and favourites stay on your device.',
      appVersion: 'Application Version',
      dataMode: 'Data Provider Mode',
      privacyTitle: 'Privacy & Local Storage',
      privacyBody: 'This frontend phase sends no personal data or railway queries to any external server.',
      architectureTitle: 'Backend Integration Readiness',
      architectureBody: 'Firebase interfaces, Railway API adapters, and API route placeholders are prepared in src/services/ and src/adapters/.',
      offlineNotice: 'You are currently offline. Cached interface and demo schedules remain available.',
      tableRoute: 'API Route',
      tableStatus: 'Status',
      tableNote: 'Note',
      placeholderStatus: 'Placeholder',
      iosInstallTitle: 'Install IND Train Tracking',
      iosInstallStep1: '1. Tap the Share button in Safari.',
      iosInstallStep2: '2. Scroll down and select Add to Home Screen.',
    },
    notifications: {
      title: 'Notifications',
      markAllRead: 'Mark all read',
      empty: 'No demo notifications right now.',
      demo1Title: 'Demo Simulation Active',
      demo1Body: 'Train 22436 Vande Bharat Express is shown in simulated playback mode between CNB and PRYJ.',
      demo2Title: 'Sample Delay Alert',
      demo2Body: 'Train 12301 Howrah–New Delhi Rajdhani Express shows a simulated 18 min delay.',
      demo3Title: '3D Models Ready',
      demo3Body: 'Procedural Express and Vande Bharat models are active. Drop licensed GLB files in public/models/ anytime.',
      justNow: 'Just now',
      minsAgo: '12m ago',
      today: 'Today',
    },
    welcome: {
      splashTagline: 'Live Train Status • Schedule • PNR • More',
      headerTagline: 'Indian Railway Train Status – Live, Fast & Accurate',
      heading: 'Welcome',
      subtitle: 'Track your trains and get real-time information',
      featureLiveLocation: 'Live Location',
      featureTrainChat: 'Train Chat',
      featureSchedule: 'Schedule & Stations',
      continueGoogle: 'Continue with Google',
      googleSecureNote: 'Your Google account is secure and private',
      googleNotConnected:
        'Google sign-in is not connected yet in this frontend phase. Please tap "Continue as Guest" to explore IND Train Tracking.',
      continueGuest: 'Continue as Guest',
      legalPrefix: 'By continuing, you agree to our',
      privacyPolicy: 'Privacy Policy',
      legalAnd: 'and',
      termsOfUse: 'Terms of Use',
      privacyModalBody:
        'IND Train Tracking currently runs in frontend-only Guest Mode. No personal information, Google credentials, or live railway enquiries are sent to external servers. Your saved trains and preferences stay strictly on this device.',
      termsModalBody:
        'All train positions, delays, station boards, and PNR results displayed in this phase are simulated demo examples for preview purposes. Do not rely on demo schedules for actual travel planning.',
      restartOnboarding: 'Return to Welcome Screen',
    },
    loading: 'Loading IND Train Tracking...',
  },

  bn: {
    appName: 'IND Train Tracking',
    tagline: 'ভারতীয় রেলওয়ে ৩ডি ট্র্যাকিং প্ল্যাটফর্ম',
    demoNotice: 'রেলওয়ে ডেটা সংযুক্ত API থেকে সরাসরি আনা হয়। অনুপলব্ধ সেবা স্পষ্টভাবে দেখানো হয়।',
    demoBadge: 'লাইভ API',
    simulatedBadge: 'সিমুলেটেড',
    estimatedBadge: 'আনুমানিক',
    liveReportedBadge: 'লাইভ রিপোর্টেড',
    unavailableBadge: 'অনুপলব্ধ',
    guestMode: 'গেস্ট মোড',
    nav: {
      home: 'হোম',
      liveTracking: 'লাইভ ট্র্যাকিং',
      trackShort: 'ট্র্যাক',
      search: 'ট্রেন খুঁজুন',
      searchShort: 'খুঁজুন',
      stationBoard: 'স্টেশন বোর্ড',
      pnr: 'PNR স্ট্যাটাস',
      pnrShort: 'PNR',
      myTrains: 'আমার ট্রেন',
      settings: 'সেটিংস',
      profile: 'প্রোফাইল',
    },
    actions: {
      search: 'অনুসন্ধান',
      viewDetails: 'বিস্তারিত',
      viewRoute: 'সম্পূর্ণ রুট',
      open3DTracking: '৩ডি ট্র্যাকিং খুলুন',
      addFavourite: 'সংরক্ষণ করুন',
      removeFavourite: 'সংরক্ষিত',
      swapStations: 'স্টেশন অদলবদল করুন',
      play: 'চালু করুন',
      pause: 'বিরতি',
      reset: 'রিসেট ভিউ',
      clearAll: 'মুছুন',
      installApp: 'অ্যাপ ইনস্টল',
      close: 'বন্ধ করুন',
      back: 'পিছনে',
      checkPnr: 'PNR যাচাই',
      followTrain: 'ট্রেন অনুসরণ',
      isometricView: '৩ডি ভিউ',
      topView: 'টপ ভিউ',
      mapView: 'ভারত ম্যাপ',
      view3D: '৩ডি ট্রেন',
      hideControls: 'কন্ট্রোল লুকান',
      showControls: 'কন্ট্রোল দেখান',
      refresh: 'রিফ্রেশ',
      pullToRefresh: 'রিফ্রেশ করতে টানুন',
      releaseToRefresh: 'ছেড়ে দিন',
      refreshing: 'আপডেট হচ্ছে...',
      filters: 'ফিল্টার',
      all: 'সব',
      liveTrack: 'লাইভ ট্র্যাক',
      zoomIn: 'বড় করুন',
      zoomOut: 'ছোট করুন',
      resetMap: 'ম্যাপ রিসেট করুন',
      installIos: 'iOS-এ ইনস্টল',
    },
    stepper: {
      completed: 'সম্পন্ন',
      current: 'বর্তমান',
      upcoming: 'আসন্ন',
      source: 'শুরু',
      destination: 'গন্তব্য',
    },
    home: {
      heroTitle: '৩ডি ও স্পষ্ট তথ্যের সাথে ভারতীয় রেলওয়ে ট্র্যাক করুন।',
      heroSubtitle:
        'এক্সপ্রেস ও বন্দে ভারত ট্রেনের রুট দেখুন, ডেমো স্টেশন বোর্ড পরীক্ষা করুন, নমুনা PNR যাচাই করুন এবং ৩ডি আইসোমেট্রিক ও টপ ভিউয়ের মধ্যে পরিবর্তন করুন।',
      searchPlaceholder: 'ট্রেন নম্বর (যেমন 22436) বা নাম লিখুন...',
      recentSearches: 'সাম্প্রতিক অনুসন্ধান',
      quickActionsTitle: 'দ্রুত সেবা',
      quickLiveStatus: 'লাইভ ট্রেন স্ট্যাটাস',
      quick3DMap: '৩ডি লাইভ ম্যাপ',
      quickPnr: 'PNR স্ট্যাটাস',
      quickStationBoard: 'স্টেশন লাইভ বোর্ড',
      quickBetween: 'দুটি স্টেশনের ট্রেন',
      quickSchedule: 'ট্রেনের সময়সূচি',
      featuredExpress: 'জনপ্রিয় এক্সপ্রেস ট্রেন',
      featuredVandeBharat: 'জনপ্রিয় বন্দে ভারত ট্রেন',
      recentlyViewed: 'সম্প্রতি দেখা ট্রেন',
      favouriteTrains: 'প্রিয় ট্রেনসমূহ',
      indiaMapPreview: 'ভারতীয় রেলওয়ে নেটওয়ার্ক',
      infoTitle: 'প্ল্যাটফর্ম তথ্য',
      infoSimulatedTitle: 'সিমুলেটেড ডেমো ডেটা',
      infoSimulatedBody:
        'এই ফ্রন্টএন্ড পর্যায়ে কোনো লাইভ রেলওয়ে API সংযুক্ত নেই। প্রতিটি ট্রেনের অবস্থান এবং PNR তথ্য ডেমো হিসেবে চিহ্নিত।',
      infoGuestTitle: 'তাৎক্ষণিক গেস্ট মোড',
      infoGuestBody:
        'লগইন ছাড়াই ট্রেন খুঁজুন, প্রিয় ট্রেন সংরক্ষণ করুন এবং ৩ডি ভিউ উপভোগ করুন।',
      info3DTitle: 'মডুলার ৩ডি মডেল',
      info3DBody:
        'এক্সপ্রেস ও বন্দে ভারত ট্রেনের প্রসিডিউরাল ৩ডি মডেল রয়েছে; পরে public/models/ থেকে GLB ফাইল লোড করা যাবে।',
      stopsLabel: 'স্টপ',
      demoRoutesLabel: 'ডেমো রুট',
      headerSubtitle: 'ভারতীয় রেলওয়ে তথ্য',
      heroHeadline: 'ট্রেন ট্র্যাক করুন',
      heroShortSub: 'লাইভ • রুট • সময়সূচি',
      searchShortPlaceholder: 'ট্রেন নম্বর বা নাম খুঁজুন',
      qaLiveStatus: 'লাইভ ট্রেন স্ট্যাটাস',
      qaBetweenStations: 'স্টেশন থেকে স্টেশন',
      qaScheduleRoute: 'সময়সূচি ও রুট',
      qaPnr: 'PNR স্ট্যাটাস',
      qaStationBoard: 'স্টেশন বোর্ড',
      qaUpdates: 'রেলওয়ে আপডেট',
      qaRailNetwork: 'ইন্ডিয়া রেল নেটওয়ার্ক',
      qaMyTrains: 'আমার ট্রেন',
      networkTitleTop: 'দেখুন ভারতের',
      networkTitleAccent: 'রেল নেটওয়ার্ক',
      networkDesc: 'ইন্টারেক্টিভ ম্যাপে রুট, প্রধান স্টেশন ও ট্রেন ট্র্যাক করুন।',
      openLiveMap: 'লাইভ ম্যাপ খুলুন',
      updatesTitle: 'আজকের রেলওয়ে আপডেট',
      viewAll: 'সব দেখুন',
      cancelledTrains: 'বাতিল ট্রেন',
      divertedTrains: 'রুট পরিবর্তন',
      rescheduledTrains: 'সময় পরিবর্তন',
      updatesUnavailableTitle: 'লাইভ রেলওয়ে আপডেট অনুপলব্ধ',
      updatesUnavailableBody:
        'এই ফ্রন্টএন্ড ডেমো পর্যায়ে কোনো লাইভ রেলওয়ে API সংযুক্ত নেই। ভুয়া সংখ্যা না দেখিয়ে বাতিল, রুট পরিবর্তন ও সময় পরিবর্তনের তথ্য অনুপলব্ধ রাখা হয়েছে।',
      featuredTitle: 'জনপ্রিয় ট্রেনসমূহ',
      tabExpress: 'এক্সপ্রেস',
      tabVandeBharat: 'বন্দে ভারত',
      menuTitle: 'মেনু',
    },
    tracking: {
      title: 'লাইভ ট্রেন ট্র্যাকিং',
      subtitle: 'সিমুলেটেড রুট প্লেব্যাক সহ ইন্টারঅ্যাক্টিভ ভারতের মানচিত্র ও ৩ডি ট্রেন ভিউ।',
      selectTrain: 'ট্রেন নির্বাচন করুন',
      trainInfoSheet: 'ট্রেনের তথ্য ও রুট',
      currentStation: 'বর্তমান স্টেশন',
      previousStation: 'পূর্ববর্তী স্টেশন',
      nextStation: 'পরবর্তী স্টেশন',
      delay: 'বিলম্বের তথ্য',
      onTime: 'সময়মতো',
      minsLate: 'মিনিট দেরি',
      scheduledArrival: 'নির্ধারিত আগমন',
      estimatedArrival: 'আনুমানিক আগমন',
      distanceTravelled: 'অতিক্রান্ত দূরত্ব',
      remainingDistance: 'বাকি দূরত্ব',
      journeyProgress: 'যাত্রার অগ্রগতি',
      lastUpdated: 'সর্বশেষ আপডেট',
      dataStatus: 'ডেটা স্ট্যাটাস',
      currentSpeed: 'সিমুলেটেড গতি',
      cameraMode: 'ক্যামেরা মোড',
      modelNotice: 'এটি প্রসিডিউরাল ৩ডি প্লেসহোল্ডার মডেল — পরে public/models/ ফোল্ডারে GLB মডেল যোগ করা যাবে।',
      mapFallbackTitle: 'বিল্ট-ইন ইন্ডিয়া রেলওয়ে ম্যাপ',
      mapFallbackBody:
        'কোনো এক্সটার্নাল MapLibre টাইল স্টাইল কনফিগার করা নেই (₹০ বাজেট)। লাইভ টাইলের জন্য VITE_MAPLIBRE_STYLE_URL সেট করুন।',
      routeLine: 'রুট লাইন',
      stationMarker: 'স্টেশন',
      trainMarker: 'সিমুলেটেড ট্রেন',
      legend: 'নির্দেশিকা',
      pauseResume: 'অ্যানিমেশন',
      followCamera: 'ক্যামেরা ফলো',
      loading3D: '৩ডি ট্রেন লোড হচ্ছে...',
      webglUnavailableTitle: 'এই ডিভাইসে ৩ডি ভিউ চালু করা যায়নি',
      webglUnavailableBody: 'WebGL চালু হয়নি। এই ট্রেনটি দেখতে উপরের ভারত ম্যাপ ট্যাবে যান।',
      vandeBharat3D: 'বন্দে ভারত ৩ডি',
      express3D: 'ইন্ডিয়ান এক্সপ্রেস ৩ডি',
      proceduralLabel: 'প্রসিডিউরাল মডেল',
    },
    search: {
      title: 'ট্রেন অনুসন্ধান',
      tabByTrain: 'নম্বর বা নাম',
      tabBetween: 'স্টেশন থেকে স্টেশন',
      placeholderTrain: 'ট্রেন নম্বর বা নাম লিখুন...',
      allCategories: 'সব ধরন',
      fromStation: 'যাত্রা শুরুর স্টেশন',
      toStation: 'গন্তব্য স্টেশন',
      journeyDate: 'যাত্রার তারিখ',
      noResults: 'কোনো ট্রেন পাওয়া যায়নি',
      noResultsHint: '22436, 12301, Rajdhani, বা Vande Bharat লিখে অনুসন্ধান করুন।',
      resultsCount: 'টি ট্রেন পাওয়া গেছে',
      selectDifferentStations: 'ট্রেন খুঁজতে দুটি ভিন্ন স্টেশন নির্বাচন করুন।',
    },
    details: {
      trainNumber: 'ট্রেন নম্বর',
      category: 'বিভাগ',
      trainType: 'ট্রেনের ধরন',
      source: 'প্রারম্ভিক স্টেশন',
      destination: 'গন্তব্য স্টেশন',
      totalStops: 'মোট স্টেশন',
      totalDistance: 'মোট দূরত্ব',
      duration: 'যাত্রার সময়কাল',
      avgSpeed: 'গড় গতি',
      runningDays: 'চলাচলের দিন (প্লেসহোল্ডার)',
      coachConfig: 'কোচ বিন্যাস (প্লেসহোল্ডার)',
      catering: 'খাবার সেবা',
      pantryYes: 'উপলব্ধ',
      pantryNo: 'সংযুক্ত নয়',
      zoneLabel: 'জোন',
      timetable: 'রুট সময়সূচি',
      fullRouteTitle: 'সম্পূর্ণ ট্রেন রুট টাইমলাইন',
      stop: 'বিরতি নং',
      station: 'স্টেশন',
      arrival: 'আগমন',
      departure: 'প্রস্থান',
      halt: 'বিরতি',
      distance: 'দূরত্ব',
      platform: 'প্ল্যাটফর্ম',
      day: 'দিন',
      currentDemoStop: 'বর্তমান সিমুলেটেড অংশ',
    },
    pnr: {
      title: 'PNR স্ট্যাটাস অনুসন্ধান',
      subtitle: 'নমুনা ১০ সংখ্যার PNR নম্বর দিয়ে ফ্রন্টএন্ড যাচাই করুন।',
      inputLabel: '১০ সংখ্যার PNR নম্বর',
      inputPlaceholder: '১০ সংখ্যার PNR লিখুন (যেমন 2415678901)',
      sampleHint: 'নমুনা PNR চেষ্টা করুন:',
      invalidError: 'অনুগ্রহ করে একটি সঠিক ১০ সংখ্যার PNR নম্বর লিখুন।',
      boardingStation: 'বোর্ডিং স্টেশন',
      destinationStation: 'গন্তব্য স্টেশন',
      journeyDate: 'যাত্রার তারিখ',
      travelClass: 'শ্রেণি',
      chartStatus: 'চার্ট স্ট্যাটাস',
      passenger: 'যাত্রী',
      bookingStatus: 'বুকিং স্ট্যাটাস',
      currentStatus: 'বর্তমান স্ট্যাটাস',
      coach: 'কোচ',
      berth: 'বার্থ / আসন',
      demoDisclaimer: 'ডেমো ডেটা — এটি শুধুমাত্র একটি সিমুলেটেড উদাহরণ। কোনো আসল তথ্য ব্যবহার করা হয়নি।',
    },
    station: {
      title: 'স্টেশন লাইভ বোর্ড',
      subtitle: 'প্রধান ভারতীয় জংশন স্টেশনগুলিতে আগত ও প্রস্থানকারী সিমুলেটেড ট্রেন দেখুন।',
      searchPlaceholder: 'স্টেশনের নাম বা কোড লিখুন (যেমন HWH, NDLS)...',
      arriving: 'আগমন',
      departing: 'প্রস্থান',
      through: 'পাসিং',
      expected: 'সম্ভাব্য',
      scheduled: 'নির্ধারিত',
      noTrains: 'এই স্টেশনের জন্য এখনো কোনো ডেমো ট্রেন নেই।',
      platforms: 'প্ল্যাটফর্ম',
      zone: 'জোন',
    },
    favourites: {
      title: 'আমার ট্রেন',
      subtitle: 'আপনার ব্রাউজারে সংরক্ষিত প্রিয় ট্রেন এবং সম্প্রতি দেখা যাত্রা পরিচালনা করুন।',
      emptyTitle: 'কোনো প্রিয় ট্রেন সংরক্ষিত নেই',
      emptyBody: 'দ্রুত অ্যাক্সেসের জন্য যেকোনো এক্সপ্রেস বা বন্দে ভারত ট্রেন সংরক্ষণ করুন।',
      exploreTrains: 'ট্রেন খুঁজুন',
      storedLocally: 'স্থানীয় ব্রাউজার স্টোরেজে সংরক্ষিত (ভবিষ্যতে Firestore সিঙ্কের জন্য প্রস্তুত)।',
    },
    settings: {
      title: 'সেটিংস',
      subtitle: 'ভাষা, থিম, ক্যামেরার ডিফল্ট এবং প্ল্যাটফর্ম আর্কিটেকচার পরিবর্তন করুন।',
      language: 'ভাষা নির্বাচন',
      theme: 'থিম',
      lightTheme: 'লাইট (কমলা ও সাদা)',
      darkTheme: 'ডার্ক চারকোল',
      defaultMapView: 'ডিফল্ট ট্র্যাকিং প্যানেল',
      defaultCameraMode: 'ডিফল্ট ৩ডি ক্যামেরা মোড',
      animations: 'ট্রেন রুট অ্যানিমেশন',
      animationsDesc: 'রুটের বরাবর ট্রেন ও ক্যামেরার মসৃণ চলাচল সক্রিয় করুন।',
      guestInfoTitle: 'গেস্ট মোড চালু আছে',
      guestInfoBody: 'আপনি কোনো অ্যাকাউন্ট ছাড়াই অ্যাপটি ব্যবহার করছেন।',
      appVersion: 'অ্যাপ সংস্করণ',
      dataMode: 'ডেটা প্রোভাইডার মোড',
      privacyTitle: 'গোপনীয়তা ও লোকাল স্টোরেজ',
      privacyBody: 'এই পর্যায়ে কোনো ব্যক্তিগত তথ্য বাইরের সার্ভারে পাঠানো হয় না।',
      architectureTitle: 'ব্যাকএন্ড ইন্টিগ্রেশন প্রস্তুতি',
      architectureBody: 'Firebase এবং Railway API অ্যাডাপ্টার ইন্টারফেস src/services/ ফোল্ডারে প্রস্তুত রয়েছে।',
      offlineNotice: 'আপনি বর্তমানে অফলাইনে আছেন। ক্যাশ করা ডেমো তথ্য ব্যবহার করা হচ্ছে।',
      tableRoute: 'API রুট',
      tableStatus: 'স্ট্যাটাস',
      tableNote: 'মন্তব্য',
      placeholderStatus: 'প্লেসহোল্ডার',
      iosInstallTitle: 'IND Train Tracking ইনস্টল করুন',
      iosInstallStep1: '১. Safari-তে Share বাটনে ট্যাপ করুন।',
      iosInstallStep2: '২. নিচে স্ক্রল করে Add to Home Screen নির্বাচন করুন।',
    },
    notifications: {
      title: 'বিজ্ঞপ্তি',
      markAllRead: 'সব পঠিত করুন',
      empty: 'এই মুহূর্তে কোনো ডেমো বিজ্ঞপ্তি নেই।',
      demo1Title: 'ডেমো সিমুলেশন চালু',
      demo1Body: 'ট্রেন 22436 বন্দে ভারত এক্সপ্রেস CNB এবং PRYJ-এর মাঝে সিমুলেটেড মোডে দেখানো হচ্ছে।',
      demo2Title: 'নমুনা বিলম্ব সতর্কতা',
      demo2Body: 'ট্রেন 12301 হাওড়া–নয়াদিল্লি রাজধানী এক্সপ্রেসে সিমুলেটেড ১৮ মিনিট বিলম্ব দেখাচ্ছে।',
      demo3Title: '৩ডি মডেল প্রস্তুত',
      demo3Body: 'প্রসিডিউরাল এক্সপ্রেস ও বন্দে ভারত মডেল সক্রিয় আছে। পরে public/models/ ফোল্ডারে GLB ফাইল যোগ করা যাবে।',
      justNow: 'এইমাত্র',
      minsAgo: '১২ মি. আগে',
      today: 'আজ',
    },
    welcome: {
      splashTagline: 'লাইভ ট্রেন স্ট্যাটাস • সময়সূচি • PNR • আরও',
      headerTagline: 'ভারতীয় রেলওয়ে ট্রেন স্ট্যাটাস – লাইভ, দ্রুত ও নির্ভুল',
      heading: 'স্বাগতম',
      subtitle: 'আপনার ট্রেন ট্র্যাক করুন এবং তাৎক্ষণিক তথ্য পান',
      featureLiveLocation: 'লাইভ লোকেশন',
      featureTrainChat: 'ট্রেন চ্যাট',
      featureSchedule: 'সময়সূচি ও স্টেশন',
      continueGoogle: 'Google দিয়ে চালিয়ে যান',
      googleSecureNote: 'আপনার Google অ্যাকাউন্ট সুরক্ষিত ও ব্যক্তিগত',
      googleNotConnected:
        'এই ফ্রন্টএন্ড পর্যায়ে Google সাইন-ইন এখনো সংযুক্ত নয়। অ্যাপটি ব্যবহার করতে "গেস্ট হিসেবে চালিয়ে যান" বাটনে ট্যাপ করুন।',
      continueGuest: 'গেস্ট হিসেবে চালিয়ে যান',
      legalPrefix: 'এগিয়ে যাওয়ার মাধ্যমে আপনি আমাদের',
      privacyPolicy: 'গোপনীয়তা নীতি',
      legalAnd: 'এবং',
      termsOfUse: 'ব্যবহারের শর্তাবলি',
      privacyModalBody:
        'IND Train Tracking বর্তমানে শুধু ফ্রন্টএন্ড গেস্ট মোডে চলছে। কোনো ব্যক্তিগত তথ্য বা Google লগইন বাইরের সার্ভারে পাঠানো হয় না। আপনার পছন্দ ও প্রিয় ট্রেনগুলো শুধু এই ডিভাইসেই সংরক্ষিত থাকে।',
      termsModalBody:
        'এই পর্যায়ে দেখানো সমস্ত ট্রেনের অবস্থান, বিলম্ব, স্টেশন বোর্ড ও PNR ফলাফল সিমুলেটেড ডেমো উদাহরণ। প্রকৃত ভ্রমণের জন্য ডেমো সময়সূচির ওপর নির্ভর করবেন না।',
      restartOnboarding: 'স্বাগতম স্ক্রিনে ফিরে যান',
    },
    loading: 'IND Train Tracking লোড হচ্ছে...',
  },

  hi: {
    appName: 'IND Train Tracking',
    tagline: 'भारतीय रेलवे 3D ट्रैकिंग प्लेटफ़ॉर्म',
    demoNotice: 'रेलवे डेटा कनेक्टेड API से सीधे प्राप्त होता है। अनुपलब्ध सेवाएं स्पष्ट रूप से दिखाई जाती हैं।',
    demoBadge: 'लाइव API',
    simulatedBadge: 'सिमुलेटेड',
    estimatedBadge: 'अनुमानित',
    liveReportedBadge: 'लाइव रिपोर्टेड',
    unavailableBadge: 'अनुपलब्ध',
    guestMode: 'गेस्ट मोड',
    nav: {
      home: 'होम',
      liveTracking: 'लाइव ट्रैकिंग',
      trackShort: 'ट्रैक',
      search: 'ट्रेन खोजें',
      searchShort: 'खोजें',
      stationBoard: 'स्टेशन बोर्ड',
      pnr: 'PNR स्थिति',
      pnrShort: 'PNR',
      myTrains: 'मेरी ट्रेनें',
      settings: 'सेटिंग्स',
      profile: 'प्रोफ़ाइल',
    },
    actions: {
      search: 'खोजें',
      viewDetails: 'विवरण देखें',
      viewRoute: 'पूरा रूट',
      open3DTracking: '3D ट्रैकिंग खोलें',
      addFavourite: 'सेव करें',
      removeFavourite: 'सेव किया गया',
      swapStations: 'स्टेशन बदलें',
      play: 'चलाएँ',
      pause: 'रोकें',
      reset: 'व्यू रीसेट',
      clearAll: 'साफ़ करें',
      installApp: 'ऐप इंस्टॉल',
      close: 'बंद करें',
      back: 'वापस',
      checkPnr: 'PNR जाँचें',
      followTrain: 'ट्रेन फ़ॉलो',
      isometricView: '3D व्यू',
      topView: 'टॉप व्यू',
      mapView: 'भारत मैप',
      view3D: '3D ट्रेन',
      hideControls: 'कंट्रोल छिपाएँ',
      showControls: 'कंट्रोल दिखाएँ',
      refresh: 'रिफ्रेश',
      pullToRefresh: 'रिफ्रेश के लिए खींचें',
      releaseToRefresh: 'छोड़ दें',
      refreshing: 'अपडेट हो रहा है...',
      filters: 'फ़िल्टर',
      all: 'सभी',
      liveTrack: 'लाइव ट्रैक',
      zoomIn: 'ज़ूम इन',
      zoomOut: 'ज़ूम आउट',
      resetMap: 'मैप रीसेट करें',
      installIos: 'iOS पर इंस्टॉल',
    },
    stepper: {
      completed: 'पूर्ण',
      current: 'वर्तमान',
      upcoming: 'आगामी',
      source: 'प्रारंभ',
      destination: 'गंतव्य',
    },
    home: {
      heroTitle: '3D और स्पष्ट जानकारी के साथ भारतीय रेलवे ट्रैक करें।',
      heroSubtitle:
        'एक्सप्रेस और वंदे भारत ट्रेनों के रूट देखें, डेमो स्टेशन बोर्ड जाँचें, सैंपल PNR स्थिति देखें और 3D आइसोमेट्रिक व टॉप व्यू के बीच स्विच करें।',
      searchPlaceholder: 'ट्रेन नंबर (जैसे 22436) या नाम खोजें...',
      recentSearches: 'हाल की खोजें',
      quickActionsTitle: 'त्वरित सेवाएँ',
      quickLiveStatus: 'लाइव ट्रेन स्थिति',
      quick3DMap: '3D लाइव मैप',
      quickPnr: 'PNR स्थिति',
      quickStationBoard: 'स्टेशन लाइव बोर्ड',
      quickBetween: 'स्टेशनों के बीच ट्रेनें',
      quickSchedule: 'ट्रेन समय-सारणी',
      featuredExpress: 'प्रमुख एक्सप्रेस ट्रेनें',
      featuredVandeBharat: 'प्रमुख वंदे भारत ट्रेनें',
      recentlyViewed: 'हाल ही में देखी गई ट्रेनें',
      favouriteTrains: 'पसंदीदा ट्रेनें',
      indiaMapPreview: 'भारत रेलवे नेटवर्क',
      infoTitle: 'प्लेटफ़ॉर्म जानकारी',
      infoSimulatedTitle: 'सिमुलेटेड डेमो डेटा',
      infoSimulatedBody:
        'इस फ्रंटएंड चरण में कोई लाइव रेलवे API जुड़ा नहीं है। हर ट्रेन स्थिति और PNR रिकॉर्ड डेमो के रूप में चिह्नित है।',
      infoGuestTitle: 'तुरंत गेस्ट मोड',
      infoGuestBody:
        'बिना साइन-इन किए ट्रेन खोजें, पसंदीदा ट्रेनें स्थानीय रूप से सेव करें और 3D व्यू देखें।',
      info3DTitle: 'मॉड्यूलर 3D मॉडल',
      info3DBody:
        'भारतीय एक्सप्रेस और वंदे भारत ट्रेनों के प्रोसीजरल 3D मॉडल शामिल हैं; भविष्य में public/models/ से GLB लोड किए जा सकते हैं।',
      stopsLabel: 'स्टॉप',
      demoRoutesLabel: 'डेमो रूट',
      headerSubtitle: 'भारतीय रेलवे जानकारी',
      heroHeadline: 'अपनी ट्रेन ट्रैक करें',
      heroShortSub: 'लाइव • रूट • समय-सारणी',
      searchShortPlaceholder: 'ट्रेन नंबर या नाम खोजें',
      qaLiveStatus: 'लाइव ट्रेन स्थिति',
      qaBetweenStations: 'स्टेशनों के बीच ट्रेनें',
      qaScheduleRoute: 'समय-सारणी व रूट',
      qaPnr: 'PNR स्थिति',
      qaStationBoard: 'स्टेशन लाइव बोर्ड',
      qaUpdates: 'रेलवे अपडेट',
      qaRailNetwork: 'इंडिया रेल नेटवर्क',
      qaMyTrains: 'मेरी ट्रेनें',
      networkTitleTop: 'देखें भारत का',
      networkTitleAccent: 'रेल नेटवर्क',
      networkDesc: 'इंटरैक्टिव मैप पर रूट, प्रमुख स्टेशन और ट्रेनें देखें।',
      openLiveMap: 'लाइव मैप खोलें',
      updatesTitle: 'आज के रेलवे अपडेट',
      viewAll: 'सभी देखें',
      cancelledTrains: 'रद्द ट्रेनें',
      divertedTrains: 'डायवर्ट ट्रेनें',
      rescheduledTrains: 'पुनर्निर्धारित',
      updatesUnavailableTitle: 'लाइव रेलवे अपडेट अनुपलब्ध',
      updatesUnavailableBody:
        'इस फ्रंटएंड डेमो चरण में कोई लाइव रेलवे API जुड़ा नहीं है। गलत आँकड़े दिखाने के बजाय रद्द, डायवर्ट और पुनर्निर्धारित ट्रेनों की संख्या अनुपलब्ध रखी गई है।',
      featuredTitle: 'प्रमुख ट्रेनें',
      tabExpress: 'एक्सप्रेस',
      tabVandeBharat: 'वंदे भारत',
      menuTitle: 'मेनू',
    },
    tracking: {
      title: 'लाइव ट्रेन ट्रैकिंग',
      subtitle: 'सिमुलेटेड रूट प्लेबैक के साथ इंटरैक्टिव भारत मानचित्र और 3D ट्रेन दृश्य।',
      selectTrain: 'ट्रेन चुनें',
      trainInfoSheet: 'ट्रेन स्थिति व रूट',
      currentStation: 'वर्तमान स्टेशन',
      previousStation: 'पिछला स्टेशन',
      nextStation: 'अगला स्टेशन',
      delay: 'देरी की स्थिति',
      onTime: 'समय पर',
      minsLate: 'मिनट देरी',
      scheduledArrival: 'निर्धारित आगमन',
      estimatedArrival: 'अनुमानित आगमन',
      distanceTravelled: 'तय की गई दूरी',
      remainingDistance: 'शेष दूरी',
      journeyProgress: 'यात्रा प्रगति',
      lastUpdated: 'अंतिम अपडेट',
      dataStatus: 'डेटा स्थिति',
      currentSpeed: 'सिमुलेटेड गति',
      cameraMode: 'कैमरा मोड',
      modelNotice: 'प्रोसीजरल 3D प्लेसहोल्डर मॉडल — बदलने के लिए public/models/ में लाइसेंसशुदा GLB मॉडल रखें।',
      mapFallbackTitle: 'बिल्ट-इन इंडिया रेलवे मैप',
      mapFallbackBody:
        'कोई बाहरी MapLibre टाइल स्टाइल कॉन्फ़िगर नहीं है (₹0 बजट)। लाइव वेक्टर टाइल्स के लिए VITE_MAPLIBRE_STYLE_URL सेट करें।',
      routeLine: 'रूट कॉरिडोर',
      stationMarker: 'स्टेशन',
      trainMarker: 'सिमुलेटेड ट्रेन',
      legend: 'संकेत',
      pauseResume: 'एनीमेशन',
      followCamera: 'कैमरा फ़ॉलो',
      loading3D: '3D ट्रेन लोड हो रही है...',
      webglUnavailableTitle: 'इस डिवाइस पर 3D व्यू उपलब्ध नहीं है',
      webglUnavailableBody: 'WebGL प्रारंभ नहीं हो सका। इस ट्रेन को ट्रैक करने के लिए ऊपर भारत मैप टैब चुनें।',
      vandeBharat3D: 'वंदे भारत 3D',
      express3D: 'इंडियन एक्सप्रेस 3D',
      proceduralLabel: 'प्रोसीजरल मॉडल',
    },
    search: {
      title: 'ट्रेन खोजें',
      tabByTrain: 'नंबर या नाम से',
      tabBetween: 'स्टेशनों के बीच',
      placeholderTrain: 'ट्रेन नंबर या नाम दर्ज करें...',
      allCategories: 'सभी श्रेणियाँ',
      fromStation: 'प्रारंभिक स्टेशन',
      toStation: 'गंतव्य स्टेशन',
      journeyDate: 'यात्रा तिथि',
      noResults: 'कोई ट्रेन नहीं मिली',
      noResultsHint: '22436, 12301, Rajdhani या Vande Bharat खोजने का प्रयास करें।',
      resultsCount: 'ट्रेनें मिलीं',
      selectDifferentStations: 'उपलब्ध रूट खोजने के लिए दो अलग स्टेशन चुनें।',
    },
    details: {
      trainNumber: 'ट्रेन नंबर',
      category: 'श्रेणी',
      trainType: 'ट्रेन का प्रकार',
      source: 'प्रारंभिक स्टेशन',
      destination: 'गंतव्य स्टेशन',
      totalStops: 'कुल स्टेशन',
      totalDistance: 'कुल दूरी',
      duration: 'यात्रा अवधि',
      avgSpeed: 'औसत गति',
      runningDays: 'चलने के दिन (प्लेसहोल्डर)',
      coachConfig: 'कोच संरचना (प्लेसहोल्डर)',
      catering: 'खानपान',
      pantryYes: 'उपलब्ध',
      pantryNo: 'संलग्न नहीं',
      zoneLabel: 'ज़ोन',
      timetable: 'रूट समय-सारणी',
      fullRouteTitle: 'पूरा ट्रेन रूट टाइमलाइन',
      stop: 'स्टॉप',
      station: 'स्टेशन',
      arrival: 'आगमन',
      departure: 'प्रस्थान',
      halt: 'ठहराव',
      distance: 'दूरी',
      platform: 'प्लेटफ़ॉर्म',
      day: 'दिन',
      currentDemoStop: 'वर्तमान सिमुलेटेड भाग',
    },
    pnr: {
      title: 'PNR स्थिति पूछताछ',
      subtitle: 'सैंपल 10-अंकीय PNR नंबर के साथ फ्रंटएंड वर्कफ़्लो जाँचें।',
      inputLabel: '10-अंकीय PNR नंबर',
      inputPlaceholder: '10-अंकीय PNR दर्ज करें (जैसे 2415678901)',
      sampleHint: 'सैंपल PNR आज़माएँ:',
      invalidError: 'कृपया एक मान्य 10-अंकीय PNR नंबर दर्ज करें।',
      boardingStation: 'बोर्डिंग स्टेशन',
      destinationStation: 'गंतव्य स्टेशन',
      journeyDate: 'यात्रा तिथि',
      travelClass: 'श्रेणी',
      chartStatus: 'चार्ट स्थिति',
      passenger: 'यात्री',
      bookingStatus: 'बुकिंग स्थिति',
      currentStatus: 'वर्तमान स्थिति',
      coach: 'कोच',
      berth: 'बर्थ / सीट',
      demoDisclaimer: 'डेमो डेटा — केवल सिमुलेटेड उदाहरण। किसी वास्तविक आरक्षण प्रणाली से संपर्क नहीं किया गया है।',
    },
    station: {
      title: 'स्टेशन लाइव बोर्ड',
      subtitle: 'प्रमुख भारतीय जंक्शनों पर आने, जाने और गुजरने वाली सिमुलेटेड ट्रेनें देखें।',
      searchPlaceholder: 'स्टेशन नाम या कोड खोजें (जैसे NDLS, HWH, MMCT)...',
      arriving: 'आगमन',
      departing: 'प्रस्थान',
      through: 'पासिंग',
      expected: 'अनुमानित',
      scheduled: 'निर्धारित',
      noTrains: 'इस स्टेशन के लिए अभी कोई डेमो ट्रेन सूचीबद्ध नहीं है।',
      platforms: 'प्लेटफ़ॉर्म',
      zone: 'ज़ोन',
    },
    favourites: {
      title: 'मेरी ट्रेनें',
      subtitle: 'इस ब्राउज़र में सहेजी गई पसंदीदा ट्रेनें और हाल की यात्राएँ प्रबंधित करें।',
      emptyTitle: 'अभी कोई ट्रेन सेव नहीं है',
      emptyBody: 'त्वरित पहुँच के लिए किसी भी एक्सप्रेस या वंदे भारत ट्रेन को सेव करें।',
      exploreTrains: 'ट्रेन खोजें',
      storedLocally: 'ब्राउज़र के स्थानीय स्टोरेज में सहेजा गया (भविष्य में Firestore सिंक के लिए तैयार)।',
    },
    settings: {
      title: 'सेटिंग्स',
      subtitle: 'भाषा, थीम, कैमरा डिफ़ॉल्ट और प्लेटफ़ॉर्म आर्किटेक्चर स्थिति बदलें।',
      language: 'प्रदर्शन भाषा',
      theme: 'थीम',
      lightTheme: 'लाइट (ऑरेंज और सफेद)',
      darkTheme: 'डार्क चारकोल',
      defaultMapView: 'डिफ़ॉल्ट ट्रैकिंग पैनल',
      defaultCameraMode: 'डिफ़ॉल्ट 3D कैमरा मोड',
      animations: 'ट्रेन रूट एनीमेशन',
      animationsDesc: 'रूट कॉरिडोर पर ट्रेन की सुगम गति और कैमरा मूवमेंट सक्षम करें।',
      guestInfoTitle: 'गेस्ट मोड सक्रिय है',
      guestInfoBody: 'आप बिना अकाउंट के ऐप उपयोग कर रहे हैं। सभी प्राथमिकताएँ आपके डिवाइस पर रहती हैं।',
      appVersion: 'ऐप संस्करण',
      dataMode: 'डेटा प्रदाता मोड',
      privacyTitle: 'गोपनीयता और स्थानीय स्टोरेज',
      privacyBody: 'इस चरण में कोई भी व्यक्तिगत डेटा बाहरी सर्वर पर नहीं भेजा जाता।',
      architectureTitle: 'बैकएंड एकीकरण तैयारी',
      architectureBody: 'Firebase इंटरफ़ेस और Railway API एडाप्टर src/services/ में तैयार रखे गए हैं।',
      offlineNotice: 'आप वर्तमान में ऑफ़लाइन हैं। कैश किया गया इंटरफ़ेस और डेमो समय-सारणी उपलब्ध है।',
      tableRoute: 'API रूट',
      tableStatus: 'स्थिति',
      tableNote: 'नोट',
      placeholderStatus: 'प्लेसहोल्डर',
      iosInstallTitle: 'IND Train Tracking इंस्टॉल करें',
      iosInstallStep1: '1. Safari में Share बटन पर टैप करें।',
      iosInstallStep2: '2. नीचे स्क्रॉल करके Add to Home Screen चुनें।',
    },
    notifications: {
      title: 'सूचनाएँ',
      markAllRead: 'सभी पठित करें',
      empty: 'अभी कोई डेमो सूचना नहीं है।',
      demo1Title: 'डेमो सिमुलेशन सक्रिय',
      demo1Body: 'ट्रेन 22436 वंदे भारत एक्सप्रेस CNB और PRYJ के बीच सिमुलेटेड मोड में दिखाई जा रही है।',
      demo2Title: 'सैंपल देरी अलर्ट',
      demo2Body: 'ट्रेन 12301 हावड़ा–नई दिल्ली राजधानी एक्सप्रेस में सिमुलेटेड 18 मिनट देरी दिख रही है।',
      demo3Title: '3D मॉडल तैयार',
      demo3Body: 'प्रोसीजरल एक्सप्रेस और वंदे भारत मॉडल सक्रिय हैं। बाद में public/models/ में GLB फ़ाइल जोड़ें।',
      justNow: 'अभी',
      minsAgo: '12 मि. पहले',
      today: 'आज',
    },
    welcome: {
      splashTagline: 'लाइव ट्रेन स्थिति • समय-सारणी • PNR • अधिक',
      headerTagline: 'भारतीय रेलवे ट्रेन स्थिति – लाइव, तेज़ और सटीक',
      heading: 'स्वागत है',
      subtitle: 'अपनी ट्रेन ट्रैक करें और रीयल-टाइम जानकारी पाएँ',
      featureLiveLocation: 'लाइव लोकेशन',
      featureTrainChat: 'ट्रेन चैट',
      featureSchedule: 'समय-सारणी व स्टेशन',
      continueGoogle: 'Google के साथ जारी रखें',
      googleSecureNote: 'आपका Google खाता सुरक्षित और निजी है',
      googleNotConnected:
        'इस फ्रंटएंड चरण में Google साइन-इन अभी जुड़ा नहीं है। कृपया ऐप खोलने के लिए "गेस्ट के रूप में जारी रखें" चुनें।',
      continueGuest: 'गेस्ट के रूप में जारी रखें',
      legalPrefix: 'जारी रखकर आप हमारी',
      privacyPolicy: 'गोपनीयता नीति',
      legalAnd: 'और',
      termsOfUse: 'उपयोग की शर्तों',
      privacyModalBody:
        'IND Train Tracking वर्तमान में केवल फ्रंटएंड गेस्ट मोड में चलता है। कोई भी व्यक्तिगत जानकारी या Google विवरण बाहरी सर्वर पर नहीं भेजा जाता। आपकी प्राथमिकताएँ और सहेजी गई ट्रेनें इसी डिवाइस पर रहती हैं।',
      termsModalBody:
        'इस चरण में दिखाई गई सभी ट्रेन स्थिति, देरी, स्टेशन बोर्ड और PNR परिणाम सिमुलेटेड डेमो उदाहरण हैं। वास्तविक यात्रा योजना के लिए डेमो डेटा पर निर्भर न रहें।',
      restartOnboarding: 'स्वागत स्क्रीन पर वापस जाएँ',
    },
    loading: 'IND Train Tracking लोड हो रहा है...',
  },
};
