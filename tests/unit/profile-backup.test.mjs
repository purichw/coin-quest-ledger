import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

function backup() {
  const store = new Map([['pointy_auth_v1', '{"uid":"qa"}'], ['pointy_admin_owner_token_v1', 'secret'], ['lang', 'th'], ['pointy_compare_v2::uid_qa', '[]'], ['pointy_compare_v2::uid_other', '[]']]);
  const window = { PointyScope: { readAuth: () => ({ uid: 'qa' }), key: key => `${key}::uid_qa` } };
  vm.runInNewContext(fs.readFileSync(new URL('../../shared/profile-backup.js', import.meta.url), 'utf8'), { window, localStorage: { get length() { return store.size; }, key: n => [...store.keys()][n], getItem: k => store.get(k) } });
  return window.PointyProfileBackup;
}
test('backup only exports and restores browser preferences from current and legacy files', () => {
  const api = backup(); assert.deepEqual(Object.keys(api.collect()), ['lang']);
  const data = { __coin_quest_backup: 1, keys: { lang: 'th', pointy_auth_v1: '{"uid":"qa"}', pointy_admin_owner_token_v1: 'injected', 'pointy_compare_v2::uid_qa': '[]' } };
  assert.deepEqual(Object.keys(api.validateBackup(data)), ['lang']);
  assert.throws(() => api.validateBackup({ ...data, uid: 'other' }));
  assert.throws(() => api.validateBackup({ ...data, keys: { arbitrary: 'value' } }));
});
test('an old finance-only backup cannot restore any browser keys', () => {
  const api = backup();
  const data = { __coin_quest_backup: 2, uid: 'qa', keys: { 'pointy_treasury_v1::uid_qa': JSON.stringify({ month: '2026-10', income: 100 }) } };
  assert.throws(() => api.validateBackup(data));
});
