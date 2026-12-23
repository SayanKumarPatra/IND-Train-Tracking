# IND Train Tracking

**IND Train Tracking** is a modern, responsive Indian Railway 3D tracking web application and installable PWA built with **React, TypeScript, Tailwind CSS, Three.js, GSAP, and MapLibre GL JS** in a clean orange-and-white design system.

> **Current Phase:** Frontend Only (Demo / Simulated Data). No Firebase project or live railway API is connected.

## What Is Included
- **Home Dashboard** (`/`): Search by train number/name with suggestions, recent searches, quick actions, India network map preview, featured Vande Bharat and Express trains, recently viewed, and favourites.
- **Live Train Tracking** (`/live-tracking`): Interactive **3D Train Stage** (procedural Indian Express & Vande Bharat composite models with **3D Isometric** and **Top View** camera presets, follow mode, pause/resume, reset, collapsible dock) and **India Railway Map** (MapLibre GL JS when `VITE_MAPLIBRE_STYLE_URL` is set, plus a built-in zero-cost interactive India schematic map fallback).
- **Train Search & Trains Between Stations** (`/search`): Search by number/name, filter by category (`Vande Bharat`, `Rajdhani`, `Superfast`, `Express`, `Shatabdi`, `Duronto`, `Passenger`), and station-to-station search with swap and date selector.
- **Train Details & Full Route** (`/train/:number`, `/train/:number/route`): Metadata, running days placeholder, coach composition placeholder, timetable table, vertical station timeline highlighting source, destination, and simulated segment.
- **PNR Status** (`/pnr`): 10-digit format validation, sample PNRs (`2415678901`, `6123456789`, `8901234567`), and clearly marked **SIMULATED / DEMO DATA** passenger output.
- **Station Live Board** (`/station`): Station picker, junction zone/platforms, arriving/departing/passing filter tabs, scheduled vs expected times, and delay display.
- **My Trains** (`/favourites`): Browser `localStorage` favourites and recently viewed trains with empty state.
- **Settings** (`/settings`): Instant **English / Bengali (বাংলা) / Hindi (हिन्दी)** switching, **Light / Dark** theme toggle, default camera mode & map view preferences, animations switch, guest mode info, privacy notes, and future API route readiness table.
- **PWA Ready**: Web App Manifest (`IND Train Tracking` / `IND Tracker`), Workbox service worker, `/offline.html` fallback, and in-app install button.

## Running Locally
```bash
npm install
npm run dev
```

## Production Build & Deployment (Vercel)
```bash
npm run build
```
Deploy directly to Vercel (framework preset: **Vite**). Zero API keys or Firebase credentials are required.

## Related Documentation
- `FIREBASE_SETUP.md` — Future Phase 2 Firebase Auth, Firestore, and FCM integration guide.
- `RAILWAY_API_INTEGRATION.md` — How to plug in a verified railway data provider behind `/api/*`.
- `BACKEND_IMPLEMENTATION_GUIDE.md` — Architecture notes and API route placeholder contract.
- `public/models/README.md` — How to replace procedural 3D train placeholders with licensed `.glb` models.
