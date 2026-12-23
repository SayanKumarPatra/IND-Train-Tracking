import { getServerEnv } from '../config/env.ts';
import { AppApiError, toErrorResponse } from '../utils/errors.ts';
import { sharedRateLimiter } from '../utils/rateLimiter.ts';

export interface NodeLikeRequest {
  method?: string;
  query?: Record<string, unknown>;
  params?: Record<string, unknown>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

export interface NodeLikeResponse {
  status(code: number): NodeLikeResponse;
  setHeader(name: string, value: string): unknown;
  json(payload: unknown): unknown;
}

export function getClientKey(req: NodeLikeRequest): string {
  const fwd = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function readParam(req: NodeLikeRequest, name: string): string | undefined {
  const fromParams = req.params?.[name];
  if (typeof fromParams === 'string') return fromParams;
  const fromQuery = req.query?.[name];
  if (typeof fromQuery === 'string') return fromQuery;
  if (Array.isArray(fromQuery) && typeof fromQuery[0] === 'string') return fromQuery[0];
  return undefined;
}

export function readQuery(req: NodeLikeRequest, name: string): string | undefined {
  const value = req.query?.[name];
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  return undefined;
}

export function readJsonBody(req: NodeLikeRequest): Record<string, unknown> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      const parsed = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      throw new AppApiError({
        statusCode: 400,
        code: 'INVALID_QUERY',
        message: 'Request body must be valid JSON.',
      });
    }
  }
  return {};
}

interface HandleApiOptions {
  allowedMethods: Array<'GET' | 'POST' | 'PUT' | 'DELETE'>;
  cacheControl?: string;
  skipRateLimit?: boolean;
}

/**
 * Shared request runner used by both Vercel Serverless API routes (/api/*)
 * and the local Express server (server.ts).
 */
export async function handleApiRequest(
  req: NodeLikeRequest,
  res: NodeLikeResponse,
  options: HandleApiOptions,
  action: () => Promise<unknown>
): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', options.cacheControl ?? 'no-store');

  try {
    const method = (req.method || 'GET').toUpperCase();
    if (!options.allowedMethods.includes(method as 'GET' | 'POST' | 'PUT' | 'DELETE')) {
      res.setHeader('Allow', options.allowedMethods.join(', '));
      throw new AppApiError({
        statusCode: 405,
        code: 'METHOD_NOT_ALLOWED',
        message: `HTTP method ${method} is not allowed on this route.`,
      });
    }

    if (!options.skipRateLimit) {
      const env = getServerEnv();
      sharedRateLimiter.enforceInboundLimit(
        getClientKey(req),
        env.inboundRateLimitPerMinute
      );
    }

    const payload = await action();
    res.status(200).json(payload);
  } catch (err) {
    const { statusCode, body } = toErrorResponse(err);
    if (body.error.retryAfterSeconds) {
      res.setHeader('Retry-After', String(body.error.retryAfterSeconds));
    }
    res.setHeader('Cache-Control', 'no-store');
    res.status(statusCode).json(body);
  }
}
