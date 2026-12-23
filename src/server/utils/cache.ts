/**
 * Server-side in-memory TTL cache with bounded size and in-flight request deduplication.
 *
 * NOTE:
 * - Designed to protect limited free-tier quotas (RailRadar 500 req/mo, Qrail 100 req/day).
 * - Never cache sensitive personal/passenger PNR data.
 * - On serverless runtimes (Vercel), cache persists within warm instances; pair with
 *   HTTP Cache-Control headers for additional edge efficiency.
 */

interface CacheEntry<T> {
  value: T;
  createdAt: number;
  expiresAt: number;
}

export const CACHE_TTL_MS = {
  /** Live train positions — conservative 90s TTL to conserve monthly free quota */
  liveStatus: 90_000,
  /** Train timetables / routes rarely change */
  schedule: 6 * 60 * 60 * 1000,
  /** Trains between stations */
  betweenStations: 30 * 60 * 1000,
  /** Historical delay reports */
  delayReport: 6 * 60 * 60 * 1000,
  /** Live station boards */
  stationBoard: 2 * 60 * 1000,
  /** Seat availability fluctuates moderately */
  availability: 5 * 60 * 1000,
  /** Fares change infrequently */
  fare: 24 * 60 * 60 * 1000,
} as const;

const MAX_CACHE_ENTRIES = 500;

export class MemoryCache {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly inFlight = new Map<string, Promise<unknown>>();

  get<T>(key: string): { value: T; createdAt: number; ageMs: number } | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    const now = Date.now();
    if (now >= entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    // Refresh insertion order for basic LRU eviction
    this.store.delete(key);
    this.store.set(key, entry);
    return {
      value: entry.value as T,
      createdAt: entry.createdAt,
      ageMs: now - entry.createdAt,
    };
  }

  set<T>(key: string, value: T, ttlMs: number): void {
    if (ttlMs <= 0) return;
    const now = Date.now();
    if (this.store.size >= MAX_CACHE_ENTRIES && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      createdAt: now,
      expiresAt: now + ttlMs,
    });
  }

  /**
   * Deduplicates concurrent identical requests so two users requesting the same
   * train at the same moment consume only 1 upstream API call.
   */
  async getOrLoad<T>(
    key: string,
    ttlMs: number,
    loader: () => Promise<T>
  ): Promise<{ value: T; cached: boolean; cachedAtIso: string | null }> {
    const hit = this.get<T>(key);
    if (hit) {
      return {
        value: hit.value,
        cached: true,
        cachedAtIso: new Date(hit.createdAt).toISOString(),
      };
    }

    const existing = this.inFlight.get(key) as Promise<T> | undefined;
    if (existing) {
      const value = await existing;
      return {
        value,
        cached: true,
        cachedAtIso: new Date().toISOString(),
      };
    }

    const promise = loader()
      .then((value) => {
        this.set(key, value, ttlMs);
        return value;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, promise);
    const value = await promise;
    return {
      value,
      cached: false,
      cachedAtIso: null,
    };
  }

  size(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
    this.inFlight.clear();
  }
}

export const sharedApiCache = new MemoryCache();
