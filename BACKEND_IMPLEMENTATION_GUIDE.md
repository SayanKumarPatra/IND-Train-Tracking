# Backend Implementation Guide

This frontend runs as a standalone **Vite + React 19 + TypeScript** SPA so it builds cleanly on Vercel with ₹0 infrastructure cost in Phase 1.

## Planned Architecture (Phase 2)
- **Server Proxy Routes:** Implement the 8 endpoints documented in `src/adapters/railway/api-routes.spec.ts` either as Vercel Serverless Functions (`/api/*.ts`), Express routes in `server.ts`, or Next.js App Router route handlers if migrating later.
- **501 Placeholders:** Until a verified railway API is configured, every route should return HTTP `501 Not Implemented` with `{ status: 501, message: "Not implemented in frontend demo phase." }`.
- **MapLibre Tiles:** Configure `VITE_MAPLIBRE_STYLE_URL` in `.env` / Vercel project settings to switch from the built-in offline India schematic map to live vector map tiles.
- **3D Models:** Place licensed GLB files at `public/models/express-train.glb` and `public/models/vande-bharat.glb` and enable `useExternalGlb: true` in `src/components/train-3d/Train3DViewport.tsx`.
- **PWA Icons:** Generate dedicated `192x192` and padded `maskable` `512x512` PNG exports from the brand icon before Play Store / TWA packaging.
