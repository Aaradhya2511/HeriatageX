# HeritageX — Implementation Status Report

**Firebase Project ID:** `polynomial-envoy-fv4kj`  
**Firestore Database ID:** `ai-studio-heritagexindiasc-45de6ed2-2f1e-482a-adce-47133e662d21`

## Completed Phases (Master Bug Fixing & Quality Upgrade)

| Phase | Area | Status | Notes |
|---|---|---|---|
| **Phase 1** | Light & Dark Theme Contrast | Implemented | Updated global CSS overrides (`src/index.css`), Footer, PieChartComponent, StateExperienceModal, ExploreMapScreen, StateDetailView, ShopMarketplaceScreen, LivingCultureScreen, TourismScreen, AIModal, and LoginPage for consistent dark/light contrast and visible inputs/buttons/hover states. |
| **Phase 2** | Interactive India Map | Implemented | Clicking a state on the Leaflet map or pills now selects and previews the state without navigating. Navigation occurs only via the `"Explore <State>"` button. Default Maharashtra selection preserved; supports all 36 States/UTs via GeoJSON normalization + accessible `<select>` switcher. |
| **Phase 3** | Heritage Images | Implemented | Added `src/components/HeritageImage.tsx` (shimmer loader, `referrerPolicy="no-referrer"`, graceful typographic archival fallback). Removed known broken/404 and mismatched URLs across `allStatesData.ts`, `heritageData.ts`, `stateCulturalDatabase.ts`, and `LivingCultureScreen.tsx`. |
| **Phase 4** | State & UT Data (36 total) | Implemented | Rebuilt `src/data/allStatesData.ts` covering all 28 States + 8 Union Territories with official names, capitals (incl. Amaravati, Sri Vijaya Puram), largest cities, 2011 Census population & literacy years, area, density, formation dates, districts count, dynasties, highlights, `dataNote`, and `normalizeStateName()`. |
| **Phase 5** | 3D Monument Models | Implemented | Upgraded to modular Three.js (`OrbitControls` + optional `GLTFLoader`) with **75 unique, monument-specific architectural reconstructions** (`src/components/three/proceduralModels.ts`, `modelsSeed27.ts`, `modelsExpanded36.ts`, `helpers.ts`) and synchronized `Solid 3D` / `Wireframe` / `Massing` modes in `Monument3DViewer.tsx`. Explicitly labeled as **Illustrative 3D Reconstructions** (not LiDAR/photogrammetry scans). |
| **Phase 6** | State-Specific Marketplace | Implemented | Expanded catalog to 16 curated demo items across 10 states in `heritageData.ts`. Strictly filtered by normalized state name on `StateDetailView.tsx` with honest empty state and deep-linking (`onOpenMarketplaceForState`) to `ShopMarketplaceScreen.tsx`. |
| **Phase 7** | Tourism Planner | Implemented | Created `src/data/tourismItineraries.ts` with geographically clustered multi-stop day-wise itineraries for 18 heritage states/UTs + honest planning framework for the remaining 18. Added Regenerate/Alternate Focus, all 36 states/UTs dropdown, interest matching, seasonal/closure advisories, `HeritageImage`, and demo guide inquiry disclaimer. Preserved Cloud Firestore `savedTrips`. |
| **Phase 8** | AI Scholar Assistant | Implemented | Upgraded `server.ts` (`/api/scholar`) to `@google/genai` Interactions API (`gemini-helium`) with `store: false`, `google_search` citation extraction, context injection, language & Simple/Detailed depth support, and honest HTTP error reporting (`429`, `502`, `503`). Updated `AIModal.tsx` with live status badge, Retry button, context chip, language selector, and depth toggle. |
| **Phase 9** | User Profile Editing | Implemented | Added inline **Edit Scholar Profile** form in `LoginPage.tsx` (editable: `name`, `institution`, `department`, `avatar`; read-only locked: `email`, `role`, `id`). Hardened `AuthContext.updateProfile()` validation & `localStorage` sync against existing `firestore.rules`. |
| **Phase 10** | Password Reset Redirect & Confirm | Implemented | Added `ActionCodeSettings` (`${origin}/?tab=login`, with graceful fallback for unauthorized continue URIs) to `sendPasswordResetEmail`. Added `verifyResetCode()` and `confirmNewPassword()` in `AuthContext.tsx`, URL parameter handling (`?mode=resetPassword&oobCode=...`) in `App.tsx`, and dedicated `reset-confirm` view in `LoginPage.tsx`. |
| **Phase 11** | State-Wise Heritage Explorer & 3D Monument Upgrade | Implemented | Built `src/data/heritage/` (`75` monuments across all `36` States/UTs — all `36` exact anchor seed IDs preserved + `39` expanded records), central 1:1 asset registry (`monumentAssets.ts`), dedicated `MonumentDetailView.tsx` (15-section evidence-tagged dossier, attributed lightbox gallery, synchronized Three.js viewer), `MonumentCompletionTracker.tsx` (transparent per-monument audit across all 75 records), state-scoped `heritageCatalogService.ts`, URL deep-links (`?tab=heritage-and-history&state=...&monument=...`), and updated `firestore.rules` + `firebase-blueprint.json`. |

