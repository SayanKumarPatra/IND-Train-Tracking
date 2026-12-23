import type { ApiPlaceholderResponse } from '@/src/types/railway';

/**
 * Planned backend API route contract for IND Train Tracking.
 * These routes are documented as 501 Not Implemented placeholders for Phase 2
 * (Next.js App Router /api/* route handlers or Express server proxy routes).
 */
export const FUTURE_API_ROUTE_SPECS: ApiPlaceholderResponse[] = [
  {
    endpoint: '/api/train/search',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Forward search query to verified railway API provider server-side with caching.',
  },
  {
    endpoint: '/api/train/live',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Fetch live reported running status; label confidence as LIVE_REPORTED or ESTIMATED.',
  },
  {
    endpoint: '/api/train/route',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Return ordered route stops and station polyline coordinates.',
  },
  {
    endpoint: '/api/train/schedule',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Return full timetable, running days, and coach composition.',
  },
  {
    endpoint: '/api/station/search',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Autocomplete Indian railway stations by code or name.',
  },
  {
    endpoint: '/api/station/board',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Fetch arriving and departing trains for a station code.',
  },
  {
    endpoint: '/api/train/between',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Query trains operating between two station codes on a given date.',
  },
  {
    endpoint: '/api/pnr',
    status: 501,
    message: 'Not implemented in frontend demo phase.',
    todo: 'Proxy PNR lookup without logging or caching private passenger data.',
  },
];
