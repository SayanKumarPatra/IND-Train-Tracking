import React from 'react';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from '@/src/contexts/AppContext';
import { useRouter } from '@/src/hooks/useRouter';
import { AppShell } from '@/src/components/layout/AppShell';
import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { HomeDashboardPage } from '@/src/features/dashboard/HomeDashboardPage';
import { LiveTrackingPage } from '@/src/features/live-tracking/LiveTrackingPage';
import { TrainSearchPage } from '@/src/features/train-search/TrainSearchPage';
import { TrainDetailsPage } from '@/src/features/train-details/TrainDetailsPage';
import { TrainRoutePage } from '@/src/features/train-details/TrainRoutePage';
import { StationBoardPage } from '@/src/features/station-board/StationBoardPage';
import { PNRStatusPage } from '@/src/features/pnr/PNRStatusPage';
import { FavouritesPage } from '@/src/features/favourites/FavouritesPage';
import { SettingsPage } from '@/src/features/settings/SettingsPage';

function AppRoutes() {
  const { pathname, params, navigate, goBack } = useRouter();

  const renderPage = () => {
    const routeMatch = pathname.match(/^\/train\/([^/]+)\/route\/?$/);
    if (routeMatch) {
      return (
        <TrainRoutePage
          trainNumber={decodeURIComponent(routeMatch[1])}
          navigate={navigate}
          goBack={goBack}
        />
      );
    }

    const detailsMatch = pathname.match(/^\/train\/([^/]+)\/?$/);
    if (detailsMatch) {
      return (
        <TrainDetailsPage
          trainNumber={decodeURIComponent(detailsMatch[1])}
          navigate={navigate}
          goBack={goBack}
        />
      );
    }

    if (pathname.startsWith('/live-tracking')) {
      return (
        <LiveTrackingPage
          initialTrainNumber={params.get('train')}
          initialView={params.get('view')}
          navigate={navigate}
        />
      );
    }

    if (pathname.startsWith('/search')) {
      return (
        <TrainSearchPage
          initialQuery={params.get('q')}
          initialCategory={params.get('category')}
          initialTab={params.get('tab')}
          navigate={navigate}
        />
      );
    }

    if (pathname.startsWith('/station')) {
      return (
        <StationBoardPage
          initialCode={params.get('code')}
          navigate={navigate}
        />
      );
    }

    if (pathname.startsWith('/pnr')) {
      return <PNRStatusPage navigate={navigate} />;
    }

    if (pathname.startsWith('/favourites')) {
      return <FavouritesPage navigate={navigate} />;
    }

    if (pathname.startsWith('/settings')) {
      return <SettingsPage />;
    }

    return <HomeDashboardPage navigate={navigate} />;
  };

  return (
    <AppShell pathname={pathname} navigate={navigate}>
      <ErrorBoundary>{renderPage()}</ErrorBoundary>
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <AppRoutes />
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
