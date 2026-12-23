import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Ticket } from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { pnrService } from '@/src/services/railway/pnr.service';
import type { PNRStatus } from '@/src/types/railway';
import { PullToRefresh, RefreshButton } from '@/src/components/common/PullToRefresh';
import { PNRSkeleton } from '@/src/components/common/Skeletons';

interface PNRStatusPageProps {
  navigate: (to: string) => void;
}

export const PNRStatusPage: React.FC<PNRStatusPageProps> = ({ navigate }) => {
  const { t } = useApp();
  const [pnrInput, setPnrInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PNRStatus | null>(null);
  const [loading, setLoading] = useState(false);

  const performLookup = async (raw: string) => {
    const cleaned = raw.replace(/\D/g, '').slice(0, 10);
    setPnrInput(cleaned);
    if (!pnrService.isValidFormat(cleaned)) {
      setError(t.pnr.invalidError);
      setResult(null);
      return;
    }
    setError(null);
    setLoading(true);
    const data = await pnrService.lookup(cleaned);
    if (!data) {
      setResult(null);
      setError(t.unavailableBadge + ' — Live PNR data is currently unavailable for this request.');
      setLoading(false);
      return;
    }
    setResult(data);
    setLoading(false);
  };

  const handleRefresh = async () => {
    if (pnrInput && pnrService.isValidFormat(pnrInput)) {
      await performLookup(pnrInput);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(pnrInput);
  };

  return (
    <PullToRefresh
      onRefresh={handleRefresh}
      pullLabel={t.actions.pullToRefresh}
      releaseLabel={t.actions.releaseToRefresh}
      refreshingLabel={t.actions.refreshing}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold text-[#F07818]">{t.demoBadge}</div>
            <h1 className="mt-1 text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
              {t.pnr.title}
            </h1>
            <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
              {t.pnr.subtitle}
            </p>
          </div>
          {result && (
            <div className="hidden lg:block">
              <RefreshButton
                onClick={() => void handleRefresh()}
                refreshing={loading}
                label={t.actions.refresh}
              />
            </div>
          )}
        </div>

        {/* PNR Form */}
        <form
          onSubmit={handleSubmit}
          className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
        >
          <label
            htmlFor="pnr-input"
            className="block text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]"
          >
            {t.pnr.inputLabel}
          </label>
          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Ticket className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#777777]" />
              <input
                id="pnr-input"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={pnrInput}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setPnrInput(digits);
                  if (error) setError(null);
                }}
                placeholder={t.pnr.inputPlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] py-3 pr-4 pl-10 font-mono text-sm tracking-wider text-[#292929] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#777777] focus:border-[#F07818] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F07818]/20 dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-press min-h-[48px] shrink-0 rounded-xl bg-[#F07818] px-6 text-sm font-semibold text-white hover:bg-[#D4650F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {loading ? t.actions.refreshing : t.actions.checkPnr}
            </button>
          </div>

          {error && (
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          {pnrService.samplePnrs.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#777777] dark:text-[#A3A3A3]">
              <span>{t.pnr.sampleHint}</span>
              {pnrService.samplePnrs.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => void performLookup(sample)}
                  className="btn-press min-h-[36px] rounded-lg border border-[#EAEAEA] bg-[#F7F7F7] px-3 py-1 font-mono tabular-nums text-[#292929] hover:border-[#F07818] hover:text-[#F07818] dark:border-[#3A3A3A] dark:bg-[#242424] dark:text-[#F2F2F2]"
                >
                  {sample}
                </button>
              ))}
            </div>
          )}
        </form>

        {/* Skeleton or PNR Result */}
        {loading ? (
          <PNRSkeleton />
        ) : (
          result && (
            <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
              <div className="mb-4 rounded-xl border border-[#F07818]/30 bg-[#FFF0E3] px-4 py-2.5 text-xs font-medium text-[#292929] dark:bg-[#2B1D12] dark:text-[#F2F2F2]">
                {result.disclaimer}
              </div>

              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAEAEA] pb-4 dark:border-[#2E2E2E]">
                <div>
                  <div className="font-mono text-xs font-semibold tabular-nums text-[#F07818]">
                    PNR {result.pnr} · {result.dataSource === 'LIVE_API' ? t.liveReportedBadge : t.unavailableBadge}
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-[#292929] dark:text-[#F2F2F2]">
                    {result.trainNumber} — {result.trainName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/train/${result.trainNumber}`)}
                  className="text-xs font-semibold text-[#F07818] hover:underline"
                >
                  {t.actions.viewDetails} →
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {t.pnr.boardingStation}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
                    {result.boardingStationName} ({result.boardingStationCode})
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {t.pnr.destinationStation}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#F07818]" />
                    <span>
                      {result.destinationName} ({result.destinationCode})
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {t.pnr.journeyDate}
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
                    {result.journeyDate}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {t.pnr.travelClass}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
                    {result.travelClass}
                  </div>
                </div>
              </div>

              <div className="mt-3 text-xs text-[#777777] dark:text-[#A3A3A3]">
                {t.pnr.chartStatus}:{' '}
                <strong className="text-[#292929] dark:text-[#F2F2F2]">{result.chartStatus}</strong>
              </div>

              <div className="mt-5 overflow-x-auto border-t border-[#EAEAEA] pt-4 dark:border-[#2E2E2E]">
                <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EAEAEA] font-medium text-[#777777] dark:border-[#2E2E2E] dark:text-[#A3A3A3]">
                      <th className="py-2 pr-3">{t.pnr.passenger}</th>
                      <th className="py-2 pr-3">{t.pnr.bookingStatus}</th>
                      <th className="py-2 pr-3">{t.pnr.currentStatus}</th>
                      <th className="py-2 pr-3">{t.pnr.coach}</th>
                      <th className="py-2">{t.pnr.berth}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2E2E2E]">
                    {result.passengers.map((p) => (
                      <tr key={p.index}>
                        <td className="py-3 pr-3 font-mono font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
                          #{p.index}
                        </td>
                        <td className="py-3 pr-3 text-[#555555] dark:text-[#B5B5B5]">
                          {p.bookingStatus}
                        </td>
                        <td className="py-3 pr-3 font-semibold text-[#F07818]">
                          {p.currentStatus}
                        </td>
                        <td className="py-3 pr-3 font-mono text-[#292929] dark:text-[#F2F2F2]">
                          {p.coachPlaceholder}
                        </td>
                        <td className="py-3 text-[#555555] dark:text-[#B5B5B5]">
                          {p.berthPlaceholder}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )
        )}
      </div>
    </PullToRefresh>
  );
};
