import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { useOnlineStatus, usePWAInstall } from '@/src/hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useApp();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`btn-press inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-[#F07818] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#D4650F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2 ${className}`}
      >
        <Download className="h-4 w-4" />
        {t.actions.installApp}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`btn-press inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border border-[#F07818] bg-white px-4 text-sm font-semibold text-[#F07818] transition-colors hover:bg-[#FFF0E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:bg-[#1D1D1D] dark:hover:bg-[#2B1D12] ${className}`}
        >
          <Download className="h-4 w-4" />
          {t.actions.installIos}
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="app-elevated w-full max-w-sm rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
              <h3 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
                {t.settings.iosInstallTitle}
              </h3>
              <p className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#777777] dark:text-[#A3A3A3]">
                <span className="block">{t.settings.iosInstallStep1}</span>
                <span className="block">{t.settings.iosInstallStep2}</span>
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-press mt-5 min-h-[48px] w-full rounded-[12px] bg-[#F07818] text-sm font-semibold text-white hover:bg-[#D4650F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818]"
              >
                {t.actions.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const { t } = useApp();
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="border-b border-[#F07818]/25 bg-[#FFF0E3] px-4 py-2 text-center text-xs font-medium text-[#292929] dark:bg-[#2B1D12] dark:text-[#F2F2F2]"
    >
      <span className="inline-flex items-center gap-2">
        <WifiOff className="h-3.5 w-3.5 text-[#F07818]" />
        {t.settings.offlineNotice}
      </span>
    </div>
  );
};
