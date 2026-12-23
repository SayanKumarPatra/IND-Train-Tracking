import { getServerEnv } from '../config/env.ts';
import { AppApiError } from '../utils/errors.ts';
import type {
  EndpointCapability,
  NormalizedBetweenStationsItem,
  NormalizedDelayReportData,
  NormalizedFareData,
  NormalizedLiveTrainData,
  NormalizedPNRData,
  NormalizedSeatAvailabilityData,
  NormalizedStationBoardData,
  NormalizedTrainScheduleData,
} from '../types/api.types.ts';
import type { AdapterResult, RailwayProviderAdapter } from './provider.types.ts';

/**
 * Qrail capability matrix reflecting current FREE plan restrictions.
 *
 * IMPORTANT:
 * - Pro/Business endpoints are strictly blocked on the Free plan.
 * - Unverified endpoint paths or request schemas are intentionally NOT guessed
 *   or executed so zero Qrail points are wasted.
 */
export const QRAIL_CAPABILITIES: readonly EndpointCapability[] = [
  {
    service: 'schedule',
    provider: 'qrail',
    method: 'POST',
    path: '/v1/trains/details',
    verificationState: 'UNVERIFIED_SCHEMA',
    requiresPaidPlan: false,
    planLabel: 'Free plan (100 req/day) — v1 vs v3/v4 path unverified',
    notes: 'Body example { "train": 12393 }. Confirm response schema before enabling.',
  },
  {
    service: 'pnr_status',
    provider: 'qrail',
    method: 'POST',
    path: '/v1/trains/pnr/status',
    verificationState: 'UNVERIFIED_SCHEMA',
    requiresPaidPlan: false,
    planLabel: 'Free plan — request schema unverified',
    notes: 'Reviewed doc example uses field "train"; correct PNR payload schema is unverified.',
  },
  {
    service: 'between_stations',
    provider: 'qrail',
    method: 'POST',
    path: '(unverified)',
    verificationState: 'UNVERIFIED_ENDPOINT',
    requiresPaidPlan: false,
    planLabel: 'Free plan feature — exact endpoint unverified',
    notes: 'Not wired until official endpoint path and request body are confirmed.',
  },
  {
    service: 'live_status',
    provider: 'qrail',
    method: 'GET',
    path: '(Pro plan required)',
    verificationState: 'PLAN_RESTRICTED_PAID',
    requiresPaidPlan: true,
    planLabel: 'Pro plan only (₹1,999/year)',
    notes: 'Blocked on Free plan. Do not call or substitute Train Details for Live Status.',
  },
  {
    service: 'station_board',
    provider: 'qrail',
    method: 'GET',
    path: '(Pro plan required)',
    verificationState: 'PLAN_RESTRICTED_PAID',
    requiresPaidPlan: true,
    planLabel: 'Pro plan only (₹1,999/year)',
    notes: 'Blocked on Free plan.',
  },
  {
    service: 'seat_availability',
    provider: 'qrail',
    method: 'GET',
    path: '(Business plan required)',
    verificationState: 'PLAN_RESTRICTED_PAID',
    requiresPaidPlan: true,
    planLabel: 'Business plan only (₹4,999/year)',
    notes: 'Blocked on Free plan.',
  },
  {
    service: 'fare_info',
    provider: 'qrail',
    method: 'GET',
    path: '(Business plan required)',
    verificationState: 'PLAN_RESTRICTED_PAID',
    requiresPaidPlan: true,
    planLabel: 'Business plan only (₹4,999/year)',
    notes: 'Blocked on Free plan.',
  },
  {
    service: 'delay_report',
    provider: 'qrail',
    method: 'GET',
    path: '(not documented)',
    verificationState: 'UNVERIFIED_ENDPOINT',
    requiresPaidPlan: true,
    planLabel: 'Not available on Free plan',
    notes: 'No verified Free-plan delay report endpoint.',
  },
];

function blockedByPlan(planNote: string): never {
  throw new AppApiError({
    statusCode: 501,
    code: 'PLAN_RESTRICTED',
    source: 'qrail',
    verificationState: 'PLAN_RESTRICTED_PAID',
    planNote,
    message: `This service is unavailable on the Qrail Free plan (${planNote}).`,
  });
}

function unverifiedSchemaError(message: string, state: 'UNVERIFIED_ENDPOINT' | 'UNVERIFIED_SCHEMA'): never {
  throw new AppApiError({
    statusCode: 501,
    code: 'UNVERIFIED_ENDPOINT',
    source: 'qrail',
    verificationState: state,
    message,
  });
}

/**
 * Secondary adapter placeholder — strictly prevents unverified calls and
 * Pro/Business plan usage on the Free plan. Will only execute calls in Phase 4
 * once the exact schemas are verified against Qrail's active documentation.
 */
export class QrailAdapter implements RailwayProviderAdapter {
  public readonly id = 'qrail' as const;
  public readonly capabilities = QRAIL_CAPABILITIES;

  isConfigured(): boolean {
    return Boolean(getServerEnv().qrailApiKey);
  }

  async getLiveTrainStatus(_trainNumber: string, _date?: string): Promise<AdapterResult<NormalizedLiveTrainData>> {
    blockedByPlan('Running Status requires Qrail Pro plan (₹1,999/year)');
  }

  async getTrainSchedule(_trainNumber: string): Promise<AdapterResult<NormalizedTrainScheduleData>> {
    unverifiedSchemaError(
      'Qrail Train Details endpoint (POST /v1/trains/details vs v3/v4) requires schema verification before fallback use.',
      'UNVERIFIED_SCHEMA'
    );
  }

  async getTrainsBetweenStations(
    _fromCode: string,
    _toCode: string
  ): Promise<AdapterResult<NormalizedBetweenStationsItem[]>> {
    unverifiedSchemaError(
      'Qrail Trains Between Stations endpoint path is not yet verified against official documentation.',
      'UNVERIFIED_ENDPOINT'
    );
  }

  async getDelayReport(_trainNumber: string): Promise<AdapterResult<NormalizedDelayReportData>> {
    blockedByPlan('Delay Report is not documented on Qrail Free plan');
  }

  async getPNRStatus(_pnr: string): Promise<AdapterResult<NormalizedPNRData>> {
    unverifiedSchemaError(
      'Qrail PNR Status request schema is unverified (example uses field "train"). Held until verified.',
      'UNVERIFIED_SCHEMA'
    );
  }

  async getStationBoard(_stationCode: string): Promise<AdapterResult<NormalizedStationBoardData>> {
    blockedByPlan('Live Station Board requires Qrail Pro plan (₹1,999/year)');
  }

  async getSeatAvailability(): Promise<AdapterResult<NormalizedSeatAvailabilityData>> {
    blockedByPlan('Seat Availability requires Qrail Business plan (₹4,999/year)');
  }

  async getFareInfo(): Promise<AdapterResult<NormalizedFareData>> {
    blockedByPlan('Fare Information requires Qrail Business plan (₹4,999/year)');
  }
}

export const qrailAdapter = new QrailAdapter();
