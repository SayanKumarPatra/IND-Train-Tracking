import { requireAuthenticatedUser } from '../../src/server/auth/auth.guard.ts';
import { UserRepository } from '../../src/server/firebase/user.repository.ts';
import {
  handleApiRequest,
  readJsonBody,
  readQuery,
  type NodeLikeRequest,
  type NodeLikeResponse,
} from '../../src/server/http/handler.ts';

export default async function handler(req: NodeLikeRequest, res: NodeLikeResponse) {
  await handleApiRequest(
    req,
    res,
    { allowedMethods: ['GET', 'POST', 'DELETE'], cacheControl: 'no-store, private' },
    async () => {
      const user = await requireAuthenticatedUser(req.headers?.authorization);
      const method = (req.method || 'GET').toUpperCase();

      let data: unknown;
      if (method === 'POST') {
        const body = readJsonBody(req);
        data = await UserRepository.saveStation(user.uid, body.stationCode, body.label);
      } else if (method === 'DELETE') {
        const body = readJsonBody(req);
        const target = readQuery(req, 'stationCode') ?? body.stationCode;
        data = await UserRepository.deleteStation(user.uid, target);
      } else {
        data = await UserRepository.listSavedStations(user.uid);
      }

      return {
        success: true,
        data,
        meta: {
          source: 'none',
          status: 'LIVE_REPORTED',
          lastUpdatedAt: new Date().toISOString(),
          cached: false,
        },
      };
    }
  );
}
