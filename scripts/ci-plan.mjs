import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Each of these stylesheets is owned by one page or dialog. Shared shell,
// components, runtime code and everything outside this list take the full path.
const routeSpecs = new Map([
  ['shared/home.css', ['navigation-home']],
  ['shared/price-arena.css', ['price-arena']],
  ['debt/design.css', ['debt-dragon']],
  ['treasury/design.css', ['treasury', 'treasury-category', 'treasury-income']],
  ['trip/entry.css', ['split-entry']],
  ['trip/board.css', ['split-board', 'split-party-layout']],
  ['trip/settings.css', ['board-settings']],
  ['character/design.css', ['character-profile']],
]);

const sha = /^(?!0{40}$)[a-f0-9]{40}$/;
const shardCount = 8;
const checks = [
  ...Array.from({ length: shardCount }, (_, index) => {
    const shard = `${index + 1}/${shardCount}`;
    return { name: `Playwright ${shard}`, task: 'browser', shard };
  }),
  { name: 'Web and Firebase', task: 'web' },
  { name: 'Native contracts', task: 'native' },
];
const focusedChecks = [{ name: 'Playwright (focused)', task: 'browser' }];
const full = reason => ({ mode: 'full', reason, checks, specs: [] });

export async function selectTestPlan({ eventName, ref, head, push, get }) {
  const base = push?.before;
  if (eventName !== 'push' || ref !== 'refs/heads/main' || push?.ref !== ref ||
      push.created || push.deleted || push.forced || !sha.test(base) ||
      !sha.test(head) || push.after !== head || base === head) {
    return full('This event requires the full suite.');
  }

  try {
    // GitHub supplies up to 300 changed paths on the first page, including
    // deletions and renames. At the limit we cannot prove the list is complete.
    const comparison = await get(`/compare/${base}...${head}?per_page=1`);
    const files = comparison.files;
    if (comparison.status !== 'ahead' || comparison.merge_base_commit?.sha !== base ||
        !Array.isArray(files) || files.length === 0 || files.length >= 300) {
      return full('Could not establish a complete, forward diff.');
    }

    const specs = new Set();
    for (const file of files) {
      const matching = routeSpecs.get(file.filename);
      if (file.status !== 'modified' || !matching) return full('Diff includes changes outside page-owned styles.');
      for (const spec of matching) specs.add(`tests/e2e/${spec}.spec.mjs`);
    }

    // A push may supersede a cancelled or failed run. Check its exact base so
    // a CSS follow-up cannot carry untested changes from that run to production.
    const runs = await get(`/actions/workflows/test.yml/runs?head_sha=${base}&branch=main&event=push&status=success&per_page=1`);
    const run = runs.workflow_runs?.[0];
    if (run?.head_sha !== base || run.head_branch !== 'main' || run.event !== 'push' ||
        run.status !== 'completed' || run.conclusion !== 'success') {
      return full('The exact base has no successful main push run.');
    }
    const { jobs } = await get(`/actions/runs/${run.id}/attempts/${run.run_attempt}/jobs?per_page=100`);
    const passed = new Set(jobs.filter(job => job.status === 'completed' && job.conclusion === 'success')
      .map(job => job.name));
    const legacyChecks = passed.has('Test') && passed.has('Native contracts');
    const currentChecks = passed.has('Test scope') &&
      (passed.has(focusedChecks[0].name) || checks.every(check => passed.has(check.name)));
    if (!legacyChecks && !currentChecks) {
      return full('Required checks on the exact base could not be verified.');
    }

    return {
      mode: 'focused',
      reason: `Page-owned stylesheet changes after verified run ${run.id} at ${base}.`,
      checks: focusedChecks,
      specs: [...specs].sort(),
    };
  } catch {
    return full('GitHub could not provide the change or check history.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const env = process.env;
  const plan = await selectTestPlan({
    eventName: env.GITHUB_EVENT_NAME,
    ref: env.GITHUB_REF,
    head: env.GITHUB_SHA,
    push: JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')),
    get: async endpoint => {
      const response = await fetch(`${env.GITHUB_API_URL}/repos/${env.GITHUB_REPOSITORY}${endpoint}`, {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        },
        signal: AbortSignal.timeout(5_000),
      });
      if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
      return response.json();
    },
  });

  console.log(`${plan.mode}: ${plan.reason}`);
  if (plan.specs.length) console.log(plan.specs.join('\n'));
  appendFileSync(env.GITHUB_OUTPUT, [
    `checks=${JSON.stringify(plan.checks)}`,
    `specs=${JSON.stringify(plan.specs)}`,
    '',
  ].join('\n'));
}
