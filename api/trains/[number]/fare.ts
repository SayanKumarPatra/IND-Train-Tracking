import { FareService } from '../../../src/server/services/railway.services.ts';
import {
  parseQuota,
  parseStationCode,
  parseTrainNumber,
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
      cacheControl: 'public, s-maxage=86400, stale-while-revalidate=3600',
    },
    async () => {
      const trainNumber = parseTrainNumber(readParam(req, 'number'));
      const fromCode = parseStationCode(readQuery(req, 'from'), 'origin station code');
      const toCode = parseStationCode(readQuery(req, 'to'), 'destination station code');
      const quota = parseQuota(readQuery(req, 'quota'));
      return FareService.getFare({ trainNumber, fromCode, toCode, quota });
    }
  );
}
