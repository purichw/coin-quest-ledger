import assert from 'node:assert/strict';
import test from 'node:test';
import { selectTestPlan } from '../../scripts/ci-plan.mjs';

const base = 'a'.repeat(40);
const head = 'b'.repeat(40);
const ref = 'refs/heads/main';
const modified = filename => ({ filename, status: 'modified' });
const cleanRun = {
  id: 42, run_attempt: 2, head_sha: base, head_branch: 'main',
  event: 'push', status: 'completed', conclusion: 'success',
};
const passed = name => ({ name, status: 'completed', conclusion: 'success' });

async function plan({
  files = [modified('debt/design.css')],
  eventName = 'push',
  push = { before: base, after: head, ref },
  mergeBase = base,
  runs = [cleanRun],
  jobs = [passed('Test'), passed('Native contracts')],
} = {}) {
  return selectTestPlan({
    eventName, ref, head, push,
    async get(endpoint) {
      if (endpoint === `/compare/${base}...${head}?per_page=1`) {
        return { status: 'ahead', merge_base_commit: { sha: mergeBase }, files };
      }
      if (endpoint === `/actions/workflows/test.yml/runs?head_sha=${base}&branch=main&event=push&status=success&per_page=1`) {
        return { workflow_runs: runs };
      }
      assert.equal(endpoint, '/actions/runs/42/attempts/2/jobs?per_page=100');
      return { jobs };
    },
  });
}

test('page styles select only their browser specs on a verified base', async () => {
  const result = await plan({
    files: [modified('trip/settings.css'), modified('shared/price-arena.css')],
  });
  assert.equal(result.mode, 'focused');
  assert.deepEqual(result.checks, [{ name: 'Playwright (focused)', task: 'browser' }]);
  assert.deepEqual(result.specs, [
    'tests/e2e/board-settings.spec.mjs',
    'tests/e2e/price-arena.spec.mjs',
  ]);
});

test('logic, shared components, and workflow changes select the full suite even alongside CSS', async () => {
  for (const filename of [
    'trip/app.js', 'debt/app.js', 'shared/navigation.css', 'shared/player-controls.css',
    'firestore.rules', 'api/party-ledger.js', 'mobile/package.json', '.github/workflows/test.yml',
  ]) {
    const result = await plan({ files: [modified('debt/design.css'), modified(filename)] });
    assert.equal(result.mode, 'full', filename);
    assert.deepEqual(result.checks.filter(check => check.task === 'browser').map(check => check.shard),
      ['1/8', '2/8', '3/8', '4/8', '5/8', '6/8', '7/8', '8/8']);
    assert.ok(result.checks.some(check => check.task === 'web'));
    assert.ok(result.checks.some(check => check.task === 'native'));
  }
});

test('renames, deletions, divergent histories and inconclusive comparisons require full coverage', async () => {
  for (const changes of [
    { files: [{ filename: 'trip/board.css', previous_filename: 'shared/navigation.css', status: 'renamed' }] },
    { files: [{ filename: 'trip/board.css', status: 'removed' }] },
    { files: Array(300).fill(modified('debt/design.css')) },
    { files: [] },
    { mergeBase: head },
  ]) assert.equal((await plan(changes)).mode, 'full');
});

test('a missing, failed, skipped or wrong-revision baseline never allows a focused run', async () => {
  for (const changes of [
    { runs: [] },
    { runs: [{ ...cleanRun, head_sha: head }] },
    { runs: [{ ...cleanRun, status: 'in_progress', conclusion: null }] },
    { jobs: [passed('Native contracts')] },
    { jobs: [{ ...passed('Test'), conclusion: 'failure' }, passed('Native contracts')] },
    { jobs: [passed('Test'), { ...passed('Native contracts'), conclusion: 'skipped' }] },
  ]) assert.equal((await plan(changes)).mode, 'full');
});

test('the replacement workflow can inherit checks from a complete full or focused run', async () => {
  const full = await plan({ eventName: 'workflow_dispatch' });
  const complete = [passed('Test scope'), ...full.checks.map(check => passed(check.name))];
  assert.equal((await plan({ jobs: complete })).mode, 'focused');
  assert.equal((await plan({ jobs: [passed('Test scope'), passed('Playwright (focused)')] })).mode, 'focused');
  assert.equal((await plan({ jobs: complete.filter(job => job.name !== 'Playwright 8/8') })).mode, 'full');
});

test('pull requests, manual runs, and force pushes stay on the full suite', async () => {
  for (const eventName of ['pull_request', 'workflow_dispatch']) {
    assert.equal((await plan({ eventName })).mode, 'full');
  }
  assert.equal((await plan({ push: { before: base, after: head, ref, forced: true } })).mode, 'full');
  assert.equal((await plan({ push: { before: '0'.repeat(40), after: head, ref } })).mode, 'full');
});

test('GitHub API outages fall back to the full suite', async () => {
  const result = await selectTestPlan({
    eventName: 'push', ref, head, push: { before: base, after: head, ref },
    get: async () => { throw new Error('unavailable'); },
  });
  assert.equal(result.mode, 'full');
});
