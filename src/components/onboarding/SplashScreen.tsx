import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrainRingLoader } from '@/src/components/common/LoadingScreen';
import { SplashIndiaSkyline } from './IndiaLandmarksIllustration';
import { useApp } from '@/src/contexts/AppContext';

interface SplashScreenProps {
  onFinish: () => void;
  durationMs?: number;
}

/**
 * First Screen — Splash / Loading Screen.
 * Mirrors the attached splash reference: static centered train inside a smoothly rotating
 * orange SVG ring, italic brand wordmark with rounded TRACKING pill, quick-feature strip,
 * and soft light-peach Taj Mahal / India Gate / Howrah Bridge skyline at the bottom.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  durationMs = 1900,
}) => {
  const { t } = useApp();

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timeout = window.setTimeout(onFinish, prefersReduced ? 650 : durationMs);
    return () => window.clearTimeout(timeout);
  }, [onFinish, durationMs]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.32, ease: 'easeOut' } }}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-hidden bg-white pt-safe pb-safe dark:bg-[#141414]"
      aria-label="IND Train Tracking loading screen"
    >
      {/* Top breathing spacer */}
      <div className="h-12 shrink-0 sm:h-16" aria-hidden="true" />

      {/* Center Brand & Rotating Ring Loader */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className="z-10 flex w-full max-w-sm flex-col items-center px-6 text-center"
      >
        <TrainRingLoader size={172} />

        {/* Wordmark matching attached Splash Screen */}
        <div className="mt-7 flex flex-col items-center">
          <h1
            className="font-display text-[38px] font-extrabold italic leading-none tracking-[-0.02em] text-[#FF6B00] sm:text-[42px]"
            style={{ textShadow: '0 2px 12px rgba(255, 107, 0, 0.14)' }}
          >
            IND TRAIN
          </h1>
          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="h-[3px] w-7 rounded-full bg-[#FF6B00] sm:w-8" aria-hidden="true" />
            <span className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#FF7A00] to-[#F06000] px-5 py-1 text-[17px] font-extrabold italic tracking-[0.14em] text-white shadow-[0_4px_14px_rgba(255,107,0,0.28)] sm:text-[18px]">
              TRACKING
            </span>
            <span className="h-[3px] w-7 rounded-full bg-[#FF6B00] sm:w-8" aria-hidden="true" />
          </div>
        </div>

        <p className="mt-4 text-[14px] font-medium tracking-[0.01em] text-[#555555] sm:text-[15px] dark:text-[#B5B5B5]">
          {t.welcome.splashTagline}
        </p>
      </motion.div>

      {/* Bottom Indian Landmark Silhouette (Taj Mahal, India Gate, Howrah Bridge) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-2xl shrink-0 px-0 pt-6"
      >
        <SplashIndiaSkyline className="h-[92px] sm:h-[116px]" />
      </motion.div>
    </motion.div>
  );
};
