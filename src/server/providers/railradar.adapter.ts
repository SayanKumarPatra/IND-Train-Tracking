import { getServerEnv } from '../config/env.ts';
import { AppApiError } from '../utils/errors.ts';
import { providerFetchJson } from '../utils/httpClient.ts';
import { sharedRateLimiter } from '../utils/rateLimiter.ts';
import { evaluateTimestampFreshness, maskPnr } from '../utils/validation.ts';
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
 * RailRadar endpoint verification registry.
 * Public documentation lists these endpoints under /v1, but actual Free/Hobby
 * plan access (500 req/month, 30 req/min reported) has NOT yet been live-tested.
 */
export const RAILRADAR_CAPABILITIES: readonly EndpointCapability[] = [
  {
    service: 'live_status',
    provider: 'railradar',
    method: 'GET',
    path: '/trains/{number}/live',
    verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    requiresPaidPlan: false,
    planLabel: 'Free/Hobby candidate (500 req/mo reported — unverified)',
    notes: 'Documented path /v1/trains/{number}/live with optional ?date=YYYY-MM-DD.',
  },
  {
    service: 'schedule',
    provider: 'railradar',
    method: 'GET',
    path: '/trains/{number}',
    verificationState: 'VERIFIED_LIVE',
    requiresPaidPlan: false,
    planLabel: 'Verified live (HTTP 200 on Free/Hobby plan)',
    notes: 'Verified live against /v1/trains/22436 returning data.train and data.route with coordinates.',
  },
  {
    service: 'between_stations',
    provider: 'railradar',
    method: 'GET',
    path: '/trains/between/{from}/{to}',
    verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    requiresPaidPlan: false,
    planLabel: 'Free/Hobby candidate (unverified)',
    notes: 'Documented path /v1/trains/between/{from}/{to}. Query schema to confirm in live test.',
  },
  {
    service: 'delay_report',
    provider: 'railradar',
    method: 'GET',
    path: '/trains/{number}/delay',
    verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    requiresPaidPlan: false,
    planLabel: 'Free/Hobby candidate (unverified)',
    notes: 'Documented path /v1/trains/{number}/delay.',
  },
  {
    service: 'pnr_status',
    provider: 'railradar',
    method: 'GET',
    path: '/pnr/{pnr}',
    verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    requiresPaidPlan: false,
    planLabel: 'Free/Hobby candidate (unverified)',
    notes: 'Documented path /v1/pnr/{pnr}. Never cached or logged.',
  },
  {
    service: 'station_board',
    provider: 'railradar',
    method: 'GET',
    path: '/stations/{code}/live',
    verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    requiresPaidPlan: false,
    planLabel: 'Free/Hobby candidate (unverified)',
    notes: 'Documented path /v1/stations/{code}/live.',
  },
  {
    service: 'seat_availability',
    provider: 'railradar',
    method: 'GET',
    path: '/trains/{number}/seats',
    verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    requiresPaidPlan: false,
    planLabel: 'Free/Hobby candidate (unverified)',
    notes: 'Documented path /v1/trains/{number}/seats. Exact query keys to verify in Phase 4.',
  },
  {
    service: 'fare_info',
    provider: 'railradar',
    method: 'GET',
    path: '/trains/{number}/fare',
    verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    requiresPaidPlan: false,
    planLabel: 'Free/Hobby candidate (unverified)',
    notes: 'Documented path /v1/trains/{number}/fare. Exact query keys to verify in Phase 4.',
  },
];

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function unwrapData(raw: unknown): JsonRecord {
  const root = asRecord(raw);
  if (!root) return {};
  const nested = asRecord(root.data);
  return nested ?? root;
}

function pickString(obj: JsonRecord, keys: string[]): string | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return null;
}

