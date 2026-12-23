import { requireAuthenticatedUser } from '../../src/server/auth/auth.guard.ts';
import { UserRepository } from '../../src/server/firebase/user.repository.ts';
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
    { allowedMethods: ['GET', 'PUT'], cacheControl: 'no-store, private' },
    async () => {
      const user = await requireAuthenticatedUser(req.headers?.authorization);
      const data =
        (req.method || 'GET').toUpperCase() === 'PUT'
          ? await UserRepository.updateNotificationSettings(user.uid, readJsonBody(req))
          : await UserRepository.getNotificationSettings(user.uid);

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
