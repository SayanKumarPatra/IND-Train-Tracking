import { TrainTrackingService } from '../../../src/server/services/railway.services.ts';
import {
  parseOptionalDate,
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
      cacheControl: 'public, s-maxage=60, stale-while-revalidate=30',
    },
    async () => {
      const trainNumber = parseTrainNumber(readParam(req, 'number'));
      const date = parseOptionalDate(readQuery(req, 'date'));
      return TrainTrackingService.getLiveStatus(trainNumber, date);
    }
  );
}
