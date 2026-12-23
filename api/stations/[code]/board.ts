import { StationBoardService } from '../../../src/server/services/railway.services.ts';
import {
  parseStationCode,
  parseWindowHours,
} from '../../../src/server/utils/validation.ts';
import {
  handleApiRequest,
  readParam,
  readQuery,
  type NodeLikeRequest,
  type NodeLikeResponse,
} from '../../../src/server/http/handler.ts';

export default async function handler(req: NodeLikeRequest, res: NodeLikeResponse) {
  await handleApiRequest(
    req,
    res,
    {
      allowedMethods: ['GET'],
      cacheControl: 'public, s-maxage=90, stale-while-revalidate=30',
    },
    async () => {
      const stationCode = parseStationCode(readParam(req, 'code'), 'station code');
      const windowHours = parseWindowHours(readQuery(req, 'hours'));
      return StationBoardService.getBoard(stationCode, windowHours);
    }
  );
}
