import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, TrainFront } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  refreshingLabel?: string;
  pullLabel?: string;
  releaseLabel?: string;
  children: React.ReactNode;
}

const THRESHOLD = 68;

/**
 * Mobile touch Pull-to-Refresh wrapper with a mini gliding orange train indicator.
 * Desktop uses the companion RefreshButton component instead.
 */
export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  refreshingLabel = 'Refreshing...',
  pullLabel = 'Pull to refresh',
  releaseLabel = 'Release to refresh',
  children,
}) => {
  const startYRef = useRef<number | null>(null);
  const [pullDist, setPullDist] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const canPull = () =>
    typeof window !== 'undefined' &&
    window.innerWidth < 1024 &&
    window.scrollY <= 4 &&
    !isRefreshing;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canPull()) return;
    startYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (startYRef.current === null || isRefreshing) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0) {
      // Smooth elastic resistance
      setPullDist(Math.min(108, delta * 0.52));
    } else {
      setPullDist(0);
    }
  };

  const handleTouchEnd = async () => {
    if (startYRef.current === null) return;
    startYRef.current = null;
    if (pullDist >= THRESHOLD && !isRefreshing) {
      setIsRefreshing(true);
      setPullDist(58);
      try {
        await onRefresh();
      } finally {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDist(0);
        }, 420);
      }
    } else {
      setPullDist(0);
    }
  };

  const progress = Math.min(1, pullDist / THRESHOLD);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => void handleTouchEnd()}
      className="relative"
    >
      {/* Mini train pull indicator (mobile only) */}
      {(pullDist > 2 || isRefreshing) && (
        <motion.div
          style={{
            height: isRefreshing ? 56 : pullDist,
            opacity: Math.max(0.2, progress),
          }}
          className="flex w-full flex-col items-center justify-center overflow-hidden lg:hidden"
        >
          <div className="relative flex w-44 items-center justify-center overflow-hidden rounded-full bg-[#FFF0E3] px-3 py-1.5 dark:bg-[#2B1D12]">
            <motion.div
              animate={
                isRefreshing
                  ? { x: [-44, 44, -44] }
                  : { x: (progress - 0.5) * 44 }
              }
              transition={
                isRefreshing
                  ? { repeat: Infinity, duration: 1.05, ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 400, damping: 30 }
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F07818]"
            >
              <TrainFront className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">
                {isRefreshing
                  ? refreshingLabel
                  : progress >= 1
                  ? releaseLabel
                  : pullLabel}
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
      {children}
    </div>
  );
};

export const RefreshButton: React.FC<{
  onClick: () => void;
  refreshing?: boolean;
  label: string;
  className?: string;
}> = ({ onClick, refreshing = false, label, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={refreshing}
    className={`btn-press inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#F07818] bg-white px-4 py-2 text-sm font-semibold text-[#F07818] hover:bg-[#FFF0E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-[#1D1D1D] dark:hover:bg-[#2B1D12] ${className}`}
  >
    <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
    <span>{label}</span>
  </button>
);
