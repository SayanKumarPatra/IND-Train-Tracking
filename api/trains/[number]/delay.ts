import { TrainTrackingService } from '../../../src/server/services/railway.services.ts';
import { parseTrainNumber } from '../../../src/server/utils/validation.ts';
import {
  handleApiRequest,
  readParam,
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
      return TrainTrackingService.getDelayReport(trainNumber);
    }
  );
}
