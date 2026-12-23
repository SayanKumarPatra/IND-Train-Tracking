import { ScheduleService } from '../../../src/server/services/railway.services.ts';
import { parseTrainNumber } from '../../../src/server/utils/validation.ts';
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
      cacheControl: 'public, s-maxage=3600, stale-while-revalidate=600',
    },
    async () => {
      const trainNumber = parseTrainNumber(readParam(req, 'number'));
      const haltsOnly = readQuery(req, 'haltsOnly') === 'true';
      return ScheduleService.getSchedule(trainNumber, haltsOnly);
    }
  );
}
