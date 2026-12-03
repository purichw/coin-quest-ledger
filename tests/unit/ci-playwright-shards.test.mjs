import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planShards } from '../../scripts/ci-playwright-shards.mjs';

const account = 'account-persistence.spec.mjs';
const timings = {
  projectOrder: ['chromium', 'mobile'],
  specMeanMs: { [account]: [2_000, 3_000], 'treasury.spec.mjs': [1_000, 1_500] },
  accountPersistenceMs: { 'Sign in': [9_000, 8_000], 'Recover account': [7_000, 11_000] },
};

test('splits account persistence by measured duration for each browser project', () => {
  const cases = [
    { id: 'desktop-sign-in', file: account, project: 'chromium', titles: ['Sign in'] },
    { id: 'mobile-sign-in', file: account, project: 'mobile', titles: ['Sign in'] },
    { id: 'desktop-recover', file: account, project: 'chromium', titles: ['Recover account'] },
    { id: 'mobile-recover', file: account, project: 'mobile', titles: ['Recover account'] },
  ];

  const shards = planShards(cases, timings, 2);
  assert.deepEqual(shards.map(shard => shard.estimatedMs), [18_000, 17_000]);
  assert.deepEqual(shards.map(shard => shard.groups.map(group => group.tests[0].id)), [
    ['mobile-recover', 'desktop-recover'],
    ['desktop-sign-in', 'mobile-sign-in'],
  ]);
});

test('keeps grouped tests together and assigns each case even without timings', () => {
  const cases = [
    { id: 'category', file: 'treasury.spec.mjs', project: 'chromium', titles: ['Category'] },
    { id: 'bill', file: 'treasury.spec.mjs', project: 'chromium', titles: ['Bill'] },
    { id: 'new', file: 'new.spec.mjs', project: 'chromium', titles: ['New test'] },
    { id: 'nested-a', file: account, project: 'mobile', titles: ['Account flow', 'First step'] },
    { id: 'nested-b', file: account, project: 'mobile', titles: ['Account flow', 'Second step'] },
  ];

  const shards = planShards(cases, timings, 2);
  assert.deepEqual(shards.map(shard => shard.estimatedMs), [6_000, 3_500]);
  const groups = shards.flatMap(shard => shard.groups);
  assert.deepEqual(groups.map(group => group.tests.map(entry => entry.id)), [
    ['nested-a', 'nested-b'],
    ['category', 'bill'],
    ['new'],
  ]);
  assert.deepEqual(groups.map(group => group.selector), [
    '[mobile] › account-persistence.spec.mjs › Account flow',
    '[chromium] › treasury.spec.mjs',
    '[chromium] › new.spec.mjs',
  ]);
});
