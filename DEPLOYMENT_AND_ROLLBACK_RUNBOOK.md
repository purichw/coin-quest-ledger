# Deployment And Rollback Runbook

Last updated 2026-12-03

## Purpose

Use this when committing, pushing, deploying, verifying production, rolling back,
or changing CI/CD, Vercel, Firebase rules, or production env assumptions.

## Production Shape

- GitHub repo: `git@github.com:purichw/coin-quest-ledger.git`
- Main branch: `main`
- Production URL: `https://coinquestledger.vercel.app`
- Vercel project: `coinquestledger`
- Vercel project id: `prj_ZhaR03b1Ukx5Tzi8FPDH4IFI1fM3`
- Vercel org/team id: `team_YrvoFhGxq1xp83XzkHci5rNx`
- Firebase project id: `pointy-personal-toolkit`
- CI/CD workflow: `.github/workflows/test.yml`

### Canonical domain migration (2026-10-14)

The canonical origin is `https://coinquestledger.vercel.app`. Keep the existing
Vercel project ID and GitHub connection when renaming the Vercel project; a new
project would lose the existing production secrets and deployment history.
The canonical domain must be a verified production domain with no redirect.
Vercel automatically assigns the configured production domains and CI verifies
the canonical hostname against the new deployment. The cutover removed all five
legacy aliases. The retired canonical host returns 404 without a redirect, and fresh Google
Admin login passed on the new origin. Do not recreate retired aliases or add
an old-domain redirect during normal deploy/rollback operations.

Firebase Auth authorized domains include the new web hostname and exclude the
retired web hostname. The Firebase project ID and Firebase-hosted OAuth helper
domain remain unchanged; users and Firestore data are not migrated.
Browser storage/session state is origin-scoped,
so users may need to sign in again on the new hostname. Browser-only drafts on
the retired origin do not automatically transfer. Native source links and its
recovery endpoint must use the new hostname; existing installed binaries need
an updated build before their embedded links change.

Domain migration regression guard: `tests/unit/production-domain.test.mjs`.
Historical screenshots, capture manifests and archived handoffs record the
origin actually used at capture time and are not active production settings.
See [verified cutover evidence](docs/domain-migration-2026-10-14/README.md) for
the exact commit, CI run, deployment, alias inventory and native limits.

Do not commit `.vercel/project.json` values into new places. Store Vercel IDs
and tokens as GitHub/Vercel secrets.

## Local Preflight

Always start with:

```bash
git status -sb
git diff --stat
```

For docs-only changes:

```bash
git diff --check
```

Use the change-to-test map in `TESTING_MATRIX.md` for local checks. Check the
affected route for a page style change. For a CI/CD change, validate the
workflow and exercise both test scopes. GitHub Actions runs the release checks.

Use Node 24 from `mobile/.nvmrc` locally. If Playwright browsers were installed
in project artifacts, set `PLAYWRIGHT_BROWSERS_PATH=mobile/.artifacts/playwright`
from the root (or its absolute path). Emulator tests use `demo-coin-quest` only,
with no production credentials, and Java 17+ for pinned Firebase CLI 14.
Native source checks do not replace the Simulator gate in `mobile/AGENTS.md`.

## CI/CD Flow

1. **Select tests.** On a main push, `scripts/ci-plan.mjs` uses the complete
   diff and the exact previous revision's completed checks. Changes limited
   to the listed page-owned stylesheets use their desktop, tablet and mobile
   browser specs. Shared components, logic, configuration, unverified bases,
   pull requests and manual validation runs use the full suite.
2. **Run the checks in parallel.** The full suite runs all Playwright tests in
   eight shards with three workers per shard on GitHub's four-vCPU runners.
   [The shard planner](scripts/ci-playwright-shards.mjs) discovers the current
   tests and distributes them by measured duration. It spreads the independent
   account persistence cases across shards and keeps other files together
   within each browser project. Cases without timings use an estimate. Each job
   verifies Playwright resolves the assigned list before running it.
   Web syntax/asset/unit checks, isolated Firebase tests and native contracts
   run alongside them. The focused suite runs the selected Playwright specs
   in one job with the configured two workers. Browser jobs install the
   Chromium headless shell for the lockfile's Playwright version and verify
   it launches on the runner. If Chromium reports missing system libraries,
   the job installs them with Playwright and checks the launch again. Other
   launch errors fail the step.
3. **Deploy current main.** A main push releases after every selected job
   succeeds. The deploy job checks the current branch tip, builds in GitHub
   Actions, uploads the prebuilt output to Vercel and verifies the canonical URL
   points to the returned deployment. Production jobs queue one at a time and
   skip revisions superseded while waiting.

When the checked-in `firestore.rules` differs from the active website's source
or the comparison is unavailable, the workflow stages the candidate with
`--skip-domain`. Publish and verify the matching Rules before promoting that
deployment with `vercel promote`.

`vercel.json` disables Git integration auto-deploys with `git.deploymentEnabled:
false`; otherwise Vercel creates a second deployment before CI finishes. There
is one intended production writer: this workflow. Do not start a duplicate manual
deployment while it is still running. Native source is pushed with the repository;
this workflow does not publish an iOS/Android package or an OTA update.

Reference: [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration).

`.vercelignore` excludes mobile, QA evidence, tests, internal documentation and
versioned onboarding skills.
It includes `assets/`: production now uses the same checked-in art as native.
Cloudinary remains an explicit `?assets=cloud` diagnostic path, not the default.

