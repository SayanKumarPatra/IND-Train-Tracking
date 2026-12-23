import { getEnvReadinessReport } from '../src/server/config/env.ts';
import { getFirebaseAdminStatus } from '../src/server/firebase/admin.ts';
import { getProviderCapabilityMatrix } from '../src/server/services/railway.services.ts';
import {
  handleApiRequest,
  type NodeLikeRequest,
  type NodeLikeResponse,
} from '../src/server/http/handler.ts';

export default async function handler(req: NodeLikeRequest, res: NodeLikeResponse) {
  await handleApiRequest(
    req,
    res,
    { allowedMethods: ['GET'], cacheControl: 'no-store', skipRateLimit: true },
    async () => ({
      success: true,
      data: {
        service: 'ind-train-tracking-api',
        phase: 'phase-3-firebase-ready',
        firebaseAdmin: getFirebaseAdminStatus(),
        readiness: getEnvReadinessReport(),
        capabilities: getProviderCapabilityMatrix(),
      },
      meta: {
        source: 'none',
        status: 'UNAVAILABLE',
        lastUpdatedAt: new Date().toISOString(),
        cached: false,
      },
    })
  );
}
