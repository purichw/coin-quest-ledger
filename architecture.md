# Coin Quest Ledger Architecture

Last updated: 2026-10-16

## Purpose

Coin Quest Ledger is a no-build static web app for Pointy's personal finance and RPG-style tooling. The live repo favors plain HTML/CSS/JS, shared browser modules, Firebase compat SDKs, and Playwright regression coverage over a bundler or framework.

Claude Design handoffs are the visual/interaction source of truth for surfaces the user explicitly asks to port, but live app behavior, newer user requirements, state shape, and tests remain binding.

Companion docs:

- `PLAYER_DESIGN_SYSTEM.md`: shared player shell, responsive geometry and
  module-specific artwork families. `shared/player-layout.js` supplies real
  header/footer elements to the existing static app; no new framework or data
  layer. Public Character reuses navigation with only available account actions.

- `data-contracts.md`: persisted data shapes and migration rules.
- `SITE_MAP_AND_INTERACTIONS.md`: route/module dependency map, interaction flows, side effects, and cross-module risks.
- `PROJECT_STRUCTURE_GUIDE.md`: practical file-finding guide for common tasks.
- `ACCOUNT_MANAGEMENT_IMPLEMENTATION.md`: account creation, recovery reset, and Admin Portal user-management implementation flow.
- `ADMIN_PORTAL_IMPLEMENTATION.md`: live Admin Portal source map, behavior boundaries, lifecycle operations, reset/delete flows, and verification.
- `SECURITY_AND_FIREBASE_RULES.md`: Firebase Auth, Firestore Rules, Admin SDK endpoints, Spark/Blaze reality, and hardening notes.
- `DEPLOYMENT_AND_ROLLBACK_RUNBOOK.md`: CI/CD, deploy, alias, Firebase rules deploy, and rollback runbook.
- `TESTING_MATRIX.md`: targeted test selection by change type.
- `NATIVE_WEB_PARITY.md`: web/native backend contract map and native design/backend gates.
- `INVITES_AND_GUESTS.md`: Party Ledger participant-entry canon for invites, guests, reminders, direct links, and settlement risks.
- `CLAUDE_TO_A_TEE_QA.md`: exact Claude Design component-level QA protocol.
- `claude-design-index.md`: Claude reference map and inspection notes.
- `leveling-canon.md`: current XP/level tracks, rewards, thresholds, and recalibration backlog.
- `roadmap.md`: phased product/engineering plan and open decisions.

## Runtime Model

- Primary source root: `/Users/point/toolbox`; an explicitly selected worktree
  takes precedence. Do not switch checkouts while onboarding.
- Production: `https://coinquestledger.vercel.app`
- Hosting: Vercel static deployment
- Backend: Firebase Firestore compat SDK, project id `pointy-personal-toolkit`
- Build step: none
- Local preview: `npm run serve`, usually `http://127.0.0.1:4569/`
- For the current pushed source snapshot, run `git log -1 --oneline origin/main`.
- Verify live production with the deploy runbook before claiming a deployment snapshot.

Do not preview app pages with `file://`. Pages use absolute paths such as `/shared/pointy-logic.js` and `/character/app.js`; those only resolve correctly through the static server or production host.

## App Surfaces

### Home / Price Arena

- Files: `index.html`, `shared/home.{js,css}`, `shared/price-arena.{js,css}`
- Owns the toolbox launcher and price comparison view.
- Loads `shared/profile-hub.*` and `shared/mobile-shell.*`.
- Price comparison logic uses `shared/pointy-logic.js`.
- Price Arena's October 13 responsive market layout, product/offer dialogs, search,
  sorting and archive filters live in `shared/price-arena.*`. Existing account-scoped
  `pointy_compare_v2` and `PointyModuleCloud` remain the persistence owners.

### Party Ledger / Expense Splitter

- Files: `trip/index.html`, `trip/trip-utils.js`, `trip/app.js`, `trip/pixicons.jsx`
- Route: `/trip/?id=1234`
- Owns trip state, expense entry, split modes, hero party cards, admin setup, import/export, board history, and Firestore trip sync.
- Real-character participant add is an invite flow by Character ID; guests are board-only and do not create Character IDs. See `INVITES_AND_GUESTS.md`.
- Settlement uses pairwise per-expense obligations with reciprocal pair netting, not global debtor/creditor routing.
- Uses `?test=1` with `sessionStorage.pointy_test_trip_*` in Playwright tests.
- Uses Firestore `trips/{id}` in normal mode.

### Debt Dragon

