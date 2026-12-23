import dotenv from 'dotenv';
dotenv.config({ path: '.env.local', override: process.env.NODE_ENV !== 'production' });
dotenv.config();
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import healthHandler from './api/health.ts';
import liveHandler from './api/trains/[number]/live.ts';
import scheduleHandler from './api/trains/[number]/schedule.ts';
import delayHandler from './api/trains/[number]/delay.ts';
import availabilityHandler from './api/trains/[number]/availability.ts';
import fareHandler from './api/trains/[number]/fare.ts';
import betweenStationsHandler from './api/trains/between-stations.ts';
import pnrHandler from './api/trains/pnr.ts';
import stationBoardHandler from './api/stations/[code]/board.ts';
import userProfileHandler from './api/user/profile.ts';
import userSavedTrainsHandler from './api/user/saved-trains.ts';
import userSavedStationsHandler from './api/user/saved-stations.ts';
import userSettingsHandler from './api/user/settings.ts';
import type { NodeLikeRequest, NodeLikeResponse } from './src/server/http/handler.ts';

/**
 * Local full-stack development server for IND Train Tracking.
 * Mounts the exact same /api/* handlers used by Vercel Serverless Functions
 * alongside Vite middleware.
 *
 * Run locally with: npx tsx server.ts
 * (Keep RAILWAY_API_LIVE_CALLS_ENABLED=false until Phase 4 approval.)
 */
function adapt(fn: (req: NodeLikeRequest, res: NodeLikeResponse) => Promise<void>) {
  return (req: Request, res: Response) => {
    void fn(req as unknown as NodeLikeRequest, res as unknown as NodeLikeResponse);
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Health & endpoint capability matrix (never exposes secrets)
  app.get('/api/health', adapt(healthHandler));

  // Railway API routes (exact same handlers as Vercel /api/*)
  app.get('/api/trains/between-stations', adapt(betweenStationsHandler));
  app.post('/api/trains/pnr', adapt(pnrHandler));
  app.get('/api/trains/:number/live', adapt(liveHandler));
  app.get('/api/trains/:number/schedule', adapt(scheduleHandler));
  app.get('/api/trains/:number/delay', adapt(delayHandler));
  app.get('/api/trains/:number/availability', adapt(availabilityHandler));
  app.get('/api/trains/:number/fare', adapt(fareHandler));
  app.get('/api/stations/:code/board', adapt(stationBoardHandler));

  // Authenticated user routes (require valid Firebase Bearer ID token)
  app.all('/api/user/profile', adapt(userProfileHandler));
  app.all('/api/user/saved-trains', adapt(userSavedTrainsHandler));
  app.all('/api/user/saved-stations', adapt(userSavedStationsHandler));
  app.all('/api/user/settings', adapt(userSettingsHandler));

  // Return JSON 404 for unknown /api/* paths rather than SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'INVALID_QUERY',
        message: 'API route not found.',
      },
      meta: {
        source: 'none',
        status: 'UNAVAILABLE',
        lastUpdatedAt: null,
        cached: false,
      },
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (_req, res) => {
      res.sendFile('index.html', { root: 'dist' });
    });
  }

  const port = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.info(`[ind-train-tracking] Server ready on http://localhost:${port}`);
  });
}

void startServer();