### Timing and diagnosis

Before sharding, the five latest successful main runs took about 17–22 minutes.
Measure focused and full runs separately under the new workflow. Compare the
longest test job, deploy start, Vercel build readiness and the canonical URL.
Inspect the active phase and recent log timestamps; GitHub's live job page can
show progress before CLI log downloads become available.
For Chromium setup, distinguish the browser download from the system package
fallback in the step log. In the full run for `1db097d`, the slowest setup took
5 minutes 4 seconds. Ubuntu package downloads took 4 minutes 1 second and the
Chromium and FFmpeg downloads took about 4 seconds.
In the full run for `4e3ddcc`, Chromium setup took 5–8 seconds per job.
With two workers per shard, the browser test step took 71–212 seconds.
Shard 6/8 ran tests for 212 seconds, with most of its time spent in account
persistence scenarios. Shard 8/8 finished last after a later test start.
With three workers in [the full run for `0eb48c6`](https://github.com/purichw/coin-quest-ledger/actions/runs/47031526144),
the test steps ranged from 59 to 177 seconds. Account persistence used 373 of
513 measured worker-seconds in shard 6/8. The
[timing profile](scripts/ci-playwright-timings.json) uses that run's individual
account case durations and average case durations per file and browser project.
Refresh it from a comparable successful full run if the load becomes uneven.
Compare the browser steps separately from checkout and deployment.
Use a full commit SHA when filtering runs; short-SHA filters can miss a run.
Investigate immediately on a failed assertion, wrong SHA or
authentication error; inspect after 3 minutes with no run, 5 minutes queued with
no progress, or 2 minutes with promotion pending after checks/build are ready.
Inspect the current step and causal log before any retry. Never repeat an
uncertain push/deploy without checking remote state.

Required GitHub Actions secrets:

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

## Manual Production Deploy

Use for an authorized release when CI needs manual recovery. Use a checked
revision and follow the same Firestore Rules comparison before promoting.

```bash
vercel pull --yes --environment=production
vercel build --prod
deployment_url="$(vercel deploy --prebuilt --prod)"
vercel inspect coinquestledger.vercel.app --format json
curl -fsSL https://coinquestledger.vercel.app/ | rg "Coin Quest|Quest"
```

Confirm the canonical deployment is ready and matches `$deployment_url`.
Use `vercel deploy --prebuilt --prod --skip-domain` for a staged Rules rollout.

For route-specific changes, curl or browser-verify the changed route too:

```bash
curl -fsSL https://coinquestledger.vercel.app/trip/ | rg "Party|Quest|Ledger"
curl -fsSL https://coinquestledger.vercel.app/admin/ | rg "Super Admin|Admin"
```

After production deploys that touch routes, assets, admin shell, or responsive
behavior, run the production smoke harness:

```bash
npm run smoke:prod
```

See `PROD_SMOKE_HARNESS.md` for the no-production-mutation policy, covered
routes, screenshot output, and failure rules.

## Firebase Rules Deploy

Rules are not deployed by the Vercel workflow. If `firestore.rules` changes,
deploy explicitly:

```bash
npx firebase-tools deploy --only firestore:rules --project pointy-personal-toolkit
```

After rules deploy, verify affected live auth/data paths. See
`SECURITY_AND_FIREBASE_RULES.md`.

For managed Party Ledger changes, wait for the tested Vercel candidate to be
ready, record the active Rules release, then activate and verify the candidate
Rules before promoting the web candidate. This protects managed boards before
the new web API starts writing them. Use the candidate URL from the same CI run.

For the October shared-backend rollout, publish the atomic-signup/invite clients
and APIs before tightening Rules. Deploy Rules as soon as the web CI promotion
succeeds; the short interval retains old access policy and must be reported if
Rules fail. Preserve the prior Rules release/source before changing it, then
compare the active Rules source with this commit. Old open browser tabs may need
reload because multi-document writes now have to satisfy the new atomic contract.
Do not mix code promotion with the separate legacy board ACL/public-hash migration.

`accountRecoveryLimits.expiresAt` supports optional physical TTL cleanup.
The 2026-10-12 preflight found billing disabled and no TTL policy on this project.
[Firestore TTL deletes require billing](https://firebase.google.com/docs/firestore/pricing).
Do not enable billing as part of a code deploy. Rate-limit windows expire
logically in the handler; physical cleanup is deferred until separately enabled.
This means old digest documents can remain stored, but not keep an expired lockout.

## Rollback

Vercel app rollback:

1. Find the last known-good deployment.
2. Alias it back to production:

```bash
vercel alias set <known-good-deployment-url> coinquestledger.vercel.app
```

3. Verify production route markers and at least one affected interaction.
4. Create a follow-up commit or revert only after preserving any user changes.

Git rollback:

- Prefer a normal revert commit over destructive reset:

```bash
git revert <bad-commit-sha>
git push origin main
```

Firebase rules rollback:

- Revert `firestore.rules` in git;
- deploy rules again with Firebase CLI;
- verify affected live flows.

Data rollback:

- No broad Firestore data rollback is currently documented.
- For destructive user actions, consult `adminDeleteRequests` audit docs and
  tombstones before attempting manual repair.
- Export or inspect affected documents before manual mutation.

## Release Report Template

Include:

- commit SHA;
- branch pushed;
- tests run and result;
- deployment URL or CI run status;
- production alias status;
- routes/interactions verified;
- Firebase rules deploy status when relevant;
- skipped checks and residual risk.
