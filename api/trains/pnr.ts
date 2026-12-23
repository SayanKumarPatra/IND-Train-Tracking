import { PNRService } from '../../src/server/services/railway.services.ts';
import { parsePNR } from '../../src/server/utils/validation.ts';
import {
  handleApiRequest,
  readJsonBody,
  type NodeLikeRequest,
  type NodeLikeResponse,
} from '../../src/server/http/handler.ts';

export default async function handler(req: NodeLikeRequest, res: NodeLikeResponse) {
  await handleApiRequest(
    req,
    res,
    {
      allowedMethods: ['POST'],
      // SECURITY / PRIVACY: Never cache PNR responses at CDN or browser layer.
      cacheControl: 'no-store, private',
    },
    async () => {
      const body = readJsonBody(req);
      const pnr = parsePNR(body.pnr);
      return PNRService.getStatus(pnr);
    }
  );
}