- Files: `debt/index.html`, `debt/app.js`
- Route: `/debt/`
- Debt payoff game/tool using the owner's Firestore module through `shared/module-cloud.js`.
- Shares theme, profile hub, mobile shell, and character registry concepts.
- Uses daily interest accrual for the live ledger: each dragon tracks
  `interestAccruedAt`; strikes accrue interest to the payment date before
  applying the payment, so early payments reduce the following days' compound
  interest. The payoff forecast remains a monthly approximation.

### Treasury

- Files: `treasury/index.html`, `treasury/app.js`, `treasury/design.css`
- Route: `/treasury/`
- Treasury ledger/tool using the owner's Firestore module through `shared/module-cloud.js`.
- Reference-led Treasury layout (13 October): illustrated monthly overview, three-column budget cards on desktop, compact tablet rows, and phone disclosures for budgets/forecast/bills/history. Decorative assets live in `assets/treasury-reference/`.
- Month navigation reads saved history without mutating the active month. Historical entries lacking expense snapshots show their saved totals only. Current-month income/category/expense/bill contracts and cloud schema remain unchanged; clearing a vault now returns an empty ledger instead of sample records.
- Scoped visual/interaction evidence and asset provenance: `docs/treasury-redesign-2026-10-13/`; E2E owner: `tests/e2e/treasury.spec.mjs`.
- Shares theme, profile hub, and mobile shell.

### Character Profile

- Files: `character/index.html`, `character/app.js`
- Route: `/character/?id=1234`
- Aggregates `characters/{id}` with readable trips containing that Character ID.
- Renders Claude Character Profile visual structure: banner, ID card, stats ribbon, module cards, trophies, account card, and board history.
- Supports `private=1` display privacy for money values. This is not authorization.
- The page is public-display oriented; actual data access still depends on Firestore rules.

### Super Admin Portal

- Files: `admin/index.html`, `admin/admin-utils.js`, `admin/app.js`, `admin/admin.css`, `admin/design.css`, `admin/shell.js`
- Route: `/admin/`
- Admin tool for listing/editing boards, users, active characters, Board Admin metadata, passwords, drafts, publishing, revision logs, support tools, relationship views, and user lifecycle.
- Live implementation details are maintained in `ADMIN_PORTAL_IMPLEMENTATION.md`; `ADMIN.md` is an entry-point index.
- Production access uses Firebase Google Auth and only allows `purich.wc@gmail.com`. The old local gate remains only under `?test=1` for automated tests.
- User lifecycle is two-stage: recoverable `archived` / `deactivated` / `active` status is written to Firestore by the Super Admin UI, and permanent delete is delegated to `/api/admin-delete-user` using Firebase Admin SDK after verifying the Google-auth ID token. Permanent delete removes the Auth user, user doc, and character docs, but keeps a deleted reusable username tombstone so recreating the same username restores the same public User ID/Character ID.
- `/api/admin-delete-status` is a non-secret readiness endpoint for the Admin UI. It reports whether Vercel has the Firebase Admin service-account env vars needed for privileged delete, so production can disable permanent delete when backend credentials are missing.
- All Admin routes share Dashboard's parchment, header, sidebar and footer. Below `1024px` navigation becomes a modal drawer; below `1200px` header actions use a disclosure. Relationship Map stacks below `768px`; list views use their documented compact/table/card variants. Board Info and User Detail are scroll-only, with no Layout toggle. Phone dialogs are bottom sheets; coarse-pointer tablets get 44px touch targets. See `ADMIN_PORTAL_IMPLEMENTATION.md` for section-specific disclosure behavior.
- Real private admin access requires Firebase Auth and deployed Firestore Security Rules.

### Native Player App

**2026-10-12 rebuild:** Expo SDK 57 / React Native 0.86 / Expo Router, native
player UI with the existing Coin Quest brand and website fonts. The previous
82-file app was retired with user approval; see `docs/rollback-parking-lot.md`.

**2026-10-16 presentation refresh, release pending:** the current source uses
system-native tabs under `/play`, with module roots in nested stacks and existing
detail/edit paths on the root stack. Existing illustrated scenes, local fonts
and focused character animation follow the latest mobile-web visual direction;
layout, keyboard entry and disclosures are adapted for native use. The shared
financial/data services below remain authoritative. See
`mobile/docs/native-refresh-2026-10-16/README.md` for current evidence and gates.

- `mobile/src/auth/`: Firebase username/password sessions, provisioning, recovery.
- `mobile/src/character/` and `src/player/`: character, Home, profile, progression and reminders.
- Other-character `/character?id=…` uses a read-only character/shared-board
  loader with an allowlisted public view model. It does not call the owner
  progression writer or read another account's private finance modules.
