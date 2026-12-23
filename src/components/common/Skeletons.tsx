import React from 'react';

export const TrainCardSkeleton: React.FC = () => (
  <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 space-y-2">
        <div className="skeleton-base h-3.5 w-32 rounded-md" />
        <div className="skeleton-base h-5 w-4/5 rounded-md" />
      </div>
      <div className="skeleton-base h-10 w-10 rounded-xl" />
    </div>
    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EAEAEA] pt-4 dark:border-[#2E2E2E]">
      <div className="space-y-1.5">
        <div className="skeleton-base h-4 w-12 rounded-md" />
        <div className="skeleton-base h-3 w-10 rounded-md" />
      </div>
      <div className="skeleton-base h-3 flex-1 rounded-full" />
      <div className="space-y-1.5 flex flex-col items-end">
        <div className="skeleton-base h-4 w-12 rounded-md" />
        <div className="skeleton-base h-3 w-10 rounded-md" />
      </div>
    </div>
    <div className="mt-4 flex gap-2">
      <div className="skeleton-base h-12 flex-1 rounded-xl" />
      <div className="skeleton-base h-12 flex-1 rounded-xl" />
    </div>
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-8" aria-busy="true">
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <div className="skeleton-base h-3.5 w-40 rounded-md" />
        <div className="skeleton-base mt-3 h-9 w-5/6 rounded-lg" />
        <div className="skeleton-base mt-2 h-9 w-2/3 rounded-lg" />
        <div className="skeleton-base mt-4 h-4 w-full rounded-md" />
        <div className="skeleton-base mt-6 h-12 w-full rounded-xl" />
      </div>
      <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-4 lg:col-span-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <div className="skeleton-base mb-3 h-4 w-44 rounded-md" />
        <div className="skeleton-base h-[280px] w-full rounded-xl" />
      </div>
    </div>
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <TrainCardSkeleton />
      <TrainCardSkeleton />
      <TrainCardSkeleton />
    </div>
  </div>
);

export const TrackingSkeleton: React.FC = () => (
  <div className="grid gap-6 lg:grid-cols-12" aria-busy="true">
    <div className="skeleton-base h-[420px] rounded-xl lg:col-span-8 lg:h-[520px]" />
    <div className="app-card space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-5 lg:col-span-4 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
      <div className="skeleton-base h-4 w-28 rounded-md" />
      <div className="skeleton-base h-6 w-5/6 rounded-md" />
      <div className="skeleton-base h-2.5 w-full rounded-full" />
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="skeleton-base h-14 rounded-xl" />
        <div className="skeleton-base h-14 rounded-xl" />
        <div className="skeleton-base h-14 rounded-xl" />
        <div className="skeleton-base h-14 rounded-xl" />
      </div>
      <div className="skeleton-base h-28 w-full rounded-xl" />
    </div>
  </div>
);

export const StationBoardSkeleton: React.FC = () => (
  <div className="space-y-3" aria-busy="true">
    {[1, 2, 3, 4].map((row) => (
      <div
        key={row}
        className="flex items-center justify-between gap-4 border-b border-[#EAEAEA] py-3.5 dark:border-[#2E2E2E]"
      >
        <div className="space-y-1.5 flex-1">
          <div className="skeleton-base h-3.5 w-20 rounded-md" />
          <div className="skeleton-base h-4 w-48 rounded-md" />
        </div>
        <div className="skeleton-base h-6 w-16 rounded-md" />
        <div className="skeleton-base h-6 w-16 rounded-md" />
      </div>
    ))}
  </div>
);

export const PNRSkeleton: React.FC = () => (
  <div className="app-card space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]" aria-busy="true">
    <div className="skeleton-base h-10 w-full rounded-lg" />
    <div className="skeleton-base h-6 w-2/3 rounded-md" />
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="skeleton-base h-12 rounded-lg" />
      <div className="skeleton-base h-12 rounded-lg" />
      <div className="skeleton-base h-12 rounded-lg" />
      <div className="skeleton-base h-12 rounded-lg" />
    </div>
    <div className="skeleton-base h-20 w-full rounded-lg" />
  </div>
);
