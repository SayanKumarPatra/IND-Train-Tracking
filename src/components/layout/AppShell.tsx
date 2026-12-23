import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Bookmark,
  ChevronDown,
  Globe,
  Home,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Search,
  Settings,
  Star,
  Sun,
  Ticket,
  TrainFront,
  User,
  X,
} from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import type { Language } from '@/src/types/railway';
import { BrandLogo } from '@/src/components/common/BrandLogo';
import { OfflineIndicator } from '@/src/components/common/PWAControls';

interface AppShellProps {
  pathname: string;
  navigate: (to: string) => void;
  children: React.ReactNode;
}

const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  bn: 'বাংলা',
  hi: 'हिन्दी',
};

const LANGUAGE_SHORT: Record<Language, string> = {
  en: 'EN',
  bn: 'বাং',
  hi: 'हि',
};

const NAV_SPRING = {
  type: 'spring' as const,
  stiffness: 430,
  damping: 32,
  mass: 0.78,
};

export const AppShell: React.FC<AppShellProps> = ({ pathname, navigate, children }) => {
  const {
    t,
    preferences,
    setLanguage,
    toggleTheme,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    resetOnboarding,
  } = useApp();

  const [showNotif, setShowNotif] = useState(false);
  const [showLang, setShowLang] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotif(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setShowLang(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDrawer(false);
        setShowLang(false);
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const desktopNav = [
    { path: '/', label: t.nav.home, active: pathname === '/' },
    { path: '/live-tracking', label: t.nav.liveTracking, active: pathname.startsWith('/live-tracking') },
    { path: '/search', label: t.nav.search, active: pathname.startsWith('/search') || pathname.startsWith('/train/') },
    { path: '/station', label: t.nav.stationBoard, active: pathname.startsWith('/station') },
    { path: '/pnr', label: t.nav.pnr, active: pathname.startsWith('/pnr') },
    { path: '/favourites', label: t.nav.myTrains, active: pathname.startsWith('/favourites') },
    { path: '/settings', label: t.nav.settings, active: pathname.startsWith('/settings') },
  ];

  // Exactly 5 mobile bottom navigation items matching the reference: Home, Track, Search, PNR, My Trains
  const mobileNav = [
    { path: '/', label: t.nav.home, icon: Home, active: pathname === '/' },
    { path: '/live-tracking', label: t.nav.trackShort, icon: MapPin, active: pathname.startsWith('/live-tracking') },
    { path: '/search', label: t.nav.searchShort, icon: Search, active: pathname.startsWith('/search') || pathname.startsWith('/train/') },
    { path: '/pnr', label: t.nav.pnrShort, icon: Ticket, active: pathname.startsWith('/pnr') },
    { path: '/favourites', label: t.nav.myTrains, icon: Star, active: pathname.startsWith('/favourites') },
  ];

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#292929] transition-colors dark:bg-[#141414] dark:text-[#F2F2F2]">
      {/* Sticky Clean White Header */}
      <header className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white pt-safe dark:border-[#2E2E2E] dark:bg-[#141414]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          {/* Left: Hamburger (mobile/tablet) + Official Brand Logo */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setShowDrawer(true)}
              aria-label={t.home.menuTitle}
              className="btn-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#292929] hover:bg-[#FFF0E3] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] lg:hidden dark:text-[#F2F2F2] dark:hover:bg-[#2B1D12]"
            >
              <Menu className="h-[22px] w-[22px]" strokeWidth={2} />
            </button>
            <BrandLogo onClick={() => navigate('/')} showSubtitle />
          </div>

          {/* Center: Desktop Liquid Navigation */}
          <nav
            className="hidden items-center gap-0.5 lg:flex"
            aria-label="Primary navigation"
          >
            {desktopNav.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`relative whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                  item.active
                    ? 'font-semibold text-[#F07818]'
                    : 'text-[#555555] hover:text-[#292929] dark:text-[#B5B5B5] dark:hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.active && (
                  <motion.span
                    layoutId="desktop-nav-liquid-indicator"
                    transition={NAV_SPRING}
                    className="pointer-events-none absolute right-2 -bottom-[11px] left-2 h-[3px] rounded-full bg-[#F07818]"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Right: Language Pill, Notification Bell, Guest Profile, Theme Toggle (desktop) */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Language Selector Pill (EN / বাং / हि) */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowLang((s) => !s);
                  setShowNotif(false);
                }}
                aria-label={t.settings.language}
                className="btn-press inline-flex h-9 items-center gap-1 rounded-full border border-[#EAEAEA] bg-white px-2.5 text-xs font-semibold text-[#292929] hover:border-[#F07818] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] sm:h-10 sm:px-3 dark:border-[#2E2E2E] dark:bg-[#1D1D1D] dark:text-[#F2F2F2]"
              >
                <Globe className="hidden h-3.5 w-3.5 shrink-0 sm:block" strokeWidth={2} />
                <span>{LANGUAGE_SHORT[preferences.language]}</span>
                <ChevronDown className="h-3 w-3 shrink-0 opacity-75" strokeWidth={2.2} />
              </button>

              {showLang && (
                <div className="app-elevated absolute right-0 z-50 mt-2 w-40 rounded-xl border border-[#EAEAEA] bg-white p-1.5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
                  {(['en', 'bn', 'hi'] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setLanguage(lang);
                        setShowLang(false);
                      }}
                      className={`btn-press flex min-h-[42px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium ${
                        preferences.language === lang
                          ? 'bg-[#FFF0E3] font-semibold text-[#F07818] dark:bg-[#2B1D12]'
                          : 'text-[#292929] hover:bg-[#F7F7F7] dark:text-[#F2F2F2] dark:hover:bg-[#242424]'
                      }`}
                    >
                      <span>{LANGUAGE_LABELS[lang]}</span>
                      <span className="text-[11px] uppercase opacity-70">{lang}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle (desktop; also inside mobile drawer) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.settings.theme}
              className="btn-press hidden h-10 w-10 items-center justify-center rounded-full border border-[#EAEAEA] text-[#292929] hover:border-[#F07818] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] sm:inline-flex dark:border-[#2E2E2E] dark:text-[#F2F2F2]"
            >
              {preferences.theme === 'dark' ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={2} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={2} />
              )}
            </button>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotif((s) => !s);
                  setShowLang(false);
                }}
                aria-label={t.notifications.title}
                className="btn-press relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#292929] hover:bg-[#FFF0E3] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] sm:h-10 sm:w-10 dark:text-[#F2F2F2] dark:hover:bg-[#2B1D12]"
              >
                <Bell className="h-5 w-5" strokeWidth={2} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F07818] dark:border-[#141414]" />
                )}
              </button>

              {showNotif && (
                <div className="app-elevated absolute right-0 z-50 mt-2 w-[min(320px,calc(100vw-24px))] rounded-xl border border-[#EAEAEA] bg-white p-3 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
                  <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2 dark:border-[#2E2E2E]">
                    <span className="text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
                      {t.notifications.title}
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#F07818] hover:underline"
                    >
                      {t.notifications.markAllRead}
                    </button>
                  </div>
                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {notifications.map((item) => {
                      const localizedTitle =
                        item.id === 'demo-1'
                          ? t.notifications.demo1Title
                          : item.id === 'demo-2'
                            ? t.notifications.demo2Title
                            : item.id === 'demo-3'
                              ? t.notifications.demo3Title
                              : item.titleKey;
                      const localizedMsg =
                        item.id === 'demo-1'
                          ? t.notifications.demo1Body
                          : item.id === 'demo-2'
                            ? t.notifications.demo2Body
                            : item.id === 'demo-3'
                              ? t.notifications.demo3Body
                              : item.message;
                      const localizedTime =
                        item.id === 'demo-1'
                          ? t.notifications.justNow
                          : item.id === 'demo-2'
                            ? t.notifications.minsAgo
                            : item.id === 'demo-3'
                              ? t.notifications.today
                              : item.timestamp;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setShowNotif(false);
                            if (item.trainNumber) {
                              navigate(`/live-tracking?train=${item.trainNumber}`);
                            }
                          }}
                          className={`block w-full rounded-xl p-2.5 text-left transition-colors ${
                            item.read
                              ? 'bg-transparent hover:bg-[#F7F7F7] dark:hover:bg-[#242424]'
                              : 'bg-[#FFF0E3]/70 hover:bg-[#FFF0E3] dark:bg-[#2B1D12]/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#292929] dark:text-[#F2F2F2]">
                              {localizedTitle}
                            </span>
                            <span className="shrink-0 text-[11px] text-[#777777]">{localizedTime}</span>
                          </div>
                          <p className="mt-1 text-xs leading-snug text-[#777777] dark:text-[#A3A3A3]">
                            {localizedMsg}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Guest Profile Icon */}
            <button
              type="button"
              onClick={() => navigate('/settings')}
              aria-label={t.guestMode}
              title={t.guestMode}
              className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F6D5B8] bg-[#FFF0E3] text-[#F07818] hover:border-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] sm:h-10 sm:w-10 dark:border-[#4A311C] dark:bg-[#2B1D12]"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Slide-over Navigation Drawer */}
      <AnimatePresence>
        {showDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDrawer(false)}
              className="fixed inset-0 z-50 bg-black/40 lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              role="dialog"
              aria-modal="true"
              aria-label={t.home.menuTitle}
              className="fixed top-0 bottom-0 left-0 z-50 flex w-[min(290px,84vw)] flex-col border-r border-[#EAEAEA] bg-white pt-safe pb-safe shadow-xl lg:hidden dark:border-[#2E2E2E] dark:bg-[#191919]"
            >
              <div className="flex items-center justify-between border-b border-[#EAEAEA] px-4 py-4 dark:border-[#2E2E2E]">
                <BrandLogo
                  onClick={() => {
                    setShowDrawer(false);
                    navigate('/');
                  }}
                  showSubtitle
                />
                <button
                  type="button"
                  onClick={() => setShowDrawer(false)}
                  aria-label={t.actions.close}
                  className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:hover:bg-[#242424]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto p-3">
                {desktopNav.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setShowDrawer(false);
                      navigate(item.path);
                    }}
                    className={`btn-press flex min-h-[48px] w-full items-center rounded-xl px-4 text-left text-sm font-semibold transition-colors ${
                      item.active
                        ? 'bg-[#FFF0E3] text-[#F07818] dark:bg-[#2B1D12]'
                        : 'text-[#292929] hover:bg-[#F7F7F7] dark:text-[#E5E5E5] dark:hover:bg-[#242424]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 border-t border-[#EAEAEA] p-4 dark:border-[#2E2E2E]">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="btn-press flex min-h-[46px] w-full items-center justify-between rounded-xl border border-[#EAEAEA] px-4 text-sm font-medium text-[#292929] dark:border-[#2E2E2E] dark:text-[#F2F2F2]"
                >
                  <span>{t.settings.theme}</span>
                  {preferences.theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-[#F07818]" />
                  ) : (
                    <Moon className="h-4 w-4 text-[#F07818]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDrawer(false);
                    resetOnboarding();
                  }}
                  className="btn-press flex min-h-[46px] w-full items-center gap-2 rounded-xl border border-[#F07818] px-4 text-sm font-semibold text-[#F07818] hover:bg-[#FFF0E3] dark:hover:bg-[#2B1D12]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t.welcome.restartOnboarding}</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <OfflineIndicator />

      {/* Quiet Demo Mode Context Strip */}
      <div className="border-b border-[#EAEAEA] bg-[#FFF0E3]/60 px-4 py-1 text-center text-[11.5px] text-[#555555] dark:border-[#2E2E2E] dark:bg-[#221912] dark:text-[#D1C1B3]">
        <span className="font-semibold text-[#F07818]">{t.demoBadge}</span>
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span>{t.demoNotice}</span>
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-3.5 pt-3.5 pb-24 sm:px-6 sm:pt-5 lg:pb-12">
        {children}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden border-t border-[#EAEAEA] bg-[#F7F7F7] lg:block dark:border-[#2E2E2E] dark:bg-[#191919]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-[#777777] dark:text-[#A3A3A3]">
          <div className="flex items-center gap-3">
            <TrainFront className="h-4 w-4 text-[#F07818]" />
            <span className="font-semibold text-[#292929] dark:text-[#F2F2F2]">
              IND Train Tracking
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.tagline}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigate('/live-tracking')} className="hover:text-[#F07818]">
              {t.nav.liveTracking}
            </button>
            <button type="button" onClick={() => navigate('/station')} className="hover:text-[#F07818]">
              {t.nav.stationBoard}
            </button>
            <button type="button" onClick={() => navigate('/favourites')} className="inline-flex items-center gap-1 hover:text-[#F07818]">
              <Bookmark className="h-3 w-3" />
              {t.nav.myTrains}
            </button>
            <button type="button" onClick={() => navigate('/settings')} className="inline-flex items-center gap-1 hover:text-[#F07818]">
              <Settings className="h-3 w-3" />
              {t.nav.settings}
            </button>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#F07818]">{t.demoBadge}</span>
          </div>
        </div>
      </footer>

      {/* Fixed Mobile Bottom Navigation — EXACTLY 5 items: Home, Track, Search, PNR, My Trains */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#EAEAEA] bg-white pb-safe lg:hidden dark:border-[#2E2E2E] dark:bg-[#141414]"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 px-1.5 pt-1">
          {mobileNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                aria-current={item.active ? 'page' : undefined}
                className={`relative z-0 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-medium transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                  item.active
                    ? 'font-semibold text-[#F07818]'
                    : 'text-[#292929] hover:text-[#F07818] dark:text-[#C8C8C8]'
                }`}
              >
                {item.active && (
                  <motion.span
                    layoutId="mobile-liquid-tab-bg"
                    transition={NAV_SPRING}
                    className="pointer-events-none absolute inset-x-1 inset-y-1 -z-10 rounded-xl bg-[#FFF0E3] dark:bg-[#2B1D12]"
                  />
                )}
                <Icon className="h-[21px] w-[21px]" strokeWidth={item.active ? 2.25 : 1.9} />
                <span className="max-w-full truncate leading-normal">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