- Owner recovery display freshly checks `users/{uid}.recoveryHash` against an
  available owner-held key. The acknowledged raw key is kept best effort in
  this device's Keychain; no plaintext recovery field is added to Firestore.
- `SceneBackdrop`, `LivingArt`, `DateField` and `useSaveNavigation` own native
  presentation/lifecycle behavior without changing finance payloads. Undated
  existing expenses remain undated unless the user explicitly selects a date.
- `mobile/src/ledger/`: transactional Party Ledger, invitations, campaigns and file workflows.
- `mobile/src/modules/`: Debt Dragon, Treasury, Price Arena and backup/restore.
- `mobile/src/domain/canon.ts` imports `shared/pointy-logic.js` directly; no native-only financial or XP formula fork.
- Both clients share account/character/trip records and owner-scoped `playerModules/{uid}`. Web gameplay reads this document from the server and confirms explicit edits in a transaction.
- Development-only local QA uses a separately named Firebase app and
  `demo-coin-quest` Auth/Firestore emulators. Its recovery API call is disabled;
  Release rejects the QA flag and the signed-build wrapper forces production
  configuration. This does not change production Firebase identity or Rules.
- Native Files import is JSON-only. JSON backup and Excel report Share exports
  remain; Excel upload/template download and the Admin portal are excluded.
- Actual own-binary iPhone 17 Pro / iOS 26.5 Simulator flows and local-web/live-Firebase round trips are recorded in `docs/mobile-completion-worklist.md`. Source checks and browser tests supplement this native evidence.
- No Admin native screens. Native distribution is separate from the web/API release; no Android, physical-device or Store release claim.

## Shared Modules

- `shared/pointy-logic.js`: shared data normalization, split math, price math, class registry, level helpers, and character profile aggregation.
- `lang.js`: Thai/English shared labels.
- `shared/firebase-client.js`: shared Firebase app/Auth/Firestore initializer for static pages.
- `shared/account-scope.js`: account-scoped local storage helper. Module progress/cache keys derive from the active `pointy_auth_v1` account (`uid`, then User ID, then username) so a signed-in account does not inherit stale browser-wide progress.
- `shared/board-invites.js`: board invite payloads, 24-hour expiry, test-mode localStorage persistence, production `users/{uid}/boardInvites` writes, status updates, and active filtering.
- `shared/profile-hub.js` / `.css`: profile orchestrator for username/password Sign In/Sign Up, Firebase Auth + Firestore user/character binding, one-time Character Creation, topbar/mobile-drawer profile entry, My Boards, theme/language helpers, profile drawer events, and sign out.
- `shared/profile-session.js`: `?test=1` mode detection plus local auth/account storage helpers for `pointy_auth_v1` and `pointy_accounts_v1`.
- `shared/profile-auth.js`: username normalization, internal `@coinquest.local` email formatting, account login keys, and blocked account status helpers.
- `shared/profile-cloud.js`: Firebase Auth/Firestore/server timestamp access boundary for profile code.
- `shared/profile-recovery.js`: Recovery ID generation and hashing helpers.
- `shared/profile-backup.js`: account-tagged language and theme export/restore.
- `shared/profile-login.js`: Sign In/Sign Up and recovery reset form renderers.
- `shared/profile-character-create.js`: one-time Character Creation card and hero picker renderer.
- `shared/profile-drawer.js`: profile drawer recovery/account block renderers.
- `shared/profile-reminders.js`: reminder overlay renderer.
- `shared/profile-tour.js`: Welcome Tour step data and renderer.
- `shared/mobile-shell.js` / `.css`: phone-only hamburger drawer and bottom tab bar for Home/Compare, Split, Debt, Prices, and Treasury. Tablet/touch remains CSS-only in each surface plus shared profile CSS.
- `shared/first-load.js` / `.css`: illustrated entry scene, navigation skeleton
  and readiness holds. See `PLAYER_DESIGN_SYSTEM.md` for mode and timing.
- `shared/cloudinary-assets.js` and `shared/asset-urls.js`: production asset URL resolution.
  Production `?test=1` uses manifest-backed assets; local assets are forced only
  on localhost/private hosts or explicit `?assets=local`. The tiny
  `fallback-assets/` directory covers known production-only gaps while the
  larger `assets/` tree stays out of the Vercel payload.

Page-local helper globals:

- `trip/trip-utils.js`: Party Ledger utility layer for ID/code generation,
  theme persistence, HTML/attribute escaping, money formatting, and admin hash
  helpers. It deliberately avoids trip state and rendering.
