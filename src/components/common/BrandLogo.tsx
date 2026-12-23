import React from 'react';
import { APP_CONFIG } from '@/src/config/app.config';
import { useApp } from '@/src/contexts/AppContext';

export const BrandLogo: React.FC<{ onClick?: () => void; compact?: boolean }> = ({
  onClick,
  compact = false,
}) => {
  const { t } = useApp();
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2 rounded-md"
      aria-label={t.appName}
    >
      <img
        src={APP_CONFIG.assets.appIcon}
        alt="IND Train Tracking Logo"
        className="h-8 w-8 shrink-0 rounded-lg object-cover border border-[#EAEAEA] dark:border-[#2E2E2E]"
        referrerPolicy="no-referrer"
      />
      {!compact && (
        <span className="font-display text-base font-bold tracking-tight text-[#292929] dark:text-[#F2F2F2]">
          IND Train Tracking
        </span>
      )}
    </button>
  );
};
