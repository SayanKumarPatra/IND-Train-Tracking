import { ScheduleService } from '../../src/server/services/railway.services.ts';
import {
  parseOptionalDate,
  parseStationCode,
} from '../../src/server/utils/validation.ts';
import {
  handleApiRequest,
  readQuery,
  type NodeLikeRequest,
  type NodeLikeResponse,
} from '../../src/server/http/handler.ts';

export default async function handler(req: NodeLikeRequest, res: NodeLikeResponse) {
  await handleApiRequest(
    req,
    res,
    {
      allowedMethods: ['GET'],
      cacheControl: 'public, s-maxage=900, stale-while-revalidate=300',
    },
    async () => {
      const fromCode = parseStationCode(readQuery(req, 'from'), 'origin station code');
      const toCode = parseStationCode(readQuery(req, 'to'), 'destination station code');
      const date = parseOptionalDate(readQuery(req, 'date'));
      return ScheduleService.getBetweenStations(fromCode, toCode, date);
    }
  );
}
