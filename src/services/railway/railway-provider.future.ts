import type { RailwayProviderInterface } from './railway-provider.interface';
import type {
  BetweenStationsResult,
  LiveTrainStatus,
  PNRStatus,
  Station,
  StationBoardResponse,
  TrainCategory,
  TrainDetails,
  TrainRouteStop,
  TrainSummary,
} from '@/src/types/railway';

/**
 * Future live railway API adapter placeholder.
 * No external API endpoint or key is connected in Phase 1 (Frontend Only).
 *
 * TODO: Implement verified provider adapter behind server-side proxy routes
 * (/api/train/*, /api/station/*, /api/pnr) so API credentials stay strictly on the server.
 */
export class FutureRailwayProvider implements RailwayProviderInterface {
  readonly providerName = 'Future Verified Railway API Adapter';
  readonly isMock = false;

  private notImplemented(feature: string): never {
    throw new Error(
      `[501 Not Implemented] ${feature} requires connecting a verified railway API provider in Phase 2.`
    );
  }

  async searchTrains(_query: string, _category?: TrainCategory | 'All'): Promise<TrainSummary[]> {
    this.notImplemented('/api/train/search');
  }
  async getFeaturedTrains(): Promise<TrainSummary[]> {
    this.notImplemented('/api/train/search');
  }
  async getTrainDetails(_trainNumber: string): Promise<TrainDetails | null> {
    this.notImplemented('/api/train/schedule');
  }
  async getTrainRoute(_trainNumber: string): Promise<TrainRouteStop[]> {
    this.notImplemented('/api/train/route');
  }
  async getLiveTrainStatus(_trainNumber: string): Promise<LiveTrainStatus | null> {
    this.notImplemented('/api/train/live');
  }
  async getAllLiveStatuses(): Promise<LiveTrainStatus[]> {
    this.notImplemented('/api/train/live');
  }
  async searchStations(_query: string): Promise<Station[]> {
    this.notImplemented('/api/station/search');
  }
  async getStationBoard(_stationCode: string): Promise<StationBoardResponse | null> {
    this.notImplemented('/api/station/board');
  }
  async getTrainsBetweenStations(
    _fromCode: string,
    _toCode: string,
    _journeyDate?: string
  ): Promise<BetweenStationsResult[]> {
    this.notImplemented('/api/train/between');
  }
  async getPNRStatus(_pnr: string): Promise<PNRStatus> {
    this.notImplemented('/api/pnr');
  }
}
