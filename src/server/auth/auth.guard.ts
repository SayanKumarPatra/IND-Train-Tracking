import { getAdminAuth, isFirebaseAdminConfigured } from '../firebase/admin.ts';
import { AppApiError } from '../utils/errors.ts';
import { serverLogger } from '../utils/logger.ts';

export interface VerifiedAuthUser {
  uid: string;
  isAnonymous: boolean;
  email: string | null;
}

/**
 * Extracts a Bearer ID token strictly from the Authorization header.
 * Never accepts a raw `uid` from query params, route params, or request body.
 */
export function extractBearerToken(
  authorizationHeader: string | string[] | undefined
): string | null {
  const raw = Array.isArray(authorizationHeader)
    ? authorizationHeader[0]
    : authorizationHeader;
  if (!raw || typeof raw !== 'string') return null;
  const match = raw.match(/^Bearer\s+([A-Za-z0-9\-_.]+)$/);
  return match ? match[1] : null;
}

/**
 * Verifies a Firebase Auth ID token server-side using Firebase Admin SDK.
 *
 * SECURITY:
 * - Firestore Admin SDK bypasses Firestore Security Rules, so EVERY user-scoped
 *   API route MUST call this helper and enforce ownership using ONLY the
 *   returned verified `user.uid`.
 * - Fails closed when token is missing, invalid, expired, revoked, or when
 *   Firebase Admin credentials are not configured yet.
 */
export async function requireAuthenticatedUser(
  authorizationHeader: string | string[] | undefined
): Promise<VerifiedAuthUser> {
  const token = extractBearerToken(authorizationHeader);
  if (!token) {
    throw new AppApiError({
      statusCode: 401,
      code: 'AUTH_REQUIRED',
      message: 'A valid Firebase Bearer ID token is required.',
    });
  }

  if (!isFirebaseAdminConfigured()) {
    throw new AppApiError({
      statusCode: 503,
      code: 'CREDENTIALS_MISSING',
      message:
        'Firebase Admin SDK credentials are not configured on the server yet.',
    });
  }

  try {
    // checkRevoked = true rejects tokens from revoked/disabled sessions
    const decoded = await getAdminAuth().verifyIdToken(token, true);
    const signInProvider = decoded.firebase?.sign_in_provider;

    return {
      uid: decoded.uid,
      isAnonymous: signInProvider === 'anonymous',
      email: typeof decoded.email === 'string' ? decoded.email : null,
    };
  } catch (err) {
    if (err instanceof AppApiError) throw err;
    serverLogger.warn('firebase_token_verification_failed', {
      error: err instanceof Error ? err.name : 'unknown',
    });
    throw new AppApiError({
      statusCode: 401,
      code: 'AUTH_INVALID',
      message: 'Authentication token is invalid or expired. Please sign in again.',
    });
  }
}
