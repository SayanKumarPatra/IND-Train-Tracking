import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock,
  Info,
  MapPin,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '@/src/config/app.config';
import { useApp } from '@/src/contexts/AppContext';
import { authServicePlaceholder } from '@/src/services/auth/auth.interface';
import { WelcomeIndiaSkyline } from './IndiaLandmarksIllustration';

interface WelcomeScreenProps {
  onContinueAsGuest: () => void;
}

type LegalModalType = 'privacy' | 'terms' | null;

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const TrainChatIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-[26px] w-[26px]" fill="none" aria-hidden="true">
    <path
      d="M5 4.5H19C20.1 4.5 21 5.4 21 6.5V15.5C21 16.6 20.1 17.5 19 17.5H10.2L5.8 20.7C5.3 21 4.5 20.6 4.5 20V17.5C3.7 17.3 3 16.5 3 15.5V6.5C3 5.4 3.9 4.5 5 4.5Z"
      stroke="#2563EB"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <rect x="8.2" y="7.5" width="7.6" height="6.2" rx="1.6" stroke="#2563EB" strokeWidth="1.6" />
    <line x1="8.6" y1="10.8" x2="15.4" y2="10.8" stroke="#2563EB" strokeWidth="1.4" />
    <circle cx="10.1" cy="12.4" r="0.65" fill="#2563EB" />
    <circle cx="13.9" cy="12.4" r="0.65" fill="#2563EB" />
    <line x1="9.6" y1="13.8" x2="8.6" y2="15.1" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="14.4" y1="13.8" x2="15.4" y2="15.1" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/**
 * Second Screen — Welcome / Login Screen.
 * Shown automatically after the Splash Screen completes initialization.
 * Mobile-first full-screen experience that adapts into a centered elevated composition
 * on tablets and desktops while maintaining the exact Orange & White Indian Railway identity.
 */
