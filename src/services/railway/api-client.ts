import { APP_CONFIG } from '@/src/config/app.config';

export interface BackendApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    retryAfterSeconds?: number;
  };
  meta?: {
    source: 'railradar' | 'qrail' | 'none';
    status: 'LIVE_REPORTED' | 'SCHEDULED' | 'ESTIMATED' | 'CACHED' | 'UNAVAILABLE' | 'SIMULATED';
    lastUpdatedAt: string | null;
    cached: boolean;
    stale?: boolean;
  };
}

interface ClientCacheEntry {
  expiresAt: number;
  payload: unknown;
}

const clientCache = new Map<string, ClientCacheEntry>();

function buildUrl(path: string): string {
  const base = APP_CONFIG.api.baseUrl.replace(/\/+$/, '');
  return `${base}${path}`;
}

/**
 * Lightweight client-side helper to call our server-side /api/* proxy routes.
 * Includes short client TTL caching (never used for PNR) to conserve RailRadar
 * free-tier monthly quota during tab/page navigation.
 */
export async function fetchBackendApi<T>(
  path: string,
  options?: {
    method?: 'GET' | 'POST';
    body?: unknown;
    cacheTtlMs?: number;
  }
): Promise<BackendApiEnvelope<T> | null> {
  const method = options?.method ?? 'GET';
  const cacheTtlMs = method === 'GET' ? (options?.cacheTtlMs ?? 0) : 0;
  const cacheKey = `${method}:${path}`;

  if (cacheTtlMs > 0) {
    const hit = clientCache.get(cacheKey);
    if (hit && Date.now() < hit.expiresAt) {
      return hit.payload as BackendApiEnvelope<T>;
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(buildUrl(path), {
      method,
      headers: {
        Accept: 'application/json',
        ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
      },
      body: method === 'POST' && options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timer);

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }

    const json = (await res.json()) as BackendApiEnvelope<T>;
    if (!res.ok || !json?.success || json.data === undefined) {
      return null;
    }

    if (cacheTtlMs > 0) {
      clientCache.set(cacheKey, {
        expiresAt: Date.now() + cacheTtlMs,
        payload: json,
      });
    }
    return json;
  } catch {
    return null;
  }
}
