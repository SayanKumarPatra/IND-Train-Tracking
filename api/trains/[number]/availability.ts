import { SeatAvailabilityService } from '../../../src/server/services/railway.services.ts';
import {
  parseQuota,
  parseRequiredDate,
  parseStationCode,
  parseTrainNumber,
  parseTravelClass,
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
      cacheControl: 'public, s-maxage=180, stale-while-revalidate=60',
    },
    async () => {
      const trainNumber = parseTrainNumber(readParam(req, 'number'));
      const fromCode = parseStationCode(readQuery(req, 'from'), 'origin station code');
      const toCode = parseStationCode(readQuery(req, 'to'), 'destination station code');
      const date = parseRequiredDate(readQuery(req, 'date'));
      const travelClass = parseTravelClass(readQuery(req, 'class'));
      const quota = parseQuota(readQuery(req, 'quota'));
      return SeatAvailabilityService.getAvailability({
        trainNumber,
        fromCode,
        toCode,
        date,
        travelClass,
        quota,
      });
    }
  );
}
