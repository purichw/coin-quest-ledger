# Project Structure Guide

Last updated: 2026-12-12

## Purpose

This is the practical "where do I edit this?" guide. It is intentionally more
concrete than `architecture.md`.

Use `SITE_MAP_AND_INTERACTIONS.md` when the question is how modules interact.
Use `data-contracts.md` when the question is what gets persisted.
Use `ACCOUNT_MANAGEMENT_IMPLEMENTATION.md` when the question is how signup,
recovery reset, Firebase user/profile documents, and Admin Portal user
management actually work.
Use `ADMIN_PORTAL_IMPLEMENTATION.md` for live `/admin/` behavior, `SECURITY_AND_FIREBASE_RULES.md`
for access control, `TESTING_MATRIX.md` for verification, `DEPLOYMENT_AND_ROLLBACK_RUNBOOK.md`
for release flow, and `NATIVE_WEB_PARITY.md` for native/web parity.
Use `REFACTOR_READINESS_AUDIT.md` before any broad extraction or module split.
Use [Web BRD/FRD](https://docs.google.com/document/d/15Ajk4sxiem7NDRuIa7MzrXI_QD4VjFZIR_bczmjiv74/edit?tab=t.0)
and [Test Cases](https://docs.google.com/spreadsheets/d/1-YN5AuWdmxpvdIE9s42wg13TEoHUOOElGTLu2RKe5xg/edit?gid=0#gid=0)
for confirmed requirements, acceptance criteria and execution history.
Use the [DeepX resource import record](docs/DEEPX_RESOURCE_IMPORTS.md) for
canonical resource IDs, file hashes and intake verification.

## Root Files

- `PLAYER_DESIGN_SYSTEM.md`: shared player component and module-family contract;
  includes responsive banner/frame tokens and intentional context exceptions.
- `shared/player-layout.js`, `shared/player-layout.css`: common header/footer
  elements, family artwork registry and responsive geometry. Use alongside
  `shared/navigation.css`, `shared/mobile-shell.js` and `shared/quest-icons.js`.
- `tests/e2e/player-consistency.spec.mjs`: cross-route shell, artwork family,
  frame/banner geometry and phone menu checks; dated evidence in
  `docs/player-design-system-2026-10-13/`.

- `Memory.md`, `PLAYBOOK.md`: current checkpoint and operating/read order.
- `docs/domain-migration-2026-10-14/README.md`: verified canonical-domain cutover,
  exact CI/deployment evidence, Firebase authorized domains and native limits.
- `tests/unit/production-domain.test.mjs`: guards active code and CI against
  restoring the retired hostname; current targets live in the deploy runbook.
- `skills/coin-quest-new-chat/`: versioned new-chat router, context map and UI
  metadata; installed copy is `/Users/point/.codex/skills/coin-quest-new-chat/`.
- `index.html`: Home, toolbox launcher, and Price Arena.
- `shared/price-arena.js`, `shared/price-arena.css`: Price Arena market hero,
  responsive offer cards and product/offer dialogs; uses the shared unit/pricing
  logic and existing comparison storage. Evidence: `docs/price-arena-redesign-2026-10-13/`.
- `trip/index.html`: Party Ledger shell, CSS, static markup, script loading.
- `trip/trip-utils.js`: Party Ledger utility helpers loaded before the app.
- `trip/app.js`: Party Ledger behavior and rendering.
- `trip/pixicons.js`: compact quest icon registry and migration helpers. The
  legacy `.jsx` copy is not loaded in production because Vercel serves `.jsx`
  with a non-executable MIME type under `nosniff`.
- `character/index.html`: Character Profile shell and loader.
- `character/design.css`: active October 13 Character Profile layout, forest hero,
  parchment cards, tablet columns, mobile disclosures and sticky profile actions.
- `character/app.js`: Character Profile loading and rendering.
- `debt/index.html`, `debt/app.js`: Debt Dragon web module.
- `treasury/index.html`, `treasury/app.js`, `treasury/design.css`: Treasury web module; monthly overview, responsive budget cards/disclosures, forms and saved-month browsing. Illustrations: `assets/treasury-reference/`; evidence: `docs/treasury-redesign-2026-10-13/`.
- `admin/index.html`, `admin/admin-utils.js`, `admin/app.js`, `admin/admin.css`: Super Admin Portal.
- `lang.js`: shared Thai/English copy.
- `firestore.rules`: intended Firestore Rules source; deployed separately from Vercel.
- `firebase.test.json`, `scripts/test-backend.mjs`, `tests/backend/`: isolated
  Firebase Auth/Firestore integration and Rules tests.
- `firebase.json`: Firebase deploy config.
- `SECURITY_AND_FIREBASE_RULES.md`: Firebase Auth/rules/Admin SDK security map.
- `DEPLOYMENT_AND_ROLLBACK_RUNBOOK.md`: deploy, CI/CD, alias, rules deploy, rollback.
- `TESTING_MATRIX.md`: change-type-to-test-command map.
- `PROD_SMOKE_HARNESS.md`: non-mutating live production smoke harness.
- `ADMIN_PORTAL_IMPLEMENTATION.md`: live Admin Portal implementation map.
- `NATIVE_WEB_PARITY.md`: native/web contract and build-gate map.
- `REFACTOR_READINESS_AUDIT.md`: refactor hotspot map, slice order, and regression gates.
- `package.json`: test scripts and runtime dependency list.
- `.github/workflows/test.yml`: CI/CD test and production deploy workflow.

## Shared Browser Modules

- Player game forms retain the restored `b726368` composition and current behavior.
  Home and shared web navigation now follow the October 13 illustrated mockups;
  see `docs/navigation-redesign-2026-10-13/README.md`.
- `shared/player-brand.css`: historical colors-only override, no longer loaded
  by player pages after the complete pre-redesign restoration.
- `shared/quest-tokens.css`: shared/Admin base palette. Do not change it for a
  player-only color request; Admin is intentionally outside that scope.
- `shared/quest-design.css`: detached historical player redesign.
  `character/design.css` was replaced by the October 13 profile mockup implementation;
  `admin/design.css` remains active for Admin.
- `shared/pointy-logic.js`: shared calculations, class registry, settlement,
  price comparison, leveling, profile aggregation helpers.
- `shared/firebase-client.js`: Firebase app/Auth/Firestore initializer.
- `shared/account-scope.js`: account-scoped localStorage key helper.
- `shared/board-invites.js`: board invite payloads, storage, status, expiry.
- `shared/profile-hub.js`: profile/auth/reminder orchestrator.
- `shared/profile-session.js`: test-mode and local auth/session helpers.
- `shared/profile-auth.js`: username normalization, auth email mapping, blocked
  account status helpers.
- `shared/profile-cloud.js`: Firebase Auth/Firestore access boundary.
- `shared/profile-login.js`: shared Tavern Sign In, Sign Up and recovery shell,
  field/reveal controls and keyboard focus. Art: `assets/auth-reference/`;
  responsive styles: `.auth-entry` in `profile-hub.css`. Evidence and contracts:
  `docs/auth-redesign-2026-10-13/`.
- `shared/profile-character-create.js`: Tavern Character Creation form and hero
  picker; reuses `profile-login.js` scene, with scoped `.auth-character` and
  `.creation-picker` styles. Name/hero draft, modal focus and save lifecycle live
  in `profile-hub.js`. See `docs/character-creation-redesign-2026-10-13/`.
- `shared/profile-reminders.js`: Reminders overlay renderer.
- `shared/profile-drawer.js`: profile drawer blocks.
- `shared/profile-recovery.js`: Recovery ID generation and hashing.
- `shared/profile-backup.js`: account-tagged language/theme export and restore.
- `shared/module-cloud.js`: server reads and confirmed writes to the active
  account's `playerModules/{uid}` for Debt Dragon, Treasury and Price Arena.
  `shared/account-scope.js` scopes remaining profile caches and clears retired
  browser game keys.
- `shared/profile-tour.js`: five-step illustrated Welcome Tour renderer. Local art
  lives in `assets/tour/`; responsive styles and lifecycle remain in
  `profile-hub.css` / `profile-hub.js`. See `docs/welcome-tour-redesign-2026-10-13/`.
- `shared/mobile-shell.js`, `shared/navigation.css`: shared desktop navigation,
  tablet two-row header, phone utilities/bottom tabs and accessible overflow menu.
- `shared/home.js`, `shared/home.css`: illustrated Home, live summary cards and
  quick actions. `shared/quest-icons.js` owns the monochrome navigation SVG set;
  `assets/home-reference/` holds the generated banner and module illustrations.
- `shared/profile-hub.css`: shared profile/auth/reminder/tour styling.
- `shared/first-load.js`, `shared/first-load.css`: shared entry scene and
  skeleton for web routes. The loading mode depends on how the player arrived.
  The gate owns progress, readiness, focus handoff and retry. See
  `PLAYER_DESIGN_SYSTEM.md` for the current contract and
  `docs/loading-redesign-2026-10-13/` for artwork provenance.
- `shared/asset-urls.js`, `shared/cloudinary-assets.js`: asset URL resolution.
  Production and test routes default to deployed same-origin art. Explicit
  `?assets=cloud` uses the legacy CDN manifest for availability diagnostics.
- `shared/player-controls.css`: shared player/module control chrome.

## Mobile Native App

- `mobile/index.ts`: Expo Router entry point.
- `mobile/src/app/_layout.tsx`: font loading, auth provider and native stack navigation.
- `mobile/src/app/play/_layout.tsx`: five system-native tabs; `/play` is Home,
  with Split, Debt, Prices and Treasury nested stacks. Detail/edit routes retain
  their root-stack paths so Back returns to the selected destination.
- `mobile/src/app/index.tsx`, `signup.tsx`: login/account and signup routes.
- `mobile/src/auth/`: Firebase session, transactional account provisioning and auth UI.
- `mobile/src/auth/RecoveryPanel.tsx`, `recovery-display-contract.ts` and
  `account-service.ts`: owner-only key display, fresh-hash verification and
  best-effort acknowledged-key storage in this device's Keychain.
- `mobile/src/character/`, `src/player/`: character catalog, Home/profile, shared native controls and reminders.
- `mobile/src/character/profile-identity.tsx`: shared compact owner/public identity
  and privacy controls. `public-profile-service.ts` reads another character and
  shared boards without loading private modules or writing their progression.
- `mobile/src/player/ui.tsx`: scene backdrops/headers, cards and disclosures;
  `LivingArt.tsx`: focus/activity/Reduce Motion-aware artwork animation;
  `useSaveNavigation.ts`: pending-save Back/swipe and completion-navigation guard.
- `mobile/src/player/DateField.tsx`: native date selection, including an empty
  state for undated web expenses. `src/auth/ui.tsx` owns numeric keyboard Done.
- `mobile/src/ledger/`: board transactions, invites, split validation, campaign snapshots, receipts and imports/exports.
- `mobile/src/modules/`: owner-scoped Debt/Treasury/Compare transactions, validations and backup/restore.
- `mobile/src/modules/ListTools.tsx`, `list-filters.ts`: compact search and
  disclosed filter/sort controls using the canonical web status boundaries.
- `mobile/src/domain/canon.ts`: direct import of the website's shared calculations.
- `mobile/src/app/split/`, `debt/`, `treasury/`, `prices/`: native player routes.
- `shared/module-cloud.js`: website account-scoped storage bridge to `playerModules/{uid}`.
- `mobile/src/theme/typography.ts`, `mobile/assets/fonts/`: website font roles and licensed assets.
- `mobile/src/app/check.tsx` and `mobile/App.tsx`: temporary native interaction check.
- `mobile/scripts/build-simulator.sh`: repeatable source gates and local Simulator build.
- `mobile/scripts/build-device.sh`, `install-device.sh`,
  `ios-device-readiness.py`: standalone signed iPhone Release and later
  explicit-device USB-C installation; generated binaries stay in `.artifacts/`.
- `mobile/scripts/native-qa-emulator.mjs`: explicitly enabled local
  `demo-coin-quest` fixtures and response-only web adapter for native/web QA.
- `mobile/src/app/welcome.tsx`: native four-page tour replay from Account.
- `mobile/IOS_BUILD_NOTES.md`: current Simulator-first build/install runbook.
- `mobile/README.md`: rebuild scope and actual verification status.
- `docs/rollback-parking-lot.md`: recovery of the retired 82-file app.

The old native screen/data/theme files were intentionally removed on
2026-10-11. The October 16 refresh and current acceptance are tracked in
`mobile/docs/native-refresh-2026-10-16/README.md`; earlier module acceptance and
live-Firebase round trips remain in `docs/mobile-completion-worklist.md`.

## Assets

- `assets/rpg-portraits/`: current full-body class portraits and skin art.
- `assets/rpg-classes/`: older class art kept for compatibility.
- `assets/debt-dragons/`: Debt Dragon art.
- `assets/icons/loot-chest.svg`: app icon.
- `fallback-assets/`: legacy fallback routes retained for CDN diagnostics.
  `assets/` is included in Vercel deploys and shared with native bundling.

## Tests And Scripts

- `tests/e2e/coin-quest-ledger.spec.mjs`: browser regression flows.
- `tests/e2e/helpers/coin-quest-helpers.mjs`: shared Playwright helpers and real Firebase dummy-account harness.
- `tests/unit/pointy-logic.test.mjs`: shared logic and settlement tests.
- `tests/unit/admin-delete-user.test.mjs`: admin delete backend tests.
- `scripts/check-inline-scripts.mjs`: syntax and inline script checks.
- `scripts/check-assets.mjs`: required portrait/asset checks.
- `scripts/prod-smoke.mjs`: live production smoke harness for routes/assets/admin shell.
- `scripts/static-server.mjs`: local static preview server.
- `scripts/upload-cloudinary-assets.mjs`: Cloudinary upload helper.

## Common Tasks

| Task | Start here | Also check |
| --- | --- | --- |
| Start a new chat | `Memory.md`, `PLAYBOOK.md`, `skills/coin-quest-new-chat/SKILL.md` | Read only task-relevant owners from its context reference |
| Change player brand colors | Inline styles in player route HTML, `mobile/src/auth/ui.tsx` | `mobile/DESIGN_DIRECTION.md`; preserve Admin isolation |
| Change Party Ledger layout | `trip/board.css`, `trip/board.js`, `trip/index.html`, member/picker renderers in `trip/app.js` | `PLAYER_DESIGN_SYSTEM.md`, current mockup adaptations in `docs/split-party-layout-2026-10-14/README.md`, targeted responsive tests |
| Change Party Ledger behavior | `trip/app.js` | `trip/trip-utils.js`, `shared/pointy-logic.js`, e2e tests |
| Change settlement math | `shared/pointy-logic.js` | `tests/unit/pointy-logic.test.mjs` |
| Change invite/guest flow | `trip/app.js`, `shared/board-invites.js` | `INVITES_AND_GUESTS.md`, reminders tests |
| Change Reminders UI | `shared/profile-reminders.js`, `shared/profile-hub.js` | invite accept/decline e2e |
| Change login/signup copy | `shared/profile-login.js`, `shared/profile-hub.js`, `lang.js` | neutral placeholder audit |
| Change account/session behavior | `shared/profile-auth.js`, `shared/profile-session.js`, `shared/profile-cloud.js` | Firestore rules, auth tests |
| Change account creation/recovery/admin user flow | `shared/profile-hub.js`, `admin/app.js`, `admin/admin-utils.js`, `api/account-recovery-core.js`, `api/recover-account.js`, `api/admin-reset-user.js`, `api/admin-delete-user.js` | `ACCOUNT_MANAGEMENT_IMPLEMENTATION.md`, `data-contracts.md`, Firestore rules |
| Add a class or skin | `shared/pointy-logic.js`, `assets/rpg-portraits/` | `scripts/check-assets.mjs`, renderers |
| Change production asset routing | `shared/asset-urls.js`, `.vercelignore`, `shared/cloudinary-assets.js` | `npm run test:assets`, `npm run smoke:prod` |
| Change Character Profile | `character/app.js`, `character/design.css`, `character/index.html` | `shared/pointy-logic.js` aggregation; `docs/character-profile-redesign-2026-10-13/README.md` |
| Change Admin Portal | `admin/app.js`, `admin/admin-utils.js`, `admin/index.html`, `admin/admin.css`, `admin/design.css`, `admin/shell.js` | `ADMIN_PORTAL_IMPLEMENTATION.md`; targeted page/shell checks for presentation, contract/release gates for auth, data or deployment |
| Change Firebase rules/security | `firestore.rules`, `api/*.js` | `SECURITY_AND_FIREBASE_RULES.md`, rules deploy |
| Change CI/deploy/rollback | `.github/workflows/test.yml`, Vercel/Firebase config | `DEPLOYMENT_AND_ROLLBACK_RUNBOOK.md`, `TESTING_MATRIX.md` |
| Change mobile shell | `shared/mobile-shell.*` | Home, Split, Debt, Prices, Treasury mobile |
| Change native app | `mobile/src/*` | `mobile/IOS_BUILD_NOTES.md`, typecheck/lint and actual Simulator flow |
| Change deploy/CI | `.github/workflows/test.yml`, `PLAYBOOK.md` | `DEPLOYMENT_AND_ROLLBACK_RUNBOOK.md`, GitHub secrets, Vercel alias |

## Do Not Edit Blindly

- `shared/pointy-logic.js`: central math and class registry; unit-test changes.
- `shared/profile-hub.js`: many delegated events and shared profile side effects.
- `trip/app.js`: large stateful renderer; read the affected flow before patching.
- `firestore.rules`: deploy rules before expecting production behavior to work.
- Script order in HTML pages: helper browser globals must load before consumers.
- Legacy snapshots: `archive/legacy/trip-index.legacy.html` and `archive/legacy/index.legacy.html` are inactive.
- Offline Claude exports in Downloads: inspect them, do not edit or commit them.

## Test Map

- Visual-only small patch: `npm run test:syntax` plus browser spot-check.
- Asset/class/skin patch: `npm run test:assets`.
- Calculation patch: `npm run test:unit`.
- Invite/guest/profile/mobile patch: targeted Playwright test.
- Production patch, commit, or deploy: `npm test`.
