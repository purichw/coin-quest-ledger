import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../shared/module-cloud.js', import.meta.url), 'utf8');
const logic = readFileSync(new URL('../../shared/pointy-logic.js', import.meta.url), 'utf8');
const flush = () => new Promise(resolve => setImmediate(resolve));

async function harness(initial, { readError = null } = {}) {
  let uid = 'qa';
  let cloud = initial;
  let applied, panel, onRead, onCommit;
  const writes = [];
  const listeners = {};
  class Element {
    children = [];
    textContent = '';
    append(...elements) { this.children.push(...elements); }
    replaceChildren() { this.children = []; }
    setAttribute() {}
    remove() { if (panel === this) panel = undefined; }
    insertAdjacentElement(_, element) { panel = element; }
  }
  const account = { uid, characterId: '1234' };
  const ctx = vm.createContext({
    URLSearchParams, location: { search: '' }, structuredClone,
    console: { warn() {} },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init.detail; } },
    document: { documentElement: { lang: 'th' }, createElement: () => new Element(), querySelector: () => new Element(), body: new Element() }
  });
  ctx.window = ctx;
  ctx.addEventListener = (type, listener) => { listeners[type] = listener; };
  ctx.dispatchEvent = event => listeners[event.type]?.(event);
  ctx.PointyScope = { readAuth: () => account };
  const db = {
    collection: collection => ({ doc: id => ({ collection, id }) }),
    async runTransaction(action) {
      const pending = [];
      const result = await action({
        get: async ref => {
          if (ref.collection === 'users') return { exists: true, data: () => ({ status: 'active' }) };
          await onRead?.();
          return { data: () => ({ debt: cloud }) };
        },
        set: (ref, value, options) => pending.push({ ref, value, options })
      });
      await onCommit?.();
      for (const write of pending) {
        cloud = write.value.debt;
        writes.push(write);
      }
      return result;
    }
  };
  ctx.PointyFirebase = {
    auth: () => ({ currentUser: uid ? { uid } : null }),
    firestore: () => db,
    freshGet: async () => {
      if (readError) { const error = readError; readError = null; throw error; }
      return { data: () => ({ debt: cloud }) };
    },
    serverTimestamp: () => 123
  };
  vm.runInContext(logic, ctx);
  vm.runInContext(source, ctx);
  ctx.PointyModuleCloud.register({ field: 'debt', empty: () => ({ dragons: [] }), apply: value => { applied = value; } });
  await flush();
  return {
    get cloud() { return cloud; },
    set cloud(value) { cloud = value; },
    get applied() { return applied; },
    writes,
    get status() { return panel?.children[0]?.textContent || ''; },
    get actions() { return panel?.children.slice(1).map(button => button.textContent) || []; },
    retry: () => panel.children[1].onclick(),
    save: value => ctx.PointyModuleCloud.save(value),
    onRead: callback => { onRead = callback; },
    onCommit: callback => { onCommit = callback; },
    signOut: () => { uid = ''; listeners['pointy-auth-changed']({ detail: { signedIn: false } }); }
  };
}

test('first connection displays the account record without a write or browser snapshot', async () => {
  const h = await harness({ dragons: [{ id: 'account' }] });
  assert.equal(h.applied.dragons[0].id, 'account');
  assert.equal(h.writes.length, 0);
  assert.equal(h.status, '');
});

test('a missing account module is empty and stays absent until the player saves', async () => {
  const h = await harness(undefined);
  assert.equal(h.applied.dragons.length, 0);
  assert.equal(h.cloud, undefined);
  assert.equal(h.writes.length, 0);
  assert.equal(await h.save({ dragons: [{ id: 'created' }] }), true);
  assert.equal(h.cloud.dragons[0].id, 'created');
});

test('a save awaits server commit, blocks duplicate submissions and updates only its module', async () => {
  const h = await harness({ n: 0 });
  let release;
  const held = new Promise(resolve => { release = resolve; });
  h.onCommit(() => held);
  let confirmed = false;
  const pending = h.save({ n: 1 }).then(result => { confirmed = result; });
  await flush();
  assert.equal(confirmed, false);
  assert.equal(h.writes.length, 0);
  assert.equal(await h.save({ n: 2 }), false);
  release();
  await pending;
  assert.equal(confirmed, true);
  assert.equal(h.cloud.n, 1);
  assert.equal(h.writes.length, 1);
  assert.deepEqual(Array.from(h.writes[0].options.mergeFields), ['uid', 'characterId', 'schemaVersion', 'debt', 'updatedAt']);
});

test('a change from another tab is displayed automatically and cannot be overwritten by the stale submission', async () => {
  const h = await harness({ n: 0 });
  h.cloud = { n: 7 };
  assert.equal(await h.save({ n: 1 }), false);
  assert.equal(h.applied.n, 7);
  assert.equal(h.cloud.n, 7);
  assert.equal(h.writes.length, 0);
  assert.match(h.status, /ข้อมูลบัญชีล่าสุด/);
  assert.deepEqual(h.actions, ['ลองอีกครั้ง']);
  assert.equal(await h.save({ n: 8 }), true);
  assert.equal(h.cloud.n, 8);
  assert.equal(h.status, '');
});

test('sign-out during a transaction prevents writing the old owner document', async () => {
  const h = await harness({ n: 0 });
  h.onRead(() => h.signOut());
  assert.equal(await h.save({ n: 1 }), false);
  assert.equal(h.writes.length, 0);
  assert.equal(h.cloud.n, 0);
  assert.equal(h.applied.dragons.length, 0);
});

test('read failure blocks saves and retry loads the account without backend details', async () => {
  const h = await harness({ n: 0 }, { readError: new Error('FirebaseError: internal project/database details') });
  assert.match(h.status, /เชื่อมต่อไม่สำเร็จ/);
  assert.doesNotMatch(h.status, /Firebase|database/);
  assert.equal(h.applied, undefined);
  await h.retry();
  assert.equal(h.applied.n, 0);
  assert.equal(h.status, '');
});

test('failed server commit leaves the account record intact and requires a new submission', async () => {
  const h = await harness({ n: 0 });
  h.onCommit(() => { throw new Error('Firestore: unavailable'); });
  assert.equal(await h.save({ n: 1 }), false);
  assert.match(h.status, /บันทึกลงบัญชีไม่สำเร็จ/);
  assert.doesNotMatch(h.status, /Firestore/);
  assert.equal(h.cloud.n, 0);
  h.onCommit(undefined);
  await h.retry();
  assert.equal(h.applied.n, 0);
  assert.equal(h.writes.length, 0);
  assert.equal(await h.save({ n: 1 }), true);
  assert.equal(h.cloud.n, 1);
});
