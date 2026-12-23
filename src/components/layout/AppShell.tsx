import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Bookmark,
  Compass,
  Globe,
  Home,
  Moon,
  Search,
  Settings,
  Sun,
  Ticket,
  TrainFront,
  User,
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
  } = useApp();

  const [showNotif, setShowNotif] = useState(false);
  const [showLang, setShowLang] = useState(false);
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
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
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

  const mobileNav = [
    { path: '/', label: t.nav.home, icon: Home, active: pathname === '/' },
    { path: '/live-tracking', label: t.nav.trackShort, icon: Compass, active: pathname.startsWith('/live-tracking') },
    { path: '/search', label: t.nav.searchShort, icon: Search, active: pathname.startsWith('/search') || pathname.startsWith('/train/') },
    { path: '/pnr', label: t.nav.pnrShort, icon: Ticket, active: pathname.startsWith('/pnr') },
    { path: '/settings', label: t.nav.profile, icon: User, active: pathname.startsWith('/settings') || pathname.startsWith('/favourites') },
  ];

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#292929] transition-colors dark:bg-[#141414] dark:text-[#F2F2F2]">
      {/* Sticky Header with Liquid Desktop Nav */}
      <header className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white pt-safe dark:border-[#2E2E2E] dark:bg-[#141414]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          <BrandLogo onClick={() => navigate('/')} />

          {/* Desktop Liquid Navigation */}
          <nav
            className="hidden items-center gap-1 lg:flex"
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

          {/* Compact Header Utilities */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Language Switcher */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowLang((s) => !s);
                  setShowNotif(false);
                }}
                aria-label={t.settings.language}
                className="btn-press inline-flex h-10 min-w-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#EAEAEA] px-2.5 text-xs font-semibold text-[#292929] hover:border-[#F07818] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:border-[#2E2E2E] dark:text-[#F2F2F2]"
              >
                <Globe className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{LANGUAGE_LABELS[preferences.language]}</span>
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

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.settings.theme}
              className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAEA] text-[#292929] hover:border-[#F07818] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:border-[#2E2E2E] dark:text-[#F2F2F2]"
            >
              {preferences.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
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
                className="btn-press relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAEA] text-[#292929] hover:border-[#F07818] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:border-[#2E2E2E] dark:text-[#F2F2F2]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F07818] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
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

            {/* Guest Profile */}
            <button
              type="button"
              onClick={() => navigate('/settings')}
              title={t.guestMode}
              className="btn-press hidden h-10 items-center gap-1.5 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] px-3 text-xs font-semibold text-[#292929] hover:border-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] sm:inline-flex dark:border-[#2E2E2E] dark:bg-[#242424] dark:text-[#F2F2F2]"
            >
              <User className="h-3.5 w-3.5 text-[#F07818]" />
              <span>{t.guestMode}</span>
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Quiet Demo Mode Context Strip */}
      <div className="border-b border-[#EAEAEA] bg-[#FFF0E3]/65 px-4 py-1.5 text-center text-xs text-[#555555] dark:border-[#2E2E2E] dark:bg-[#221912] dark:text-[#D1C1B3]">
        <span className="font-semibold text-[#F07818]">{t.demoBadge}</span>
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span>{t.demoNotice}</span>
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-5 pb-28 sm:px-6 sm:pt-6 lg:pb-12">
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

      {/* Mobile Liquid Bottom Tab Bar with safe-area support */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#EAEAEA] bg-white/95 pb-safe lg:hidden dark:border-[#2E2E2E] dark:bg-[#141414]/95"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 px-1 pt-1">
          {mobileNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`relative z-0 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-medium transition-colors active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                  item.active
                    ? 'font-semibold text-[#F07818]'
                    : 'text-[#777777] dark:text-[#A3A3A3]'
                }`}
              >
                {item.active && (
                  <motion.span
                    layoutId="mobile-liquid-tab-bg"
                    transition={NAV_SPRING}
                    className="pointer-events-none absolute inset-x-1.5 inset-y-1 -z-10 rounded-xl bg-[#FFF0E3] dark:bg-[#2B1D12]"
                  />
                )}
                {item.active && (
                  <motion.span
                    layoutId="mobile-liquid-tab-dot"
                    transition={NAV_SPRING}
                    className="pointer-events-none absolute top-0 h-[3px] w-7 rounded-full bg-[#F07818]"
                  />
                )}
                <Icon className="h-5 w-5" />
                <span className="max-w-full truncate leading-normal">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
