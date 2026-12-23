# Railway API Integration Guide (Phase 2)

The application uses an adapter pattern so UI components never import hardcoded demo records directly.

## Prepared Files
- `src/services/railway/railway-provider.interface.ts`
- `src/services/railway/railway-provider.mock.ts` *(active in Phase 1)*
- `src/services/railway/railway-provider.future.ts` *(placeholder for Phase 2)*
- `src/services/railway/train.service.ts`
- `src/services/railway/station.service.ts`
- `src/services/railway/pnr.service.ts`
- `src/services/railway/schedule.service.ts`
- `src/adapters/railway/api-routes.spec.ts`

## Connecting a Verified Provider
1. Choose a verified, licensed railway API provider and store its API key **only on the server** (never in `VITE_*` variables).
2. Implement server-side proxy endpoints matching the contract in `src/adapters/railway/api-routes.spec.ts`:
   - `GET /api/train/search`
   - `GET /api/train/live`
   - `GET /api/train/route`
   - `GET /api/train/schedule`
   - `GET /api/station/search`
   - `GET /api/station/board`
   - `GET /api/train/between`
   - `GET /api/pnr`
3. Update `src/services/railway/railway-provider.future.ts` to call those internal `/api/*` routes.
4. Switch `activeProvider` in `src/services/railway/train.service.ts` from `mockRailwayProvider` to `FutureRailwayProvider`.
5. Set `positionConfidence` accurately (`LIVE_REPORTED` only when confirmed by the provider, `ESTIMATED` for interpolated coordinates).
