import { deepStrictEqual } from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const accountSpec = 'account-persistence.spec.mjs';
const defaultTestMs = 1_500;

export function planShards(tests, timings, count) {
  const groups = new Map();
  for (const test of tests) {
    const splitAccount = test.file === accountSpec;
    // Keep any nested suite together. Only the top-level account cases are split.
    const selector = [`[${test.project}]`, test.file, ...(splitAccount ? test.titles.slice(0, 1) : [])].join(' › ');
    const projectIndex = timings.projectOrder.indexOf(test.project);
    const caseMs = splitAccount ? timings.accountPersistenceMs[test.titles.join(' › ')]?.[projectIndex] : undefined;
    const estimatedMs = caseMs ?? timings.specMeanMs[test.file]?.[projectIndex] ?? defaultTestMs;

    if (!groups.has(selector)) groups.set(selector, { selector, estimatedMs: 0, tests: [] });
    const group = groups.get(selector);
    group.estimatedMs += estimatedMs;
    group.tests.push(test);
  }

  const shards = Array.from({ length: count }, () => ({ estimatedMs: 0, groups: [] }));
  for (const group of [...groups.values()].sort((a, b) => b.estimatedMs - a.estimatedMs)) {
    const lightest = shards.reduce((a, b) => a.estimatedMs <= b.estimatedMs ? a : b);
    lightest.groups.push(group);
    lightest.estimatedMs += group.estimatedMs;
  }
  return shards;
}

function discoveredTests(suite, parents = []) {
  const tests = (suite.specs ?? []).flatMap(spec => spec.tests.map(test => ({
    id: spec.id,
    file: spec.file,
    project: test.projectName,
    titles: [...parents, spec.title],
  })));
  return tests.concat((suite.suites ?? []).flatMap(child => discoveredTests(child, [...parents, child.title])));
}

function listTests(...args) {
  const cli = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
  const output = execFileSync(process.execPath, [cli, 'test', '--list', '--reporter=json', ...args], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  const report = JSON.parse(output);
  if (report.errors.length) throw new Error(report.errors.map(error => error.message).join('\n'));
  return report.suites.flatMap(suite => discoveredTests(suite));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , shardArg, listPath] = process.argv;
  const [, index, count] = /^(\d+)\/(\d+)$/.exec(shardArg ?? '') ?? [];
  if (!listPath || !(Number(index) >= 1 && Number(index) <= Number(count))) {
    throw new Error('Usage: node scripts/ci-playwright-shards.mjs <shard/count> <test-list-path>');
  }

  const timings = JSON.parse(readFileSync(new URL('./ci-playwright-timings.json', import.meta.url), 'utf8'));
  const shard = planShards(listTests(), timings, Number(count))[Number(index) - 1];
  const expected = shard.groups.flatMap(group => group.tests);
  writeFileSync(listPath, shard.groups.map(group => group.selector).join('\n') + '\n');
  const actual = listTests('--test-list', listPath);
  const testIds = tests => tests.map(test => `${test.project}:${test.id}`).sort();
  deepStrictEqual(testIds(actual), testIds(expected), `Playwright resolved a different test list for shard ${shardArg}`);

  const accountCases = actual.filter(test => test.file === accountSpec).length;
  console.log(`Shard ${shardArg}: ${actual.length} tests (${accountCases} account persistence), ${Math.round(shard.estimatedMs / 1000)} estimated worker-seconds.`);
}
