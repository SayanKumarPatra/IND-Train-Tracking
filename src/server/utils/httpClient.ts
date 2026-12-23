import { getServerEnv } from '../config/env.ts';
import { AppApiError } from './errors.ts';
import { serverLogger } from './logger.ts';
import type { ProviderId } from '../types/api.types.ts';

const RETRYABLE_STATUS_CODES = new Set([429, 502, 503, 504]);
const MAX_RESPONSE_BYTES = 1_500_000; // 1.5 MB safety cap

export interface ProviderFetchOptions {
  provider: Exclude<ProviderId, 'none'>;
  url: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  maxRetries?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return RETRYABLE_STATUS_CODES.has(status);
}

/**
 * Hardened HTTP client for upstream railway API providers.
 *
 * SAFETY GUARD:
 * Checks `RAILWAY_API_LIVE_CALLS_ENABLED` before ANY outbound network call.
 * During Phase 2/3 setup, this flag defaults to false so zero RailRadar requests
 * or Qrail points can be consumed accidentally.
 */
export async function providerFetchJson<T = unknown>(
  options: ProviderFetchOptions
): Promise<T> {
  const env = getServerEnv();

  if (!env.railwayLiveCallsEnabled) {
    throw new AppApiError({
      statusCode: 503,
      code: 'LIVE_CALLS_DISABLED',
      source: options.provider,
      message:
        'Live railway API calls are currently disabled (safe setup mode). No provider quota was used.',
    });
  }

  const parsed = new URL(options.url);
  if (parsed.protocol !== 'https:') {
    throw new AppApiError({
      statusCode: 500,
      code: 'PROVIDER_ERROR',
      source: options.provider,
      message: 'Blocked non-HTTPS upstream provider request.',
    });
  }

  const timeoutMs = options.timeoutMs ?? env.requestTimeoutMs;
  const maxRetries = Math.min(options.maxRetries ?? 1, 2);
  const method = options.method ?? 'GET';

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(options.url, {
        method,
        headers: {
          Accept: 'application/json',
          ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
          ...options.headers,
        },
        body: method === 'POST' && options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new AppApiError({
            statusCode: 502,
            code: response.status === 403 ? 'PLAN_RESTRICTED' : 'CREDENTIALS_MISSING',
            source: options.provider,
            message:
              response.status === 403
                ? 'This endpoint is not accessible under the current provider subscription plan.'
                : 'Provider authentication failed. Verify server-side API credentials.',
          });
        }

        if (response.status === 429) {
          const retryHeader = Number.parseInt(response.headers.get('retry-after') ?? '', 10);
          const retryAfterSeconds = Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : 60;
          throw new AppApiError({
            statusCode: 429,
            code: 'RATE_LIMITED',
            source: options.provider,
            message: 'Railway provider rate limit exceeded. Please retry later.',
            retryAfterSeconds,
          });
        }

        if (isRetryableStatus(response.status) && attempt < maxRetries) {
          const backoffMs = 300 * Math.pow(2, attempt) + Math.floor(Math.random() * 120);
          serverLogger.warn('provider_retry', {
            provider: options.provider,
            status: response.status,
            attempt: attempt + 1,
          });
          await sleep(backoffMs);
          continue;
        }

        throw new AppApiError({
          statusCode: 502,
          code: 'PROVIDER_ERROR',
          source: options.provider,
          message: `Railway provider returned an error (HTTP ${response.status}).`,
        });
      }

      const contentLength = Number.parseInt(response.headers.get('content-length') ?? '', 10);
      if (Number.isFinite(contentLength) && contentLength > MAX_RESPONSE_BYTES) {
        throw new AppApiError({
          statusCode: 502,
          code: 'PROVIDER_ERROR',
          source: options.provider,
          message: 'Upstream railway response exceeded size limit.',
        });
      }

      const text = await response.text();
      if (!text.trim()) {
        throw new AppApiError({
          statusCode: 502,
          code: 'EMPTY_RESPONSE',
          source: options.provider,
          message: 'Railway provider returned an empty response.',
        });
      }

      if (text.length > MAX_RESPONSE_BYTES) {
        throw new AppApiError({
          statusCode: 502,
          code: 'PROVIDER_ERROR',
          source: options.provider,
          message: 'Upstream railway response exceeded size limit.',
        });
      }

      return JSON.parse(text) as T;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;

      if (err instanceof AppApiError) {
        throw err;
      }

      if (err instanceof Error && err.name === 'AbortError') {
        if (attempt < maxRetries) {
          await sleep(250 * Math.pow(2, attempt));
          continue;
        }
        throw new AppApiError({
          statusCode: 504,
          code: 'PROVIDER_TIMEOUT',
          source: options.provider,
          message: 'Railway provider request timed out. Please try again.',
        });
      }

      if (attempt < maxRetries) {
        await sleep(250 * Math.pow(2, attempt));
        continue;
      }
    }
  }

  serverLogger.error('provider_network_failure', {
    provider: options.provider,
    error: lastError instanceof Error ? lastError : 'unknown',
  });

  throw new AppApiError({
    statusCode: 502,
    code: 'NETWORK_ERROR',
    source: options.provider,
    message: 'Unable to reach railway data provider right now.',
  });
}