- `admin/admin-utils.js`: Super Admin utility layer for escaping, cloning,
  user lifecycle status normalization, username/reset helpers, recovery hashing,
  and level display helpers. It deliberately avoids Firebase reads/writes and
  app state.

Shared modules are browser globals. Keep additions conservative and compatible with static script loading order.

Current profile boundary rule: `shared/profile-hub.js` orchestrates flows and event wiring; helper modules own isolated rendering, recovery/auth/session/cloud/backup utilities, and drawer/tour/reminder blocks. Preserve that split so individual slices can be reverted without rolling back the whole auth/profile stack.

## Identity Model

Current product model has separate identities:

- User ID: account/person identity. Production signups use Firebase Auth with username/password via an internal `@coinquest.local` auth email, then store profile data in `users/{uid}`. `?test=1` regression mode stores mirrors in `localStorage.pointy_auth_v1`.
- Character ID: playable hero identity, four digits, stored in trip participant maps and `characters/{id}`.
- Admin ID: Board Admin identity, can own multiple boards and intentionally repeat across boards.
- Board ID / Trip ID: four-digit route/document ID for a board.

The latest Claude loop implemented in the live static app treats one account as having one active character. The broader product model can still evolve toward multiple characters per user later. One user can still have many admin IDs. One admin ID can own many boards. Do not globally de-dupe Admin IDs unless the user changes the requirement.

Recovery ID is intentionally visible in the signed-in profile side panel for this small private app through the local signed-in mirror. Firestore stores only the recovery hash on owner-scoped `users/{uid}`; new writes delete/avoid the legacy public `usernames/{username}.recoveryHash` field. Regenerating a Recovery ID overwrites the owner-scoped hash immediately so older codes are invalid.

## Persistence

Normal mode:

- `trips/{id}`: Party Ledger board documents.
- `users/{uid}`: Firebase Auth account profile, public User ID, username, and active character pointer.
- `usernames/{username}`: public username lookup and internal Firebase Auth email pointer.
- `userIds/{userId}`: low-detail public User ID reservation used for collision
  checks without querying private `users/{uid}` records.
- `characters/{id}`: character records.
- `playerModules/{uid}`: owner-scoped shared state for Debt Dragon, Treasury, and Compare. The web bridge loads the latest account data if a transaction finds a newer version.
- `adminRevisions/{id}`: Super Admin publish logs.
- `users/{uid}/boardInvites/{inviteId}`: pending/responded board invites for real-character additions.

`firestore.rules` is the intended Rules source; Firebase deployment is separate
from Vercel and must be verified for each release. It keeps the
current real-account loop usable, includes a Super Admin helper for the
allowlisted Gmail `purich.wc@gmail.com`, makes `trips/{id}` signed-in-only,
restricts `users/{uid}` to owner/Super Admin access, blocks new raw Recovery ID
writes, restricts character writes to the owning account or Super Admin,
prevents username mapping takeover, permits only same-ID reclamation of reusable
deleted username/User ID tombstones, allows `playerModules/{uid}` owner
read/create/update, and restricts admin/recovery audit collections to Super
Admin. Deploy through `firebase.json` with `npx firebase-tools deploy --only
firestore:rules --project pointy-personal-toolkit`.

Local/test mode:

- `sessionStorage.pointy_test_trip_*`: test trip fixtures.
- `localStorage.<module-key>::<account-scope>`: account-scoped browser cache for profile streaks, character registry, trip snapshots, and the last opened trip. The startup scope helper removes legacy data keys for Debt Dragon, Treasury, and Compare.
- `localStorage.pointy_character_registry_v1`: legacy local character registry/cache for guest/test compatibility; signed-in accounts use the scoped variant.
- `localStorage.pointy_auth_v1`: local mirror of current auth account, including selected/created character. It is authoritative only in explicit `?test=1` regression mode; production rehydrates from Firebase Auth/Firestore.
- `localStorage.pointy_accounts_v1`: local Sign Up registry for `?test=1` regression mode only.
- `localStorage.pointy_theme`: global theme source of truth.
- `localStorage.coin_quest_ui_v1.theme`: compatibility mirror for older/shared UI.
- Explicit `?test=1` runs use browser fixtures for the three game modules. Browser preferences store language, theme, and visual effects.

Persistence changes require careful migration thinking and targeted tests at minimum.

See `data-contracts.md` for the practical shape of `trips`, `characters`, `adminRevisions`, production/test auth mirrors, local stores, and derived Character Profile data.

## Design Sources

