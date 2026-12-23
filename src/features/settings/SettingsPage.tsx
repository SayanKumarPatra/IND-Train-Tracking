import React from 'react';
import {
  Box,
  Globe,
  LogOut,
  Map as MapIcon,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { APP_CONFIG } from '@/src/config/app.config';
import { useApp } from '@/src/contexts/AppContext';
import { FUTURE_API_ROUTE_SPECS } from '@/src/adapters/railway/api-routes.spec';
import { LiquidTabs } from '@/src/components/common/LiquidTabs';
import { PWAInstallButton } from '@/src/components/common/PWAControls';
import type { CameraMode, Language, MapDisplayMode, ThemeMode } from '@/src/types/railway';

export const SettingsPage: React.FC = () => {
  const {
    t,
    preferences,
    setLanguage,
    setTheme,
    setDefaultCameraMode,
    setDefaultMapView,
    setAnimationsEnabled,
    resetOnboarding,
  } = useApp();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="text-xs font-semibold text-[#F07818]">{t.guestMode}</div>
        <h1 className="mt-1 text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
          {t.settings.title}
        </h1>
        <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
          {t.settings.subtitle}
        </p>
      </div>

      {/* Preferences with Liquid Tabs */}
      <section className="app-card space-y-5 rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        {/* Language */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#EAEAEA] pb-5 sm:flex-row sm:items-center dark:border-[#2E2E2E]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            <Globe className="h-4 w-4 text-[#F07818]" />
            <span>{t.settings.language}</span>
          </div>
          <LiquidTabs<Language>
            id="settings-language"
            size="sm"
            value={preferences.language}
            onChange={setLanguage}
            options={[
              { value: 'en', label: 'English' },
              { value: 'bn', label: 'বাংলা' },
              { value: 'hi', label: 'हिन्दी' },
            ]}
          />
        </div>

        {/* Theme */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#EAEAEA] pb-5 sm:flex-row sm:items-center dark:border-[#2E2E2E]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {preferences.theme === 'dark' ? (
              <Moon className="h-4 w-4 text-[#F07818]" />
            ) : (
              <Sun className="h-4 w-4 text-[#F07818]" />
            )}
            <span>{t.settings.theme}</span>
          </div>
          <LiquidTabs<ThemeMode>
            id="settings-theme"
            size="sm"
            value={preferences.theme}
            onChange={setTheme}
            options={[
              { value: 'light', label: t.settings.lightTheme },
              { value: 'dark', label: t.settings.darkTheme },
            ]}
          />
        </div>

        {/* Default Tracking Panel */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#EAEAEA] pb-5 sm:flex-row sm:items-center dark:border-[#2E2E2E]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            <MapIcon className="h-4 w-4 text-[#F07818]" />
            <span>{t.settings.defaultMapView}</span>
          </div>
          <LiquidTabs<MapDisplayMode>
            id="settings-map-view"
            size="sm"
            value={preferences.defaultMapView}
            onChange={setDefaultMapView}
            options={[
              { value: '3d', label: t.actions.view3D },
              { value: 'map', label: t.actions.mapView },
            ]}
          />
        </div>

        {/* Default Camera Mode */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#EAEAEA] pb-5 sm:flex-row sm:items-center dark:border-[#2E2E2E]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            <Box className="h-4 w-4 text-[#F07818]" />
            <span>{t.settings.defaultCameraMode}</span>
          </div>
          <LiquidTabs<CameraMode>
            id="settings-camera-mode"
            size="sm"
            value={preferences.defaultCameraMode}
            onChange={setDefaultCameraMode}
            options={[
              { value: 'isometric', label: t.actions.isometricView },
              { value: 'top', label: t.actions.topView },
            ]}
          />
        </div>

        {/* Animations toggle */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
              {t.settings.animations}
            </div>
            <p className="mt-0.5 text-xs text-[#777777] dark:text-[#A3A3A3]">
              {t.settings.animationsDesc}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.animationsEnabled}
            onClick={() => setAnimationsEnabled(!preferences.animationsEnabled)}
            className={`btn-press relative inline-flex h-8 w-14 shrink-0 items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
              preferences.animationsEnabled ? 'bg-[#F07818]' : 'bg-[#D1D5DB] dark:bg-[#3A3A3A]'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                preferences.animationsEnabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Guest Mode & Privacy Info */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="app-card rounded-xl border border-[#EAEAEA] bg-[#FFF0E3]/55 p-5 dark:border-[#2E2E2E] dark:bg-[#1E1915]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            <User className="h-4 w-4 text-[#F07818]" />
            <span>{t.settings.guestInfoTitle}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#555555] dark:text-[#B5B5B5]">
            {t.settings.guestInfoBody}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PWAInstallButton />
            <button
              type="button"
              onClick={resetOnboarding}
              className="btn-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] border border-[#F07818] bg-white px-4 text-sm font-semibold text-[#F07818] hover:bg-[#FFF0E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:bg-[#1D1D1D] dark:hover:bg-[#2B1D12]"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.welcome.restartOnboarding}</span>
            </button>
          </div>
        </div>

        <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            <ShieldCheck className="h-4 w-4 text-[#F07818]" />
            <span>{t.settings.privacyTitle}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#555555] dark:text-[#B5B5B5]">
            {t.settings.privacyBody}
          </p>
          <div className="mt-4 space-y-1 border-t border-[#EAEAEA] pt-3 text-xs text-[#777777] dark:border-[#2E2E2E] dark:text-[#A3A3A3]">
            <div>
              {t.settings.appVersion}:{' '}
              <span className="font-mono text-[#292929] dark:text-[#F2F2F2]">
                {APP_CONFIG.version}
              </span>
            </div>
            <div>
              {t.settings.dataMode}:{' '}
              <span className="font-semibold text-[#F07818]">{APP_CONFIG.apiBudgetLabel}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Future Backend Integration Readiness */}
      <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
          {t.settings.architectureTitle}
        </h2>
        <p className="mt-1 text-xs text-[#777777] dark:text-[#A3A3A3]">
          {t.settings.architectureBody}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[500px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAEAEA] text-[#777777] dark:border-[#2E2E2E] dark:text-[#A3A3A3]">
                <th className="py-2 pr-4">{t.settings.tableRoute}</th>
                <th className="py-2 pr-4">{t.settings.tableStatus}</th>
                <th className="py-2">{t.settings.tableNote}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2E2E2E]">
              {FUTURE_API_ROUTE_SPECS.map((spec) => (
                <tr key={spec.endpoint}>
                  <td className="py-2.5 pr-4 font-mono font-medium text-[#F07818]">
                    {spec.endpoint}
                  </td>
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-[#777777]">
                    {spec.status} {t.settings.placeholderStatus}
                  </td>
                  <td className="py-2.5 text-[#555555] dark:text-[#B5B5B5]">
                    {spec.todo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
