# Testing Matrix

Last updated 2026-12-01

## Purpose

Use this to choose the minimum responsible verification for a change. It keeps
test expectations out of scattered handoff notes.

[Web Test Cases and Test Results](https://docs.google.com/spreadsheets/d/1-YN5AuWdmxpvdIE9s42wg13TEoHUOOElGTLu2RKe5xg/edit?gid=0#gid=0)
link the checks to approved requirements. Append each execution with its
fixture, revision and evidence so prior runs remain available.

## Commands

```bash
npm run test:syntax
npm run test:assets
npm run test:unit
npm run test:backend
npm run test:e2e
npm run smoke:prod
npm test
npm run serve
```

`npm test` runs syntax, asset, unit, and Playwright e2e tests.
`npm run test:backend` separately starts isolated Auth/Firestore emulators using
`firebase.test.json` and runs `tests/backend/`. It guards against production,
uses `demo-coin-quest`, stores artifacts under `mobile/.artifacts/backend-emulator`
and requires Java 17+ with Firebase CLI 14. CI uses Java 21. Expected permission
denials from negative Rules assertions are not test failures.

`npm run smoke:prod` runs the non-mutating production browser smoke harness
documented in `PROD_SMOKE_HARNESS.md`. Run it after production deploys or
production-facing asset/route/admin-shell changes.

`npm run test:syntax` checks live browser globals plus Node/API/script/E2E
module syntax, including `tests/e2e/helpers/`.

Playwright runs desktop Chromium, tablet `820 x 1180`, and mobile Pixel 5 by
default. For Claude-to-a-tee or mobile-web work, add browser screenshots with
the relevant iPhone widths from `$mobile-web-qa` / `CLAUDE_TO_A_TEE_QA.md`.

## Change-To-Test Map

| Change | Minimum verification |
| --- | --- |
| Docs only | `git diff --check` |
| Small copy/static HTML edit | `npm run test:syntax` |
| CSS-only visual tweak | `npm run test:syntax` plus browser spot-check of affected route |
| Claude-to-a-tee visual work | `CLAUDE_TO_A_TEE_QA.md`, browser reference inspection, `vercel:agent-browser` screenshots, relevant syntax/e2e |
| Shared mobile shell/profile topbar | targeted browser checks on phone/tablet/desktop plus relevant e2e |
| Party Ledger UI | Split e2e around the touched flow |
| Settlement/split math | `npm run test:unit` locally and full CI before deploy |
| Invite/guest/reminders | `npm run test:syntax`, `npm run test:unit`, targeted invite Playwright test |
| Character/Profile aggregation | `npm run test:unit`, Character Profile e2e |
| Account-only Debt Dragon, Treasury and Price Arena | `module-cloud` and `profile-backup` unit tests, plus the account-only cases in `account-persistence.spec.mjs` |
| Shared loading and navigation | `first-load.spec.mjs` and `loading-readiness.spec.mjs` cover the three-second scene, slow readiness, internal skeletons and retry |
| Auth/signup/recovery | targeted profile e2e, `npm run test:backend`, affected native contracts/Simulator |
| Production domain / auth origin | `tests/unit/production-domain.test.mjs`, affected native URL contracts, Firebase authorized domains and fresh Google Admin login; for release verify exact SHA/alias, new routes and retired-host behavior |
| Admin Portal | Admin e2e group; usually full `npm test` |
| Admin cleanup / safe operations | `admin-flow-audit.spec.mjs`: continuous typing, Archive/Reopen persistence, JSON export redaction, modal cancellation/focus, invalid values, quota failure, corrupt drafts and incomplete server reads |
| Admin delete backend | `tests/unit/admin-delete-user.test.mjs`; real Firebase e2e only with env |
| Large refactor | targeted local checks and full CI before deploy. Update `REFACTOR_READINESS_AUDIT.md` when gates change |
| Firestore rules | `npm run test:backend`, explicit deploy, active Rules source comparison and scoped live access checks |
| Asset/class/skin registry | `npm run test:assets`, render affected picker/profile |
| Production asset resolver or `.vercelignore` | `npm run test:assets`, local browser smoke, deploy, then `npm run smoke:prod` |
| Debt Dragon math | Debt unit tests and Debt e2e |
| Treasury web | Home/Treasury e2e |
| Native source | from `mobile/`: `npm run typecheck`, `npm run lint`, `node --test tests/*.test.mjs` |
| Native bundle | `npx expo export --platform ios --output-dir .artifacts/ios-export`; not Simulator evidence |
| Native flow | own binary on Simulator, tap/back/keyboard/save/reopen/relaunch as relevant; see `mobile/IOS_BUILD_NOTES.md` |
| Commit/push/deploy | use the relevant local checks above; GitHub Actions chooses the main push suite |

## CI Scopes

A main push limited to the page-owned CSS files listed in
[`scripts/ci-plan.mjs`](scripts/ci-plan.mjs) takes the focused path when its
exact base has passed the required checks. CI runs the matching specs on all
three browser profiles. Diffs with shared CSS, shared components, runtime
logic or any file outside the map take the full path, as do pull requests
and manual runs.

The full path runs the same checks as `npm test` and the isolated Firebase and
native contract suites. Playwright splits its tests across eight concurrent
jobs. See [the deploy runbook](DEPLOYMENT_AND_ROLLBACK_RUNBOOK.md#cicd-flow)
for the production checks.

## Useful Targeted Tests

Web coverage is split into focused files:
`navigation-home`, `player-consistency`, `split-entry`, `split-board`,
`character-profile`, `welcome-tour`, `first-load`, `debt-dragon`, `price-arena`
and `treasury`. Auth/signup/creation and Firebase transport fault injection live
in `account-persistence`; invalid inputs remain in `frontend-validation`.
The legacy `coin-quest-ledger` integration file still owns cross-module financial,
import/export, identity, permissions and responsive regression contracts.

Auth composition captures are separate Login, Sign Up and Recovery cases at
each width. Keep all screenshots/assertions and the normal 30-second budget;
high-DPI mobile captures at desktop widths can exhaust a combined-case budget.
When an isolated test server uses another port, align both the Playwright base
URL and the origin filter in `first-load.spec.mjs`; do not modify an unrelated
running server or interpret its port mismatch as an application failure.

When adapting tests to the current UI, open responsive disclosures with their
real buttons, use `expandBoardSection` for log/settlement where needed, and use
the offer dialog for Price Arena drafts. Keep persistence/math/validation
assertions; do not replace user interaction with forced clicks or remove checks
just because the layout changed. Mobile recent boards intentionally preview one
item until “View all”.

Keep redirected release logs outside `test-results/`: Playwright clears its
output directory at startup. Use `mobile/.artifacts/release-<date>/` locally.

```bash
node --test tests/unit/pointy-logic.test.mjs
node --test tests/unit/admin-delete-user.test.mjs
npx playwright test tests/e2e/coin-quest-ledger.spec.mjs --grep "pins the signed-in account hero and invites others by Character ID"
npx playwright test tests/e2e/coin-quest-ledger.spec.mjs --grep "super admin"
npx playwright test tests/e2e/coin-quest-ledger.spec.mjs --grep "character profile"
npx playwright test tests/e2e/coin-quest-ledger.spec.mjs --grep "Debt Dragon"
```

## Browser Verification

Use browser verification when:

- visual fidelity matters;
- the change touches responsive layout, modals, overlays, keyboard-sensitive
  forms, scrolling, safe areas, sticky/fixed UI, or mobile shell;
- a dev server is running;
- the user asks to verify, deploy, or match Claude Design.

Use:

- `browser:control-in-app-browser` for offline Claude/reference inspection;
- `vercel:agent-browser` for implementation interaction/screenshots;
- WebKit/real Safari when making Safari-specific claims.

## Real Firebase E2E

The real account lifecycle Playwright test is skipped unless the environment is
explicitly configured:

```bash
POINTY_REAL_FIREBASE_E2E=1 FIREBASE_SERVICE_ACCOUNT_JSON='<json>' npm run test:e2e
```

Use this only when intentionally testing live Firebase account lifecycle. It can
create and delete real dummy accounts through the Admin SDK cleanup path.

Do not run client-only live signup as a default substitute: owners can create and
update their own profile documents, but only Super Admin can fully delete the
Auth user and Firestore `users`, `characters`, `usernames`, and `playerModules`
records. The self-cleaning real-account test needs the service account env.

Admin Portal production auth is Firebase Google Auth. Browser regression should
use the existing `/admin/?test=1` harness rather than adding a broad production
dev-login path.

## Reporting

For final answers and release notes, report:

- exact commands run;
- pass/fail result;
- browser/device coverage;
- skipped checks and why;
- any residual risk.