function pickNumber(obj: JsonRecord, keys: string[]): number | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() !== '') {
      const parsed = Number(v);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

function assertNotEmpty(data: unknown, hasContent: boolean): void {
  if (!data || !hasContent) {
    throw new AppApiError({
      statusCode: 502,
      code: 'EMPTY_RESPONSE',
      source: 'railradar',
      message: 'RailRadar returned no usable railway data for this request.',
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
    });
  }
}

export class RailRadarAdapter implements RailwayProviderAdapter {
  public readonly id = 'railradar' as const;
  public readonly capabilities = RAILRADAR_CAPABILITIES;

  isConfigured(): boolean {
    return Boolean(getServerEnv().railRadarApiKey);
  }

  private getRequestContext(): { baseUrl: string; headers: Record<string, string>; staleMinutes: number } {
    const env = getServerEnv();
    if (!env.railRadarApiKey) {
      throw new AppApiError({
        statusCode: 503,
        code: 'CREDENTIALS_MISSING',
        source: 'railradar',
        message: 'RailRadar API key is not configured on the server yet.',
        verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      });
    }
    sharedRateLimiter.enforceProviderBudget({
      provider: 'railradar',
      perMinuteLimit: env.railRadarPerMinuteLimit,
      monthlyLimit: env.railRadarMonthlySoftCap,
    });
    return {
      baseUrl: env.railRadarBaseUrl,
      headers: { Authorization: `Bearer ${env.railRadarApiKey}` },
      staleMinutes: env.staleLiveThresholdMinutes,
    };
  }

  private async getJson(path: string, params?: Record<string, string | undefined>): Promise<unknown> {
    const ctx = this.getRequestContext();
    const url = new URL(`${ctx.baseUrl}${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== '') url.searchParams.set(k, v);
      }
    }
    return providerFetchJson({
      provider: 'railradar',
      url: url.toString(),
      method: 'GET',
      headers: ctx.headers,
    });
  }

  async getLiveTrainStatus(
    trainNumber: string,
    date?: string
  ): Promise<AdapterResult<NormalizedLiveTrainData>> {
    const { staleMinutes } = this.getStaleConfig();
    const raw = await this.getJson(`/trains/${encodeURIComponent(trainNumber)}/live`, { date });
    const d = unwrapData(raw);
    const trainObj = asRecord(d.train) ?? d;
    const current = asRecord(d.currentStation) ?? asRecord(d.currentLocation) ?? {};
    const next = asRecord(d.nextStation) ?? {};

    const reportedRaw =
      d.lastUpdated ?? d.updatedAt ?? d.reportedAt ?? d.timestamp ?? current.reportedAt;
    const freshness = evaluateTimestampFreshness(reportedRaw, staleMinutes);

    const normalized: NormalizedLiveTrainData = {
      trainNumber: pickString(trainObj, ['number', 'trainNumber']) ?? trainNumber,
      trainName: pickString(trainObj, ['name', 'trainName']),
      currentStationCode: pickString(current, ['code', 'stationCode']) ?? pickString(d, ['currentStationCode']),
      currentStationName: pickString(current, ['name', 'stationName']) ?? pickString(d, ['currentStationName']),
      nextStationCode: pickString(next, ['code', 'stationCode']) ?? pickString(d, ['nextStationCode']),
      nextStationName: pickString(next, ['name', 'stationName']) ?? pickString(d, ['nextStationName']),
      delayMinutes: pickNumber(d, ['delayMinutes', 'delay', 'delayInMinutes']),
      latitude: pickNumber(current, ['lat', 'latitude']) ?? pickNumber(d, ['lat', 'latitude']),
      longitude: pickNumber(current, ['lng', 'lon', 'longitude']) ?? pickNumber(d, ['lng', 'lon', 'longitude']),
      speedKmh: pickNumber(d, ['speedKmh', 'speed']),
      reportedAt: freshness.iso,
      journeyDate: pickString(d, ['journeyDate', 'startDate', 'date']) ?? date ?? null,
      rawStatusText: pickString(d, ['status', 'statusMessage', 'message']),
    };

    const hasSignal = Boolean(
      normalized.currentStationCode ||
        normalized.nextStationCode ||
        normalized.delayMinutes !== null ||
        (normalized.latitude !== null && normalized.longitude !== null)
    );
    assertNotEmpty(d, hasSignal);

    // Do NOT blindly trust provider flags like isLive/trackingMode.
    // Only mark LIVE_REPORTED when a valid, fresh timestamp is present.
    const status = freshness.iso && !freshness.stale ? 'LIVE_REPORTED' : 'ESTIMATED';

    return {
      source: 'railradar',
      status,
      lastUpdatedAt: freshness.iso,
      stale: freshness.stale,
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      planNote: 'RailRadar Free/Hobby access must be confirmed in Phase 4.',
      data: normalized,
    };
  }

  async getTrainSchedule(
    trainNumber: string,
    haltsOnly?: boolean
  ): Promise<AdapterResult<NormalizedTrainScheduleData>> {
    const raw = await this.getJson(`/trains/${encodeURIComponent(trainNumber)}`, {
      haltsOnly: haltsOnly ? 'true' : undefined,
    });
    const d = unwrapData(raw);
    const trainObj = asRecord(d.train) ?? d;
    const stopsRaw = Array.isArray(d.route)
      ? d.route
      : Array.isArray(d.schedule)
        ? d.schedule
        : Array.isArray(d.stops)
          ? d.stops
          : [];

    const stops = stopsRaw
      .map((item, idx) => {
        const s = asRecord(item);
        const stn = asRecord(s?.station) ?? s;
        if (!s || !stn) return null;
        const code = pickString(stn, ['code', 'stationCode']);
        if (!code) return null;
        return {
          stopNumber: pickNumber(s, ['stopNumber', 'sequence', 'seq']) ?? idx + 1,
          stationCode: code,
          stationName: pickString(stn, ['name', 'stationName']),
          arrivalTime: pickString(s, ['arrival', 'arrivalTime', 'scheduledArrival']),
          departureTime: pickString(s, ['departure', 'departureTime', 'scheduledDeparture']),
          haltMinutes: pickNumber(s, ['halt', 'haltMinutes']),
          distanceKm: pickNumber(s, ['distance', 'distanceKm']),
          day: pickNumber(s, ['day', 'departureDay', 'arrivalDay']),
          platform: pickString(s, ['platform']),
          isHalt: typeof s.isHalt === 'boolean' ? s.isHalt : null,
          latitude: pickNumber(stn, ['lat', 'latitude']),
          longitude: pickNumber(stn, ['lng', 'lon', 'longitude']),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    assertNotEmpty(d, stops.length > 0);

    const runningDaysRaw = trainObj.runningDays ?? trainObj.days ?? d.runningDays ?? d.days;
    const runningDays = Array.isArray(runningDaysRaw)
      ? runningDaysRaw.filter((x): x is string => typeof x === 'string')
      : [];

    const firstCoachStop = stopsRaw.find((item) => {
      const rec = asRecord(item);
      return typeof rec?.coachPosition === 'string' && rec.coachPosition.trim().length > 0;
    });
    const firstCoachPosition = firstCoachStop
      ? pickString(asRecord(firstCoachStop) ?? {}, ['coachPosition'])
      : null;

    const haltStops = stops.filter((s) => s.isHalt !== false);
    const coachPosition = firstCoachPosition
      ? firstCoachPosition
          .split('-')
          .map((c) => c.trim())
          .filter(Boolean)
      : undefined;

    return {
      source: 'railradar',
      status: 'SCHEDULED',
      lastUpdatedAt: new Date().toISOString(),
      verificationState: 'VERIFIED_LIVE',
      data: {
        trainNumber: pickString(trainObj, ['number', 'trainNumber']) ?? trainNumber,
        trainName: pickString(trainObj, ['name', 'trainName']),
        sourceCode:
          pickString(trainObj, ['sourceCode', 'fromStationCode']) ??
          haltStops[0]?.stationCode ??
          stops[0]?.stationCode ??
          null,
        destinationCode:
          pickString(trainObj, ['destinationCode', 'toStationCode']) ??
          haltStops[haltStops.length - 1]?.stationCode ??
          stops[stops.length - 1]?.stationCode ??
          null,
        runningDays,
        ...(coachPosition ? { coachPosition } : {}),
        stops,
      },
    };
  }

  async getTrainsBetweenStations(
    fromCode: string,
    toCode: string,
    date?: string
  ): Promise<AdapterResult<NormalizedBetweenStationsItem[]>> {
    const raw = await this.getJson(
      `/trains/between/${encodeURIComponent(fromCode)}/${encodeURIComponent(toCode)}`,
      { date }
    );
    const d = unwrapData(raw);
    const listRaw = Array.isArray(raw)
      ? raw
      : Array.isArray(d.trains)
        ? d.trains
        : Array.isArray(d.data)
          ? d.data
          : [];

    const items: NormalizedBetweenStationsItem[] = listRaw
      .map((entry) => {
        const rec = asRecord(entry);
        if (!rec) return null;
        const number = pickString(rec, ['number', 'trainNumber']);
        if (!number) return null;
        const days = rec.runningDays;
        return {
          trainNumber: number,
          trainName: pickString(rec, ['name', 'trainName']),
          fromCode,
          toCode,
          departureTime: pickString(rec, ['departure', 'departureTime', 'fromTime']),
          arrivalTime: pickString(rec, ['arrival', 'arrivalTime', 'toTime']),
          duration: pickString(rec, ['duration', 'travelTime']),
          distanceKm: pickNumber(rec, ['distance', 'distanceKm']),
          runningDays: Array.isArray(days) ? days.filter((x): x is string => typeof x === 'string') : [],
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    assertNotEmpty(d, items.length > 0);

    return {
      source: 'railradar',
      status: 'SCHEDULED',
      lastUpdatedAt: new Date().toISOString(),
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      data: items,
    };
  }

  async getDelayReport(trainNumber: string): Promise<AdapterResult<NormalizedDelayReportData>> {
    const raw = await this.getJson(`/trains/${encodeURIComponent(trainNumber)}/delay`);
    const d = unwrapData(raw);
    const stopsRaw = Array.isArray(d.stops) ? d.stops : Array.isArray(d.stations) ? d.stations : [];

    const stops = stopsRaw
      .map((entry) => {
        const rec = asRecord(entry);
        if (!rec) return null;
        const code = pickString(rec, ['code', 'stationCode']);
        if (!code) return null;
        return {
          stationCode: code,
          stationName: pickString(rec, ['name', 'stationName']),
          averageDelayMinutes: pickNumber(rec, ['averageDelayMinutes', 'avgDelay', 'delay']),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const data: NormalizedDelayReportData = {
      trainNumber: pickString(d, ['number', 'trainNumber']) ?? trainNumber,
      trainName: pickString(d, ['name', 'trainName']),
      averageDelayMinutes: pickNumber(d, ['averageDelayMinutes', 'avgDelay']),
      maxDelayMinutes: pickNumber(d, ['maxDelayMinutes', 'maxDelay']),
      onTimePercentage: pickNumber(d, ['onTimePercentage', 'punctuality']),
      summary: pickString(d, ['summary', 'message']),
      stops,
    };

    assertNotEmpty(
      d,
      data.averageDelayMinutes !== null || data.onTimePercentage !== null || data.stops.length > 0
    );

    return {
      source: 'railradar',
      status: 'ESTIMATED',
      lastUpdatedAt: new Date().toISOString(),
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      data,
    };
  }

  async getPNRStatus(pnr: string): Promise<AdapterResult<NormalizedPNRData>> {
    const raw = await this.getJson(`/pnr/${encodeURIComponent(pnr)}`);
    const d = unwrapData(raw);
    const passengersRaw = Array.isArray(d.passengers) ? d.passengers : [];

    const passengers = passengersRaw.map((p, idx) => {
      const rec = asRecord(p) ?? {};
      return {
        index: idx + 1,
        bookingStatus: pickString(rec, ['bookingStatus', 'booking']),
        currentStatus: pickString(rec, ['currentStatus', 'status']),
        coach: pickString(rec, ['coach']),
        berth: pickString(rec, ['berth', 'seat']),
      };
    });

    assertNotEmpty(d, Boolean(pickString(d, ['trainNumber', 'trainNo']) || passengers.length > 0));

    return {
      source: 'railradar',
      status: 'LIVE_REPORTED',
      lastUpdatedAt: new Date().toISOString(),
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      data: {
        pnrMasked: maskPnr(pnr),
        trainNumber: pickString(d, ['trainNumber', 'trainNo']),
        trainName: pickString(d, ['trainName']),
        journeyDate: pickString(d, ['journeyDate', 'date']),
        fromCode: pickString(d, ['fromCode', 'boardingStation', 'from']),
        toCode: pickString(d, ['toCode', 'destinationStation', 'to']),
        travelClass: pickString(d, ['travelClass', 'class']),
        chartStatus: pickString(d, ['chartStatus']),
        passengers,
      },
    };
  }

  async getStationBoard(
    stationCode: string,
    windowHours?: number
  ): Promise<AdapterResult<NormalizedStationBoardData>> {
    const { staleMinutes } = this.getStaleConfig();
    const raw = await this.getJson(`/stations/${encodeURIComponent(stationCode)}/live`, {
      hours: windowHours ? String(windowHours) : undefined,
    });
    const d = unwrapData(raw);
    const trainsRaw = Array.isArray(d.trains) ? d.trains : Array.isArray(d.entries) ? d.entries : [];

    const entries = trainsRaw
      .map((item) => {
        const rec = asRecord(item);
        if (!rec) return null;
        const num = pickString(rec, ['trainNumber', 'number']);
        if (!num) return null;
        return {
          trainNumber: num,
          trainName: pickString(rec, ['trainName', 'name']),
          scheduledArrival: pickString(rec, ['scheduledArrival', 'sta']),
          expectedArrival: pickString(rec, ['expectedArrival', 'eta']),
          scheduledDeparture: pickString(rec, ['scheduledDeparture', 'std']),
          expectedDeparture: pickString(rec, ['expectedDeparture', 'etd']),
          delayMinutes: pickNumber(rec, ['delayMinutes', 'delay']),
          platform: pickString(rec, ['platform']),
          statusText: pickString(rec, ['status', 'statusText']),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    assertNotEmpty(d, entries.length > 0);
    const freshness = evaluateTimestampFreshness(d.lastUpdated ?? d.updatedAt, staleMinutes);

    return {
      source: 'railradar',
      status: freshness.iso && !freshness.stale ? 'LIVE_REPORTED' : 'ESTIMATED',
      lastUpdatedAt: freshness.iso,
      stale: freshness.stale,
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      data: {
        stationCode,
        stationName: pickString(d, ['stationName', 'name']),
        windowHours: windowHours ?? null,
        entries,
      },
    };
  }

  async getSeatAvailability(params: {
    trainNumber: string;
    fromCode: string;
    toCode: string;
    date: string;
    travelClass: string;
    quota: string;
  }): Promise<AdapterResult<NormalizedSeatAvailabilityData>> {
    const raw = await this.getJson(`/trains/${encodeURIComponent(params.trainNumber)}/seats`, {
      from: params.fromCode,
      to: params.toCode,
      date: params.date,
      class: params.travelClass,
      quota: params.quota,
    });
    const d = unwrapData(raw);
    const availRaw = Array.isArray(d.availability)
      ? d.availability
      : Array.isArray(d.entries)
        ? d.entries
        : [];

    const entries = availRaw
      .map((item) => {
        const rec = asRecord(item);
        if (!rec) return null;
        const date = pickString(rec, ['date']);
        const status = pickString(rec, ['status', 'availability']);
        if (!date || !status) return null;
        return {
          date,
          status,
          probability: pickNumber(rec, ['probability', 'confirmProbability']),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    assertNotEmpty(d, entries.length > 0);

    return {
      source: 'railradar',
      status: 'LIVE_REPORTED',
      lastUpdatedAt: new Date().toISOString(),
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      data: {
        trainNumber: params.trainNumber,
        fromCode: params.fromCode,
        toCode: params.toCode,
        journeyDate: params.date,
        travelClass: params.travelClass,
        quota: params.quota,
        entries,
      },
    };
  }

  async getFareInfo(params: {
    trainNumber: string;
    fromCode: string;
    toCode: string;
    quota: string;
  }): Promise<AdapterResult<NormalizedFareData>> {
    const raw = await this.getJson(`/trains/${encodeURIComponent(params.trainNumber)}/fare`, {
      from: params.fromCode,
      to: params.toCode,
      quota: params.quota,
    });
    const d = unwrapData(raw);
    const faresRaw = Array.isArray(d.fares) ? d.fares : Array.isArray(d.classes) ? d.classes : [];

    const fares = faresRaw
      .map((item) => {
        const rec = asRecord(item);
        if (!rec) return null;
        const travelClass = pickString(rec, ['class', 'travelClass', 'code']);
        if (!travelClass) return null;
        return {
          travelClass,
          baseFare: pickNumber(rec, ['baseFare', 'base']),
          totalFare: pickNumber(rec, ['totalFare', 'total', 'fare']),
          currency: 'INR' as const,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    assertNotEmpty(d, fares.length > 0);

    return {
      source: 'railradar',
      status: 'SCHEDULED',
      lastUpdatedAt: new Date().toISOString(),
      verificationState: 'DOC_VERIFIED_PLAN_UNVERIFIED',
      data: {
        trainNumber: params.trainNumber,
        fromCode: params.fromCode,
        toCode: params.toCode,
        quota: params.quota,
        fares,
      },
    };
  }

  private getStaleConfig() {
    return { staleMinutes: getServerEnv().staleLiveThresholdMinutes };
  }
}

export const railRadarAdapter = new RailRadarAdapter();