## State-Wise Heritage Knowledge Base Audit Counts

- **States / UTs Covered**: **36 / 36** (28 States + 8 Union Territories)
- **Total Documented Monuments**: **75** (36 exact anchor seed IDs + 39 expanded documented monuments)
- **Genuine `.glb` / `.gltf` Scan Models**: **0** (all `modelUrl` fields remain `null` until verified hosted scans are provided)
- **Illustrative Three.js Procedural Reconstructions**: **75 / 75** (unique 1:1 mapping — **12** original + **27** seed anchor + **36** expanded = **75**; zero generic model reuse; every model explicitly labeled **"Illustrative 3D Reconstruction"**)
- **Synchronized Wireframe Mode**: **75 / 75** (generated live from each monument's active Three.js geometry inside `Monument3DViewer.tsx`)
- **15-Section Historical Dossiers**: **75 / 75** (evidence-tagged with source citations)
- **Monuments Missing Dedicated 3D Models**: **0 / 75**
- **Verified Matched Photos Bundled**: **4 / 75** (`taj-mahal`, `ellora-caves-kailasa`, `raigad-fort`, `amber-fort`) with creator/source/licence notes flagged for verification before commercial redistribution
- **Monuments Pending Verified Photographs**: **71 / 75** (show clean archival fallback placeholder + recommended ASI/Wikimedia search query; honestly tracked as **"Photos Pending"** rather than "Complete")
- **Monuments Satisfying All 4 Completion Criteria (incl. verified matching photos)**: **4 / 75** (`taj-mahal`, `ellora-caves-kailasa`, `raigad-fort`, `amber-fort`)

## Manual Firebase Console Configuration Still Required

1. **Deploy Updated Firestore Rules**: `firestore.rules` now includes public read-only rules for `/heritageStates/{stateId}` and `/heritageStates/{stateId}/monuments/{monumentId}` (client writes denied). Deploy these rules to project `polynomial-envoy-fv4kj` and optionally seed documents into `/heritageStates/{stateId}/monuments/{monumentId}` (until seeded, the app safely uses the verified bundled catalogue).
2. **Authorized domains** (`Authentication > Settings > Authorized domains`):
   - Add your dev/shared/production hosting domains (e.g., `ais-dev-mom2ib4luwlel5knoku7gu-39509155627.asia-southeast1.run.app`, `ais-pre-mom2ib4luwlel5knoku7gu-39509155627.asia-southeast1.run.app`, and any custom domain) so `ActionCodeSettings` redirects are accepted without falling back.
3. **Email Action URL Template** (`Authentication > Templates > Password reset`):
   - Click **Customize action URL** and set it to `https://<your-app-domain>/` (or `/?tab=login`) so clicked reset emails land directly inside the HeritageX `reset-confirm` form instead of Firebase's default hosted page.
4. **Server Environment Variable**:
   - Ensure `GEMINI_API_KEY` is configured in the server runtime environment for live `/api/scholar` responses.

## Remaining Limitations & Honest Notes

- **3D Models**: All 75 monuments (`proceduralModels.ts`, `modelsSeed27.ts`, `modelsExpanded36.ts`) are **illustrative architectural reconstructions** built procedurally in Three.js. They are **not** authentic LiDAR or photogrammetry scans.
- **Photos**: Only 4 verified repository-bundled photographs have exact 1:1 monument matches; the remaining 71 monuments intentionally leave `galleryImages: []` so `<HeritageImage />` renders a clean archival placeholder instead of an unrelated photo. Verify exact photographer credits/licences before external/commercial redistribution.
- **Visitor Details**: Opening hours, entry fees, and photography permits are intentionally marked `"Not verified"` in offline records — always link users to official ASI/state tourism portals.
- **Tourism Data**: 18 major heritage states/UTs have detailed multi-stop day clusters; the other 18 use a structured planning framework grounded in verified highlights.
- **Marketplace & Checkout**: All catalog items, orders, and guide requests are **demo flows** saved to Firestore (`orders`, `savedTrips`). No real payment gateway or artisan fulfillment is connected.
- **Browser QA**: Automated compilation (`vite build`) and TypeScript checks (`tsc --noEmit`) verify code integrity; interactive end-to-end visual checks (WebGL camera orbit/wireframe sync across the 6 validation targets, fullscreen inside iframe, mobile touch gestures, dark/light contrast, and Firestore rule deployment) should be verified manually.
