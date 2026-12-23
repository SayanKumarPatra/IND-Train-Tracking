import React from 'react';
import { APP_CONFIG } from '@/src/config/app.config';
import { useApp } from '@/src/contexts/AppContext';

export const BrandLogo: React.FC<{
  onClick?: () => void;
  compact?: boolean;
  showSubtitle?: boolean;
}> = ({ onClick, compact = false, showSubtitle = false }) => {
  const { t } = useApp();
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-0 max-w-full items-center gap-2 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2"
      aria-label={t.appName}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#F3D7BF] bg-white sm:h-10 sm:w-10">
        <img
          src={APP_CONFIG.assets.loadingIcon}
          alt="IND Train Tracking"
          className="h-full w-full scale-[1.88] object-contain pointer-events-none select-none"
          referrerPolicy="no-referrer"
        />
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="truncate font-display text-[15px] font-extrabold tracking-tight sm:text-[17px]">
            <span className="text-[#F07818]">IND</span>{' '}
            <span className="text-[#292929] dark:text-[#F2F2F2]">Train Tracking</span>
          </div>
          {showSubtitle && (
            <div className="truncate text-[10.5px] font-medium text-[#777777] sm:text-[11px] dark:text-[#A3A3A3]">
              {t.home.headerSubtitle}
            </div>
          )}
        </div>
      )}
    </button>
  );
};