export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onContinueAsGuest }) => {
  const { t } = useApp();
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  useEffect(() => {
    if (!legalModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalModal]);

  const handleGoogleClick = async () => {
    const result = await authServicePlaceholder.signInWithGoogle();
    if (!result.connected) {
      setGoogleNotice(t.welcome.googleNotConnected);
    }
  };

  const handleGuestClick = () => {
    authServicePlaceholder.continueAsGuest();
    onContinueAsGuest();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      className="relative flex min-h-[100dvh] w-full flex-col overflow-x-clip bg-white md:items-center md:justify-center md:bg-gradient-to-br md:from-[#FFF6EE] md:via-[#FFFFFF] md:to-[#FFE9D6] md:p-6 dark:bg-[#141414] dark:md:from-[#121212] dark:md:via-[#171717] dark:md:to-[#221811]"
    >
      {/* Subtle desktop ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden overflow-hidden md:block"
      >
        <div className="absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#FF7A00]/10 blur-2xl" />
        <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-[#FF6B00]/10 blur-2xl" />
      </div>

      {/* Main Responsive Frame: Full-screen on mobile, centered card on tablet/desktop */}
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col bg-white md:min-h-0 md:max-w-[460px] md:overflow-hidden md:rounded-[30px] md:border md:border-[#F0E1D4] md:shadow-[0_24px_64px_rgba(240,120,24,0.16)] dark:bg-[#1D1D1D] dark:md:border-[#2E2E2E] dark:md:shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
        {/* ── 1. Orange Gradient Header Section ── */}
        <header className="relative flex shrink-0 flex-col items-center overflow-hidden bg-gradient-to-b from-[#FF7B00] via-[#FF6B00] to-[#DE5000] px-6 pt-[max(2.25rem,env(safe-area-inset-top))] pb-14 text-center text-white md:pt-9 md:pb-12">
          {/* Decorative circular shapes matching reference mockup */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-24 h-64 w-64 rounded-full bg-white/10"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -left-16 h-48 w-48 rounded-full bg-white/10"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-10 -right-24 h-56 w-56 rounded-full bg-white/[0.11]"
          />

          {/* Official IND TRAIN TRACKING icon tile */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[24px] border border-white/80 bg-white shadow-[0_12px_28px_rgba(145,45,0,0.28)] sm:h-[100px] sm:w-[100px]"
          >
            <img
              src={APP_CONFIG.assets.loadingIcon}
              alt="IND Train Tracking"
              className="h-full w-full scale-[1.52] object-contain pointer-events-none select-none"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          {/* App Name */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.35, ease: 'easeOut' }}
            className="relative mt-4 font-display text-[25px] font-extrabold tracking-[0.02em] text-white sm:text-[28px]"
          >
            IND TRAIN TRACKING
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.35, ease: 'easeOut' }}
            className="relative mt-1.5 max-w-[340px] text-[13.5px] font-medium leading-snug text-white/95 sm:text-[14.5px]"
          >
            {t.welcome.headerTagline}
          </motion.p>
        </header>

        {/* ── 2. Rounded-Top White Content Card ── */}
        <main className="relative -mt-7 flex flex-1 flex-col justify-between rounded-t-[32px] bg-white pt-7 shadow-[0_-6px_24px_rgba(0,0,0,0.06)] dark:bg-[#1D1D1D]">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, type: 'spring', stiffness: 280, damping: 26 }}
            className="flex flex-1 flex-col px-5 sm:px-7"
          >
            {/* Welcome Heading */}
            <div className="text-center">
              <h2 className="font-display text-[30px] font-bold leading-tight tracking-tight text-[#222222] sm:text-[32px] dark:text-[#F5F5F5]">
                {t.welcome.heading}
              </h2>
              <p className="mt-1.5 text-[14.5px] font-medium text-[#666666] sm:text-[15.5px] dark:text-[#B0B0B0]">
                {t.welcome.subtitle}
              </p>
            </div>

            {/* 3 Feature Highlights in one horizontal row */}
            <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-7 sm:gap-3">
              <div className="group flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0E3] transition-transform duration-200 group-hover:scale-105 dark:bg-[#2E2014]">
                  <MapPin className="h-[26px] w-[26px] text-[#FF6B00]" strokeWidth={2.1} />
                </div>
                <span className="mt-2 text-[12.5px] font-semibold leading-snug text-[#292929] sm:text-[13.5px] dark:text-[#EFEFEF]">
                  {t.welcome.featureLiveLocation}
                </span>
              </div>

              <div className="group flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF2FF] transition-transform duration-200 group-hover:scale-105 dark:bg-[#19263D]">
                  <TrainChatIcon />
                </div>
                <span className="mt-2 text-[12.5px] font-semibold leading-snug text-[#292929] sm:text-[13.5px] dark:text-[#EFEFEF]">
                  {t.welcome.featureTrainChat}
                </span>
              </div>

              <div className="group flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF5DF] transition-transform duration-200 group-hover:scale-105 dark:bg-[#2E2514]">
                  <Clock className="h-[26px] w-[26px] text-[#EA6A00]" strokeWidth={2.1} />
                </div>
                <span className="mt-2 text-[12.5px] font-semibold leading-snug text-[#292929] sm:text-[13.5px] dark:text-[#EFEFEF]">
                  {t.welcome.featureSchedule}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-7 flex flex-col items-center sm:mt-8">
              {/* Continue with Google (ready for Firebase Auth — never simulates login) */}
              <button
                type="button"
                onClick={() => void handleGoogleClick()}
                className="btn-press flex min-h-[54px] w-full items-center justify-center gap-3 rounded-full border border-[#8E8E93]/70 bg-white px-5 text-[16px] font-semibold text-[#222222] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:border-[#FF6B00] hover:bg-[#FFFBF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 dark:border-[#4A4A4A] dark:bg-[#242424] dark:text-[#F5F5F5] dark:hover:border-[#FF6B00]"
              >
                <GoogleIcon />
                <span>{t.welcome.continueGoogle}</span>
              </button>

              {/* Honest security caption */}
              <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-[#666666] sm:text-[13px] dark:text-[#B0B0B0]">
                <Check className="h-4 w-4 shrink-0 text-[#16A34A]" strokeWidth={2.6} />
                <span>{t.welcome.googleSecureNote}</span>
              </div>

              {/* Honest inline feedback if user clicks Google before Auth is connected */}
              <AnimatePresence>
                {googleNotice && (
                  <motion.div
                    role="status"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="mt-3 flex w-full items-start gap-2 rounded-xl border border-[#FFD1A8] bg-[#FFF4E8] px-3.5 py-2.5 text-left text-[12.5px] leading-snug text-[#5C3008] dark:border-[#5C3B1E] dark:bg-[#2A1E13] dark:text-[#F5DEC8]"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00]" />
                    <span>{googleNotice}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Prominent Orange Gradient Guest Button */}
              <button
                type="button"
                onClick={handleGuestClick}
                className="btn-press mt-4 flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-[14px] bg-gradient-to-r from-[#FF7B00] via-[#FF6B00] to-[#E65500] px-5 text-[17px] font-bold text-white shadow-[0_10px_22px_rgba(255,107,0,0.28)] transition-all hover:brightness-[1.04] hover:shadow-[0_12px_26px_rgba(255,107,0,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2"
              >
                <User className="h-[22px] w-[22px] shrink-0" strokeWidth={2.2} />
                <span>{t.welcome.continueGuest}</span>
              </button>

              {/* Privacy & Terms */}
              <div className="mt-5 flex max-w-[330px] items-start justify-center gap-1.5 text-center text-[12.5px] leading-relaxed text-[#666666] dark:text-[#A3A3A3]">
                <Info className="mt-[3px] h-4 w-4 shrink-0 text-[#777777] dark:text-[#A3A3A3]" />
                <p>
                  {t.welcome.legalPrefix}{' '}
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="font-semibold text-[#FF6B00] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] rounded-sm"
                  >
                    {t.welcome.privacyPolicy}
                  </button>{' '}
                  {t.welcome.legalAnd}{' '}
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="font-semibold text-[#FF6B00] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] rounded-sm"
                  >
                    {t.welcome.termsOfUse}
                  </button>
                  .
                </p>
              </div>
            </div>
          </motion.div>

          {/* ── 3. Bottom Light-Peach Indian Landmarks & Train Illustration ── */}
          <div className="mt-4 w-full shrink-0 pb-[env(safe-area-inset-bottom)]">
            <WelcomeIndiaSkyline className="h-[84px] sm:h-[96px]" />
          </div>
        </main>
      </div>

      {/* Privacy Policy / Terms of Use Modal */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
            onClick={() => setLegalModal(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="legal-modal-title"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="app-elevated w-full max-w-md rounded-t-3xl border border-[#EAEAEA] bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-2xl dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  id="legal-modal-title"
                  className="text-lg font-bold text-[#292929] dark:text-[#F5F5F5]"
                >
                  {legalModal === 'privacy'
                    ? t.welcome.privacyPolicy
                    : t.welcome.termsOfUse}
                </h3>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  aria-label={t.actions.close}
                  className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] hover:text-[#292929] dark:hover:bg-[#2A2A2A] dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#555555] dark:text-[#B5B5B5]">
                {legalModal === 'privacy'
                  ? t.welcome.privacyModalBody
                  : t.welcome.termsModalBody}
              </p>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="btn-press mt-5 min-h-[48px] w-full rounded-[12px] bg-[#FF6B00] text-sm font-semibold text-white hover:bg-[#E05C00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]"
              >
                {t.actions.close}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
