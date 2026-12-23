import type {
  ApiErrorCode,
  ApiErrorResponse,
  ApiMeta,
  EndpointVerificationState,
  ProviderId,
} from '../types/api.types.ts';

export class AppApiError extends Error {
  public readonly statusCode: number;
  public readonly code: ApiErrorCode;
  public readonly source: ProviderId;
  public readonly retryAfterSeconds?: number;
  public readonly verificationState?: EndpointVerificationState;
  public readonly planNote?: string;

  constructor(options: {
    statusCode: number;
    code: ApiErrorCode;
    message: string;
    source?: ProviderId;
    retryAfterSeconds?: number;
    verificationState?: EndpointVerificationState;
    planNote?: string;
  }) {
    super(options.message);
    this.name = 'AppApiError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.source = options.source ?? 'none';
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.verificationState = options.verificationState;
    this.planNote = options.planNote;
  }
}

/**
 * Converts any thrown value into a safe, normalized JSON error response.
 * Never exposes stack traces, API keys, private keys, or raw upstream bodies.
 */
export function toErrorResponse(err: unknown): {
  statusCode: number;
  body: ApiErrorResponse;
} {
  if (err instanceof AppApiError) {
    const meta: ApiMeta = {
      source: err.source,
      status: 'UNAVAILABLE',
      lastUpdatedAt: null,
      cached: false,
      ...(err.verificationState ? { verificationState: err.verificationState } : {}),
      ...(err.planNote ? { planNote: err.planNote } : {}),
    };

    return {
      statusCode: err.statusCode,
      body: {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.retryAfterSeconds !== undefined
            ? { retryAfterSeconds: err.retryAfterSeconds }
            : {}),
        },
        meta,
      },
    };
  }

  return {
    statusCode: 500,
    body: {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected server error occurred. Please try again later.',
      },
      meta: {
        source: 'none',
        status: 'UNAVAILABLE',
        lastUpdatedAt: null,
        cached: false,
      },
    },
  };
}
