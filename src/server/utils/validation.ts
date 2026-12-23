import { z } from 'zod';
import { AppApiError } from './errors.ts';

export const trainNumberSchema = z
  .string()
  .trim()
  .regex(/^\d{5}$/, 'Train number must be exactly 5 digits.');

export const stationCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{1,6}$/, 'Station code must be 1 to 6 uppercase letters or digits.');

export const pnrSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, 'PNR must be exactly 10 digits.');

export const isoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.')
  .refine((val) => {
    const parsed = new Date(`${val}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(val);
  }, 'Date must be a valid calendar date.');

export const travelClassSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^(1A|2A|3A|3E|CC|EC|SL|2S|FC|EA|EV)$/, 'Invalid Indian Railways travel class code.');

export const quotaSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^(GN|TQ|PT|LD|SS|DF|FT|DP|YU|PH)$/, 'Invalid Indian Railways quota code.');

export const windowHoursSchema = z.coerce
  .number()
  .int()
  .min(1)
  .max(12)
  .default(4);

export function parseTrainNumber(raw: unknown): string {
  const result = trainNumberSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_TRAIN_NUMBER',
      message: 'Please provide a valid 5-digit Indian Railways train number.',
    });
  }
  return result.data;
}

export function parseStationCode(raw: unknown, label = 'station code'): string {
  const result = stationCodeSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_STATION_CODE',
      message: `Please provide a valid ${label} (e.g., NDLS, HWH, MMCT).`,
    });
  }
  return result.data;
}

export function parsePNR(raw: unknown): string {
  const result = pnrSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_PNR',
      message: 'Please provide a valid 10-digit PNR number.',
    });
  }
  return result.data;
}

export function parseOptionalDate(raw: unknown): string | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const result = isoDateSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_QUERY',
      message: 'Journey date must be a valid YYYY-MM-DD date.',
    });
  }
  return result.data;
}

export function parseRequiredDate(raw: unknown): string {
  const result = isoDateSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_QUERY',
      message: 'A valid journey date (YYYY-MM-DD) is required.',
    });
  }
  return result.data;
}

export function parseTravelClass(raw: unknown): string {
  const result = travelClassSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_QUERY',
      message: 'Please provide a valid class code (e.g., 1A, 2A, 3A, 3E, CC, EC, SL, 2S).',
    });
  }
  return result.data;
}

export function parseQuota(raw: unknown): string {
  if (raw === undefined || raw === null || raw === '') return 'GN';
  const result = quotaSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_QUERY',
      message: 'Please provide a valid quota code (e.g., GN, TQ, PT, LD, SS).',
    });
  }
  return result.data;
}

export function parseWindowHours(raw: unknown): number {
  if (raw === undefined || raw === null || raw === '') return 4;
  const result = windowHoursSchema.safeParse(raw);
  if (!result.success) {
    throw new AppApiError({
      statusCode: 400,
      code: 'INVALID_QUERY',
      message: 'Window hours must be an integer between 1 and 12.',
    });
  }
  return result.data;
}

export function maskPnr(pnr: string): string {
  if (pnr.length !== 10) return '**********';
  return `${pnr.slice(0, 2)}XXXXXX${pnr.slice(8)}`;
}

/**
 * Validates that a reported timestamp is parseable ISO/epoch and checks staleness.
 */
export function evaluateTimestampFreshness(
  rawTimestamp: unknown,
  staleAfterMinutes: number
): { iso: string | null; stale: boolean } {
  if (typeof rawTimestamp !== 'string' && typeof rawTimestamp !== 'number') {
    return { iso: null, stale: true };
  }
  const parsed = new Date(rawTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return { iso: null, stale: true };
  }
  const ageMs = Date.now() - parsed.getTime();
  // Future timestamps far ahead or older than threshold are flagged stale
  const stale = ageMs > staleAfterMinutes * 60_000 || ageMs < -5 * 60_000;
  return { iso: parsed.toISOString(), stale };
}