The October 13 Home/navigation mockups supersede the restored design for the
website Home and shared player header only (1440/768/390px). The native app,
Admin, public Character Profile and game form layouts retain their prior direction.
`shared/home.js`/`.css`, `shared/navigation.css`, `shared/mobile-shell.js` and
`shared/quest-icons.js` are the current owners. The replaced mobile-shell CSS
and duplicated inline header/Home rules have been removed. Artwork provenance,
reference crops and current verification are in
`docs/navigation-redesign-2026-10-13/README.md`.

The previous restoration restored the full player Website and rebuilt Mobile
design immediately before the 12 October redesign, preserving current features
and backend. Admin retains its redesign. Player HTML again owns the original
inline styles from `b726368`; `shared/quest-design.css`, `character/design.css`
and `shared/player-brand.css` remain on disk but are detached from player pages.
`shared/quest-tokens.css` remains the Admin base. Native color roles are in `mobile/src/auth/ui.tsx`;
Mitr, IBM Plex Sans Thai and Chakra Petch remain common font families. See
`mobile/DESIGN_DIRECTION.md` and `docs/design-restoration-2026-10-12/README.md`.

Claude references govern explicitly requested visual ports, not an automatic
rollback of this direction. Files live outside Git and may have moved.

- Current verified local Downloads references on 2026-06-21 are `/Users/point/Downloads/CLAUDE.md`, `/Users/point/Downloads/HANDOFF.md`, `/Users/point/Downloads/MOBILE-EXPORTS.md`, `/Users/point/Downloads/Coin Quest Ledger (iOS App).html`, and `/Users/point/Downloads/Coin Quest Ledger (Android App).html`.
- Older recovery bundles, split zips, standalone Character/Profile HTML, and Admin HTML paths from earlier sessions are historical only unless they still exist on disk. Verify with `ls`/`find` before using them.
- Admin Portal's current visual and functional contracts are in `ADMIN_PORTAL_IMPLEMENTATION.md`; `ADMIN.md` routes to the live owners.

`archive/CLAUDE_RECOVERY.md` is currently ignored/deprecated by user instruction. Do not use it unless the user explicitly re-enables it.

See `claude-design-index.md` for the full reference map and per-surface notes.

## Testing And Deployment

Core commands:

```bash
npm run test:syntax
npm run test:assets
npm run test:unit
npm run test:e2e
npm test
npm run serve
```

Playwright projects cover desktop Chromium, tablet, and mobile. Responsive or shared-shell work should be checked across breakpoints. Use `TESTING_MATRIX.md` to choose the narrowest sufficient checks. After deploys that touch production routes/assets/admin shell, run `npm run smoke:prod` from `PROD_SMOKE_HARNESS.md`.

Authorized production release uses the single CI/CD writer:

```bash
npm test
git add <focused files>
git commit -m "<focused message>"
git push origin main
# Observe the exact full-SHA CI run and verify canonical alias promotion.
npm run smoke:prod
```

`.github/workflows/test.yml` runs web/backend and native-contract jobs before
production deploy. A missing-token skip is not successful promotion. Manual
recovery is documented in the runbook; never run it alongside the active writer.

See `DEPLOYMENT_AND_ROLLBACK_RUNBOOK.md` for CI/CD secrets, manual deploy, alias,
Firebase rules deploy, and rollback steps.

Native iOS build/install flow is intentionally separate from Vercel production. Before building for a real iPhone, verify both:

- Design parity: follow the approved brand/mobile redesign in `mobile/DESIGN_DIRECTION.md` and inspect actual native screens. Do not claim an absent historical export was verified.
- Backend parity: sign in or create a real Firebase test account and verify Firestore-backed account, character, Split, Debt Dragon, Treasury, and Compare flows are dynamic.

Then follow `mobile/IOS_BUILD_NOTES.md` for native build, Simulator installation and interaction. Physical-device signing/distribution is a separate release gate.

## Hard Invariants

- Keep the app static/no-build unless the user explicitly chooses a framework migration.
- Do not modify legacy inactive snapshots unless explicitly asked.
- Do not commit large Claude offline HTML/zip artifacts.
- Do not drop Party Ledger `sound.jsx` from Claude split references; SFX are WebAudio code there.
- Preserve i18n for user-facing text.
- Preserve newest user requirements over older handoffs.
- Preserve Firebase state shape unless doing a planned migration with regression coverage.
- Keep XP/level formulas centralized in `shared/pointy-logic.js` and documented in `leveling-canon.md`.
- Native app work must stay modular by screen/data/sheet/theme files; do not collapse `mobile/src/*` back into a monolithic `App.tsx`.
