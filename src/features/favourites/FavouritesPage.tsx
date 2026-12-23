import React, { useEffect, useState } from 'react';
import { Bookmark, Search } from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { trainService } from '@/src/services/railway/train.service';
import type { TrainSummary } from '@/src/types/railway';
import { TrainCard } from '@/src/components/trains/TrainCard';
import { TrainCardSkeleton } from '@/src/components/common/Skeletons';

interface FavouritesPageProps {
  navigate: (to: string) => void;
}

export const FavouritesPage: React.FC<FavouritesPageProps> = ({ navigate }) => {
  const { t, favourites, recentTrains, addRecentTrain } = useApp();
  const [allTrains, setAllTrains] = useState<TrainSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    trainService.search('', 'All').then((list) => {
      if (!active) return;
      setAllTrains(list);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <TrainCardSkeleton />
        <TrainCardSkeleton />
        <TrainCardSkeleton />
      </div>
    );
  }

  const favList = favourites
    .map((num) => allTrains.find((tr) => tr.number === num))
    .filter((tr): tr is TrainSummary => Boolean(tr));

  const recentList = recentTrains
    .map((num) => allTrains.find((tr) => tr.number === num))
    .filter((tr): tr is TrainSummary => Boolean(tr));

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-semibold text-[#F07818]">{t.guestMode}</div>
        <h1 className="mt-1 text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
          {t.favourites.title}
        </h1>
        <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
          {t.favourites.subtitle}
        </p>
        <p className="mt-1 text-xs text-[#777777] dark:text-[#A3A3A3]">
          {t.favourites.storedLocally}
        </p>
      </div>

      {favList.length === 0 ? (
        <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-10 text-center dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          <Bookmark className="mx-auto mb-3 h-9 w-9 text-[#F07818]" />
          <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.favourites.emptyTitle}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#777777] dark:text-[#A3A3A3]">
            {t.favourites.emptyBody}
          </p>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="btn-press mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#F07818] px-6 text-sm font-semibold text-white hover:bg-[#D4650F]"
          >
            <Search className="h-4 w-4" />
            <span>{t.favourites.exploreTrains}</span>
          </button>
        </div>
      ) : (
        <section>
          <h2 className="mb-4 text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.home.favouriteTrains} ({favList.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {favList.map((train) => (
              <TrainCard
                key={train.number}
                train={train}
                onOpenDetails={(num) => {
                  addRecentTrain(num);
                  navigate(`/train/${num}`);
                }}
                onOpenTracking={(num) => {
                  addRecentTrain(num);
                  navigate(`/live-tracking?train=${num}`);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {recentList.length > 0 && (
        <section>
          <h2 className="mb-4 text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.home.recentlyViewed}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentList.slice(0, 3).map((train) => (
              <TrainCard
                key={`recent-${train.number}`}
                train={train}
                onOpenDetails={(num) => navigate(`/train/${num}`)}
                onOpenTracking={(num) => navigate(`/live-tracking?train=${num}`)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
