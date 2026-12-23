/**
 * Server-only environment configuration loader.
 *
 * SECURITY:
 * - Never import this file from browser/client components.
 * - Never log or serialize raw secret values.
 * - Missing secrets fail safely instead of generating fake credentials.
 */

const ALLOWED_PROVIDER_HOSTS = new Set([
  'api.railradar.in',
  'railradar.in',
  'api.qrail.in',
  'qrail.in',
]);

export interface ServerEnvConfig {
  nodeEnv: string;
  /**
   * Explicit kill-switch preventing outbound calls to RailRadar/Qrail during
   * architecture/setup phases so zero free-tier requests or points are spent.
   * Must be explicitly set to "true" in Phase 4+ after user approval.
   */
  railwayLiveCallsEnabled: boolean;
  firebaseProjectId: string;
  firebaseClientEmail: string;
  firebasePrivateKey: string;
  railRadarApiKey: string;
  railRadarBaseUrl: string;
  qrailApiKey: string;
  qrailBaseUrl: string;
  requestTimeoutMs: number;
  railRadarMonthlySoftCap: number;
  railRadarPerMinuteLimit: number;
  qrailDailySoftCap: number;
  inboundRateLimitPerMinute: number;
  staleLiveThresholdMinutes: number;
}

function readString(key: string, fallback = ''): string {
  const val = process.env[key];
  return typeof val === 'string' ? val.trim() : fallback;
}

function readPositiveInt(key: string, fallback: number, min: number, max: number): number {
  const raw = readString(key);
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
}

/**
 * Validates that a configured provider base URL is HTTPS and matches an allowlisted
 * railway provider host to prevent SSRF / misdirected credential transmission.
 */
export function validateProviderBaseUrl(rawUrl: string, defaultUrl: string): string {
  const candidate = (rawUrl || defaultUrl).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') {
      return defaultUrl;
    }
    if (!ALLOWED_PROVIDER_HOSTS.has(parsed.hostname.toLowerCase())) {
      return defaultUrl;
    }
    if (parsed.username || parsed.password) {
      return defaultUrl;
    }
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return defaultUrl;
  }
}

export function getServerEnv(): ServerEnvConfig {
  const rawPrivateKey = readString('FIREBASE_PRIVATE_KEY');
  return {
    nodeEnv: readString('NODE_ENV', 'development'),
    railwayLiveCallsEnabled: readString('RAILWAY_API_LIVE_CALLS_ENABLED').toLowerCase() === 'true',
    firebaseProjectId: readString('FIREBASE_PROJECT_ID') || readString('VITE_FIREBASE_PROJECT_ID') || 'ind-train-tracking',
    firebaseClientEmail: readString('FIREBASE_CLIENT_EMAIL'),
    firebasePrivateKey: rawPrivateKey ? rawPrivateKey.replace(/\\n/g, '\n') : '',
    railRadarApiKey: readString('RAILRADAR_API_KEY'),
    railRadarBaseUrl: validateProviderBaseUrl(
      readString('RAILRADAR_BASE_URL'),
      'https://api.railradar.in/v1'
    ),
    qrailApiKey: readString('QRAIL_API_KEY'),
    qrailBaseUrl: validateProviderBaseUrl(
      readString('QRAIL_BASE_URL'),
      'https://api.qrail.in/api'
    ),
    requestTimeoutMs: readPositiveInt('RAILWAY_API_TIMEOUT_MS', 8000, 1000, 20000),
    railRadarMonthlySoftCap: readPositiveInt('RAILRADAR_MONTHLY_SOFT_CAP', 450, 1, 100000),
    railRadarPerMinuteLimit: readPositiveInt('RAILRADAR_PER_MINUTE_LIMIT', 25, 1, 1000),
    qrailDailySoftCap: readPositiveInt('QRAIL_DAILY_SOFT_CAP', 80, 1, 100000),
    inboundRateLimitPerMinute: readPositiveInt('API_RATE_LIMIT_PER_MINUTE', 40, 5, 600),
    staleLiveThresholdMinutes: readPositiveInt('STALE_LIVE_THRESHOLD_MINUTES', 15, 1, 180),
  };
}

/**
 * Safe readiness report (booleans + missing env var names ONLY — never secret values).
 */
export function getEnvReadinessReport() {
  const env = getServerEnv();
  const missingServerVars: string[] = [];
  if (!env.firebaseClientEmail) missingServerVars.push('FIREBASE_CLIENT_EMAIL');
  if (!env.firebasePrivateKey) missingServerVars.push('FIREBASE_PRIVATE_KEY');
  if (!env.railRadarApiKey) missingServerVars.push('RAILRADAR_API_KEY');
  if (!env.qrailApiKey) missingServerVars.push('QRAIL_API_KEY');

  return {
    firebaseProjectId: env.firebaseProjectId,
    firebaseAdminConfigured: Boolean(env.firebaseClientEmail && env.firebasePrivateKey),
    railRadarConfigured: Boolean(env.railRadarApiKey),
    railRadarBaseUrl: env.railRadarBaseUrl,
    qrailConfigured: Boolean(env.qrailApiKey),
    qrailBaseUrl: env.qrailBaseUrl,
    liveCallsEnabled: env.railwayLiveCallsEnabled,
    missingServerVars,
  };
}
