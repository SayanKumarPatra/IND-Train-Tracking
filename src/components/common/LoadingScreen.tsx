import React from 'react';
import { APP_CONFIG } from '@/src/config/app.config';
import { useApp } from '@/src/contexts/AppContext';

/**
 * Branded loader matching the attached Orange Train Loading Icon:
 * the center train stays completely still while only the outer orange SVG ring segment rotates smoothly.
 */
export const TrainRingLoader: React.FC<{ size?: number }> = ({ size = 104 }) => (
  <div
    className="relative flex items-center justify-center"
    style={{ width: size, height: size }}
    role="status"
    aria-live="polite"
  >
    {/* Static inner train cropped cleanly to exclude the baked-in outer ring */}
    <div
      className="flex items-center justify-center overflow-hidden rounded-full bg-white dark:bg-[#1D1D1D]"
      style={{ width: size * 0.78, height: size * 0.78 }}
    >
      <img
        src={APP_CONFIG.assets.loadingIcon}
        alt="IND Train Tracking"
        className="h-full w-full scale-[1.42] object-contain pointer-events-none select-none dark:brightness-110"
        referrerPolicy="no-referrer"
      />
    </div>

    {/* Outer SVG Ring: subtle track + smoothly rotating orange arc */}
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="45"
        stroke="currentColor"
        className="text-[#FFF0E3] dark:text-[#3A281A]"
        strokeWidth="6.5"
      />
      <g className="loader-ring-spin">
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="#F07818"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="68 220"
          strokeDashoffset="0"
        />
      </g>
    </svg>
  </div>
);

export const LoadingScreen: React.FC<{ label?: string }> = ({ label }) => {
  const { t } = useApp();
  return (
    <div className="flex min-h-[280px] w-full flex-col items-center justify-center p-8 text-center">
      <TrainRingLoader size={108} />
      <p className="mt-4 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
        {label ?? t.loading}
      </p>
      <p className="mt-1 text-xs text-[#777777] dark:text-[#A3A3A3]">
        IND Train Tracking
      </p>
    </div>
  );
};
