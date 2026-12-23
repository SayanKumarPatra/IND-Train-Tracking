# Firebase Setup Guide (Phase 2)

Firebase is **intentionally not initialized** in Phase 1. All user preferences, recent searches, and favourite trains currently persist in browser `localStorage`.

## Prepared Files
- `src/services/firebase/firebase.config.example.ts`
- `src/services/firebase/firebase.interface.ts`
- `src/services/firebase/firestore.interface.ts`
- `src/services/firebase/firebase.future.ts`
- `firebase.rules.example`

## Steps to Enable in Phase 2
1. Create a Firebase project and enable **Authentication → Anonymous** (for Guest Mode sync) and **Cloud Firestore**.
2. Install the SDK: `npm install firebase`.
3. Copy `firebase.rules.example` to `firestore.rules` and deploy rules.
4. Set client environment variables (`VITE_FIREBASE_*`) from `.env.example`.
5. Implement the adapter classes in `src/services/firebase/firebase.future.ts` and wire them inside `src/contexts/AppContext.tsx` without rewriting UI components.
