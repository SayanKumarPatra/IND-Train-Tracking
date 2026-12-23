import { AppApiError } from './errors.ts';

interface WindowBucket {
  timestamps: number[];
}

interface CounterBucket {
  periodKey: string;
  count: number;
}

const MAX_CLIENT_BUCKETS = 2000;

/**
 * Sliding-window inbound rate limiter + outbound provider quota guards.
 *
 * Keeps RailRadar free plan (500/month, 30/min) and Qrail free plan (100/day)
 * safely protected against accidental bursts or loops.
 */
export class RateLimiter {
  private readonly sliding = new Map<string, WindowBucket>();
  private readonly counters = new Map<string, CounterBucket>();

  checkSlidingWindow(
    key: string,
    maxRequests: number,
    windowMs: number
  ): { allowed: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    const cutoff = now - windowMs;

    if (this.sliding.size >= MAX_CLIENT_BUCKETS && !this.sliding.has(key)) {
      const oldestKey = this.sliding.keys().next().value;
      if (oldestKey !== undefined) {
        this.sliding.delete(oldestKey);
      }
    }

    const bucket = this.sliding.get(key) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

    if (bucket.timestamps.length >= maxRequests) {
      const oldest = bucket.timestamps[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      this.sliding.set(key, bucket);
      return { allowed: false, retryAfterSeconds };
    }

    bucket.timestamps.push(now);
    this.sliding.set(key, bucket);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  checkFixedQuota(
    key: string,
    periodKey: string,
    maxRequests: number
  ): { allowed: boolean; remaining: number } {
    const existing = this.counters.get(key);
    if (!existing || existing.periodKey !== periodKey) {
      if (maxRequests <= 0) return { allowed: false, remaining: 0 };
      this.counters.set(key, { periodKey, count: 1 });
      return { allowed: true, remaining: maxRequests - 1 };
    }
    if (existing.count >= maxRequests) {
      return { allowed: false, remaining: 0 };
    }
    existing.count += 1;
    return { allowed: true, remaining: maxRequests - existing.count };
  }

  enforceInboundLimit(clientKey: string, maxPerMinute: number): void {
    const result = this.checkSlidingWindow(`in:${clientKey}`, maxPerMinute, 60_000);
    if (!result.allowed) {
      throw new AppApiError({
        statusCode: 429,
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please wait a moment and try again.',
        retryAfterSeconds: result.retryAfterSeconds,
      });
    }
  }

  enforceProviderBudget(options: {
    provider: 'railradar' | 'qrail';
    perMinuteLimit?: number;
    dailyLimit?: number;
    monthlyLimit?: number;
  }): void {
    const now = new Date();
    const dayKey = now.toISOString().slice(0, 10);
    const monthKey = now.toISOString().slice(0, 7);

    if (options.perMinuteLimit) {
      const minuteCheck = this.checkSlidingWindow(
        `prov:${options.provider}:min`,
        options.perMinuteLimit,
        60_000
      );
      if (!minuteCheck.allowed) {
        throw new AppApiError({
          statusCode: 429,
          code: 'RATE_LIMITED',
          source: options.provider,
          message: 'Railway data provider rate limit reached. Please retry shortly.',
          retryAfterSeconds: minuteCheck.retryAfterSeconds,
        });
      }
    }

    if (options.dailyLimit) {
      const dayCheck = this.checkFixedQuota(
        `prov:${options.provider}:day`,
        dayKey,
        options.dailyLimit
      );
      if (!dayCheck.allowed) {
        throw new AppApiError({
          statusCode: 429,
          code: 'RATE_LIMITED',
          source: options.provider,
          message: 'Daily railway API quota guard reached to protect your free-tier allowance.',
        });
      }
    }

    if (options.monthlyLimit) {
      const monthCheck = this.checkFixedQuota(
        `prov:${options.provider}:month`,
        monthKey,
        options.monthlyLimit
      );
      if (!monthCheck.allowed) {
        throw new AppApiError({
          statusCode: 429,
          code: 'RATE_LIMITED',
          source: options.provider,
          message: 'Monthly railway API quota guard reached to protect your free-tier allowance.',
        });
      }
    }
  }
}

export const sharedRateLimiter = new RateLimiter();
