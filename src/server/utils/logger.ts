/**
 * Privacy-safe server logger.
 * Redacts PNR numbers, API keys, Bearer tokens, private keys, and sensitive fields
 * so secrets and passenger data never reach logs.
 */

const SENSITIVE_KEY_PATTERN =
  /pnr|passenger|authorization|api[-_]?key|secret|private[-_]?key|token|password|email|cookie/i;

const TOKEN_VALUE_PATTERNS: RegExp[] = [
  /Bearer\s+[A-Za-z0-9._\-]+/gi,
  /\brg_[A-Za-z0-9_\-]{6,}/gi,
  /\b\d{10}\b/g, // Mask 10-digit sequences (such as PNR numbers)
  /-----BEGIN [A-Z ]+PRIVATE KEY-----[\s\S]*?-----END [A-Z ]+PRIVATE KEY-----/g,
];

function redactString(value: string): string {
  let out = value;
  for (const rx of TOKEN_VALUE_PATTERNS) {
    out = out.replace(rx, '[REDACTED]');
  }
  return out;
}

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) {
    if (SENSITIVE_KEY_PATTERN.test(k)) {
      clean[k] = '[REDACTED]';
    } else if (typeof v === 'string') {
      clean[k] = redactString(v);
    } else if (typeof v === 'number' || typeof v === 'boolean' || v === null) {
      clean[k] = v;
    } else if (v instanceof Error) {
      clean[k] = redactString(v.message);
    } else {
      clean[k] = '[OMITTED]';
    }
  }
  return clean;
}

export const serverLogger = {
  info(event: string, meta?: Record<string, unknown>) {
    const safe = sanitizeMeta(meta);
    if (safe) {
      console.info(`[ind-train-api] ${redactString(event)}`, safe);
    } else {
      console.info(`[ind-train-api] ${redactString(event)}`);
    }
  },
  warn(event: string, meta?: Record<string, unknown>) {
    const safe = sanitizeMeta(meta);
    if (safe) {
      console.warn(`[ind-train-api] ${redactString(event)}`, safe);
    } else {
      console.warn(`[ind-train-api] ${redactString(event)}`);
    }
  },
  error(event: string, meta?: Record<string, unknown>) {
    const safe = sanitizeMeta(meta);
    if (safe) {
      console.error(`[ind-train-api] ${redactString(event)}`, safe);
    } else {
      console.error(`[ind-train-api] ${redactString(event)}`);
    }
  },
};
