import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { boardSettingsTrigger } from './helpers/coin-quest-helpers.mjs';

async function capturePlayer(page, path) {
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path });
}

// Exercise the real production-mode frontend, replacing only Firebase transport.
// No production account or bypass mode is involved in these fault-injection tests.
async function installCloud(page, { existing = false, delayed = false, signedOut = false, ownedBoard = false, moduleError = false, authError = '', authDelay = false, newAccount = false, characterDelay = false, recoveryAccount = false } = {}) {
  await page.route('https://www.gstatic.com/firebasejs/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/shared/firebase-client.js', route => route.fulfill({ contentType: 'application/javascript', body: `(${cloudFixture.toString()})(${JSON.stringify({ existing, delayed, signedOut, ownedBoard, moduleError, authError, authDelay, newAccount, characterDelay, recoveryAccount })})` }));
}

test('shared loading scene releases the real login gate without losing focus', async ({ page }, testInfo) => {
  await installCloud(page, { signedOut: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  let held;
  await page.route('**/assets/home-reference/crest.webp', route => new Promise(resolve => { held = { route, resolve }; }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.auth-entry')).toBeVisible();
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await expect(page.locator('[data-first-load]')).toBeFocused();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.locator('.first-load-scene').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  const output = testInfo.outputPath('loading-home-auth-1440.png');
  await page.screenshot({ path: output, animations: 'disabled' });
  const qa = path.resolve(process.env.POINTY_QA_DIR || 'docs/loading-readiness-2026-10-14/qa');
  await fs.mkdir(qa, { recursive: true });
  await fs.copyFile(output, path.join(qa, 'loading-home-auth-1440.png'));
  await expect.poll(() => Boolean(held)).toBe(true);
  await held.route.continue(); held.resolve();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('#auth-title')).toBeFocused();
  await page.getByRole('tab', { name: 'สมัครสมาชิก', exact: true }).click();
  await expect(page.locator('[data-login-name]')).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/first-load-(boot|open)/);
});
function cloudFixture({ existing, delayed, signedOut, ownedBoard, moduleError, authError, authDelay, newAccount, characterDelay, recoveryAccount }) {
  const user = { uid: 'qa-persistence', email: 'qa.persistence@coinquest.local' };
  const hero = { id: '8899', name: 'Existing TEST Hero', class: 'warrior', gender: 'male', ownerUid: user.uid, xp: 321 };
  const initial = { uid: user.uid, username: 'qa.persistence', userId: '8899', name: 'TEST Account', status: 'active', ...(existing ? { character: hero, characterId: hero.id } : {}) };
  const records = JSON.parse(sessionStorage.getItem('qa-cloud-records') || 'null') || (newAccount ? {} : { ['users/' + user.uid]: initial, ...(existing ? { 'characters/8899': hero } : {}), ...(ownedBoard ? { 'trips/4466': { tripName: 'TEST UID-owned board', participants: [], expenses: [], access: { ownerUids: [user.uid] }, admin: { adminName: 'Old nickname' } } } : {}) });
  let release; const ready = delayed ? new Promise(r => { release = r; }) : Promise.resolve();
  window.qaReleaseAccount = () => release?.();
  window.qaRecords = records; window.qaCharacterWrites = 0; window.qaModuleReads = 0; window.qaModuleWrites = 0;
  const snapshot = path => ({ exists: !!records[path], id: path.split('/').pop(), data: () => structuredClone(records[path]) });
  function collection(path) {
    const query = { get: async () => { if (path === 'trips' && window.qaFailBoardRead) throw new Error('TEST read unavailable'); const docs = Object.keys(records).filter(key => key.startsWith(path + '/') && !key.slice(path.length + 1).includes('/')).map(key => snapshot(key)); return { docs, empty: !docs.length, forEach(fn) { docs.forEach(fn); } }; }, where: () => query, orderBy: () => query, limit: () => query,
      doc: id => ({ path: path + '/' + id, collection: name => collection(path + '/' + id + '/' + name), get: async () => {
        if (path === 'users') {
          await ready;
          if (window.qaFailAccountRead) throw Object.assign(new Error('TEST account unavailable'), { code: 'unavailable' });
        }
        return snapshot(path + '/' + id);
      } }) };
    return query;
  }
  const db = { collection, runTransaction: async callback => {
    const writes = [];
    const result = await callback({ get: async ref => snapshot(ref.path), set: (ref, value, opts) => writes.push([ref.path, value, !!(opts?.merge || opts?.mergeFields)]), update: (ref, value) => writes.push([ref.path, value, true]) });
    if (writes.some(([path]) => path.startsWith('characters/'))) {
      window.qaCharacterWrites++;
      if (characterDelay) await new Promise(resolve => { window.qaReleaseCharacter = resolve; });
      if (window.qaCharacterWrites === 1 && !newAccount && writes.some(([path]) => path.startsWith('characters/') && !records[path])) {
        throw Object.assign(new Error('simulated network failure'), { code: 'unavailable' });
      }
    }
    if (writes.some(([path]) => path.startsWith('trips/')) && window.qaFailBoardWrite) { window.qaFailBoardWrite = false; throw new Error('TEST board write unavailable'); }
    if (writes.some(([path]) => path.startsWith('playerModules/'))) {
      if (window.qaHoldModuleWrite) await new Promise(resolve => { window.qaReleaseModuleWrite = resolve; });
      if (window.qaFailModuleWrite) throw new Error('TEST module write unavailable');
      window.qaModuleWrites++;
    }
    writes.forEach(([path, value, merge]) => { records[path] = merge ? { ...records[path], ...value } : value; });
    sessionStorage.setItem('qa-cloud-records', JSON.stringify(records)); return result;
  } };
  async function partyLedger(action, { boardId, title, state, includeArchived = false } = {}) {
    await ready;
    if (action === 'list') {
      const { docs } = await collection('trips').get();
      const entries = docs.map(doc => ({ id: doc.id, data: doc.data(), role: 'owner' }))
        .filter(({ data }) => data.access?.ownerUids?.includes(user.uid) && (includeArchived || !data.archived))
        .sort((a, b) => (b.data.updatedAt || 0) - (a.data.updatedAt || 0));
      return { entries, notices: [] };
    }
    const ref = db.collection('trips').doc(boardId);
    if (action === 'exists') return { exists: snapshot(ref.path).exists };
    if (action === 'create' || action === 'save') {
      await db.runTransaction(async tx => {
        const doc = await tx.get(ref);
        if (action === 'save') {
          if (!doc.exists) throw new Error('board-unavailable');
          tx.update(ref, { ...state, updatedAt: Date.now() });
          return;
        }
        if (doc.exists) throw new Error('board-exists');
        const character = records['users/' + user.uid]?.character;
        tx.set(ref, { tripName: title, participants: character ? [character.name] : [], expenses: [],
          characterIds: character ? { [character.name]: character.id } : {},
          access: { ownerUids: [user.uid] }, admin: { characterId: character?.id || '' }, updatedAt: Date.now() });
      });
    } else if (action !== 'read') {
      throw new Error('Unhandled fixture ledger action ' + action);
    }
    const board = snapshot(ref.path).data();
    if (!board) throw new Error('board-unavailable');
    const person = Object.keys(board.characterIds || {}).find(name => board.characterIds[name] === hero.id) || '';
    const role = board.access?.ownerUids?.includes(user.uid) ? 'owner' : 'visitor';
    return { view: { id: boardId, title: board.tripName, role, board: role === 'owner' ? board : undefined,
      person, roster: person ? [{ uid: user.uid, name: person, characterId: hero.id, leftAt: null }] : [],
      revision: 1, status: 'open', tracking: true, history: [], requests: [], pending: [] } };
  }
  window.qaAuthCalls = 0;
  const failAuth = async () => { window.qaAuthCalls++; if (authDelay) await new Promise(resolve => { window.qaReleaseSignIn = resolve; }); throw Object.assign(new Error('Unexpected auth request'), { code: authError }); };
  const acceptAuth = async email => { window.qaAuthCalls++; user.email = email; auth.currentUser = user; sessionStorage.setItem('qa-signed-in', JSON.stringify(user)); return { user }; };
  const auth = { currentUser: JSON.parse(sessionStorage.getItem('qa-signed-in') || 'null') || (signedOut ? null : user), onAuthStateChanged: callback => { setTimeout(() => callback(auth.currentUser), 0); return () => {}; }, signOut: async () => { auth.currentUser = null; sessionStorage.removeItem('qa-signed-in'); }, signInWithEmailAndPassword: newAccount || recoveryAccount ? acceptAuth : failAuth, createUserWithEmailAndPassword: newAccount ? acceptAuth : failAuth };
  window.firebase = { apps: [{}], auth: () => auth, firestore: Object.assign(() => db, { FieldValue: { serverTimestamp: () => Date.now(), delete: () => null } }) };
  window.qaModuleError = moduleError;
  window.PointyFirebase = { init: () => window.firebase, auth: () => auth, firestore: () => db, serverTimestamp: () => Date.now(), partyLedger, freshGet: ref => {
    if (ref.path?.startsWith('playerModules/')) {
      window.qaModuleReads++;
      if (window.qaModuleError) return Promise.reject(new Error('FirebaseError: internal database project path'));
    }
    return ref.get();
  } };
}

for (const route of ['/', '/?view=compare', '/trip/', '/trip/?id=4466', '/debt/', '/treasury/', '/character/?id=8899']) {
  test(`page readiness waits for initial account data on ${route}`, async ({ page }) => {
    await installCloud(page, { existing: true, delayed: true, ownedBoard: true });
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2300);
    await expect(page.locator('[data-first-load]')).toBeVisible();
    expect(await page.locator('body').evaluate(body => [...body.children].filter(el => el.matches('main,header,#app,.auth-entry')).every(el => getComputedStyle(el).opacity === '0'))).toBe(true);
    await page.evaluate(() => window.qaReleaseAccount());
    await expect(page.locator('[data-first-load]')).toHaveCount(0);
    await expect(page.locator('.account-loading')).toHaveCount(0);
    expect(await page.evaluate(() => document.fonts.status)).toBe('loaded');
    expect(await page.locator('img').evaluateAll(images => images.filter(img => img.getClientRects().length).every(img => img.complete && img.naturalWidth > 0))).toBe(true);
    await expect(page.locator('html')).not.toHaveClass(/first-load-(boot|open)/);
  });
}

test('Account drawer refresh uses a local skeleton and recovers from failure without the eye', async ({ page }, testInfo) => {
  await installCloud(page, { existing: true, ownedBoard: true }); await page.goto('/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.evaluate(() => {
    const original = PointyFirebase.partyLedger;
    PointyFirebase.partyLedger = (action, values) => action === 'list'
      ? new Promise((_, reject) => { window.failBoards = () => reject(new Error('TEST offline')); })
      : original(action, values);
    window.restoreBoardRead = () => { PointyFirebase.partyLedger = original; };
  });
  await page.locator('[data-profile-hub="profile"]').click();
  await expect(page.locator('.pd-boards .cq-skeleton')).toBeVisible();
  await expect(page.locator('.pd-boards .cq-skeleton')).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('.pd-boards')).not.toContainText(/กำลังโหลด|Loading/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.cq-skeleton-row > i').first()).toHaveCSS('animation-name', 'none');
  const qa = path.resolve('docs/loading-readiness-2026-10-14/qa'); await fs.mkdir(qa, { recursive: true });
  await page.screenshot({ path: path.join(qa, `drawer-skeleton-${testInfo.project.name}.png`), animations: 'disabled' });
  await page.evaluate(() => window.failBoards());
  await expect(page.locator('.pd-boards [role="alert"]')).toBeVisible();
  await expect(page.locator('.pd-noboards')).toHaveCount(0);
  await page.evaluate(() => window.restoreBoardRead());
  await page.locator('[data-retry-boards]').click();
  await expect(page.locator('.pd-boards')).toContainText('TEST UID-owned board');
  await expect(page.locator('.pd-boards .cq-skeleton')).toHaveCount(0);
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
});

test('Board settings uses a local skeleton then error and retry for its board list', async ({ page }) => {
  await installCloud(page, { existing: true, ownedBoard: true });
  await page.addInitScript(() => localStorage.setItem('pointy_admin_owner_token_v1', 'qa-owner'));
  await page.goto('/trip/?id=4466');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.evaluate(() => {
    S.admin.ownerHash = currentOwnerHash();
    const original = PointyFirebase.partyLedger;
    PointyFirebase.partyLedger = (action, values) => action === 'list'
      ? new Promise((_, reject) => { window.failSettingsBoards = () => reject(new Error('TEST offline')); })
      : original(action, values);
    window.restoreSettingsRead = () => { PointyFirebase.partyLedger = original; };
  });
  await boardSettingsTrigger(page).click();
  await page.locator('[data-settings-nav="board"]').click();
  await expect(page.locator('#bs-owned .cq-skeleton')).toBeVisible();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.evaluate(() => window.failSettingsBoards());
  await expect(page.locator('#bs-owned [role="alert"]')).toContainText('โหลดบอร์ดไม่สำเร็จ');
  await page.evaluate(() => window.restoreSettingsRead());
  await page.locator('#bs-owned').getByRole('button', { name: 'ลองอีกครั้ง', exact: true }).click();
  await expect(page.locator('#bs-owned .bs-owned-board')).toContainText('TEST UID-owned board');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
});

test('page readiness includes initial game data and notification badges after account hydration', async ({ page }) => {
  await installCloud(page, { existing: true, delayed: true });
  await page.goto('/debt/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const original = PointyFirebase.freshGet;
    const dataReady = new Promise(resolve => { window.releaseGameData = resolve; });
    PointyFirebase.freshGet = async ref => {
      if (ref.path?.startsWith('playerModules/')) await dataReady;
      return original(ref);
    };
    const loadInvites = PointyBoardInvites.loadForAccount;
    PointyBoardInvites.loadForAccount = async args => {
      await new Promise(resolve => { window.releaseBadge = resolve; });
      return loadInvites(args);
    };
    window.qaReleaseAccount();
  });
  await page.waitForTimeout(2300);
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await page.evaluate(() => window.releaseGameData());
  await expect.poll(() => page.evaluate(() => typeof window.releaseBadge)).toBe('function');
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await page.evaluate(() => window.releaseBadge());
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
});

test('Home and Price Arena navigation including Back use the skeleton until destination artwork is ready', async ({ page }) => {
  await installCloud(page, { existing: true }); await page.goto('/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  const held = new Map();
  const released = new Set();
  const artwork = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="green"/></svg>';
  await page.route('**/__nav-*.svg', route => {
    const name = new URL(route.request().url()).pathname;
    if (released.has(name)) return route.fulfill({ contentType: 'image/svg+xml', body: artwork });
    return new Promise(resolve => held.set(name, { route, resolve }));
  });
  async function release(name) {
    await expect.poll(() => held.has(name)).toBe(true);
    const pending = held.get(name);
    released.add(name);
    await pending.route.fulfill({ contentType: 'image/svg+xml', body: artwork });
    pending.resolve();
  }
  await page.locator('#arena-hero').evaluate(el => el.style.setProperty('--cq-banner-art', 'url(/__nav-arena.svg)'));
  await page.locator('[data-home-card="compare"]').click();
  await expect(page).toHaveURL(/view=compare/);
  await expect(page.locator('[data-first-load] .cq-skeleton').first()).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(page.locator('#compare-view')).toHaveCSS('opacity', '0');
  await release('/__nav-arena.svg');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('#compare-view')).toHaveCSS('opacity', '1');
  await page.locator('#home-view').evaluate(el => {
    const img = new Image(20, 20); img.loading = 'lazy'; img.src = '/__nav-home.svg'; el.append(img);
  });
  await page.goBack();
  await expect(page.locator('[data-first-load] .cq-skeleton').first()).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(page.locator('#home-view')).toHaveCSS('opacity', '0');
  await release('/__nav-home.svg');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('#home-view')).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/view=compare/);
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('#compare-view')).toBeVisible();
});

for (const route of ['/', '/debt/', '/treasury/']) {
  test(`routine account sync leaves no player banner on ${route}`, async ({ page }, testInfo) => {
    await installCloud(page, { existing: true }); await page.goto(route);
    await expect(page.locator('.login-gate')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.qaModuleReads)).toBeGreaterThan(0);
    await expect(page.locator('.module-sync-banner')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'ตรวจข้อมูลล่าสุด' })).toHaveCount(0);
    await expect(page.locator('.account-hero-note')).toHaveCount(0);
    await capturePlayer(page, testInfo.outputPath('quiet-player.png'));
  });
}

test('Split entry uses account boards and preserves Firebase creation through failure and reload', async ({ page }) => {
  await installCloud(page, { existing: true, ownedBoard: true }); await page.goto('/trip/');
  await expect(page.locator('.login-gate')).toHaveCount(0);
  await expect(page.locator('.be-board')).toHaveCount(1);
  await expect(page.locator('.be-board')).toContainText('TEST UID-owned board');
  await page.evaluate(() => { window.qaFailBoardWrite = true; });
  await page.locator('#bc-board-name').fill('TEST Firebase Entry'); await page.locator('.be-create-button').click();
  await expect(page.locator('#be-create-error')).toContainText('ลองอีกครั้ง');
  await expect(page.locator('#bc-board-name')).toHaveValue('TEST Firebase Entry');
  expect(await page.evaluate(() => Object.keys(window.qaRecords).filter(key => key.startsWith('trips/')).length)).toBe(1);
  await page.locator('.be-create-button').click(); await expect(page).toHaveURL(/id=\d{4}/);
  await expect(page.locator('#trip-name-display')).toHaveText('TEST Firebase Entry');
  const code = new URL(page.url()).searchParams.get('id');
  const board = await page.evaluate(code => window.qaRecords['trips/' + code], code);
  expect(board.access.ownerUids).toContain('qa-persistence');
  expect(board.characterIds['Existing TEST Hero']).toBe('8899');
  await page.reload(); await expect(page.locator('#trip-name-display')).toHaveText('TEST Firebase Entry');
  await page.goto('/trip/');
  if (page.viewportSize().width <= 600) await page.locator('[data-entry-all]').click();
  await expect(page.locator('.be-board')).toHaveCount(2);
  await expect(page.locator('.be-board').first()).toContainText('TEST Firebase Entry');
});

test('Split entry offers retry after a board-list connection failure without clearing the draft', async ({ page }) => {
  await installCloud(page, { existing: true, ownedBoard: true });
  await page.addInitScript(() => { window.qaFailBoardRead = true; }); await page.goto('/trip/');
  await expect(page.locator('.login-gate')).toHaveCount(0);
  await expect(page.locator('[data-entry-retry]')).toBeVisible();
  await page.locator('#bc-board-name').fill('TEST Draft while offline');
  await page.evaluate(() => { window.qaFailBoardRead = false; });
  await page.locator('[data-entry-retry]').click(); await expect(page.locator('.be-board')).toHaveCount(1);
  await expect(page.locator('#bc-board-name')).toHaveValue('TEST Draft while offline');
});

test('player connection failure stays actionable and disappears after retry', async ({ page }, testInfo) => {
  await installCloud(page, { existing: true, moduleError: true }); await page.goto('/debt/');
  const notice = page.getByRole('complementary', { name: 'ข้อมูลที่ต้องตรวจสอบ' });
  await expect(notice).toContainText('เชื่อมต่อไม่สำเร็จ');
  await expect(notice).not.toContainText(/Firebase|database|project/);
  await capturePlayer(page, testInfo.outputPath('actionable-error.png'));
  await page.evaluate(() => { window.qaModuleError = false; });
  await notice.getByRole('button', { name: 'ลองอีกครั้ง', exact: true }).click();
  await expect(notice).toHaveCount(0);
});

async function seedLegacyModuleData(page, { withAccountData = true } = {}) {
  await page.addInitScript(withAccountData => {
    if (sessionStorage.getItem('qa-seeded-modules')) return;
    sessionStorage.setItem('qa-seeded-modules', '1');
    const uid = 'qa-persistence';
    const hero = { id: '8899', name: 'TEST Account Hero', ownerUid: uid, class: 'warrior', gender: 'male' };
    const month = date => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
    const modules = {
      uid, characterId: hero.id,
      debt: { dragons: [{ id: 'cloud-dragon', name: 'TEST Account debt', balance: 4000, original: 4000, apr: 0, payMode: 'adhoc' }] },
      treasury: { month: month(new Date()), income: 12345, categories: [], expenses: [], bills: [] },
      comparisons: [{ id: 'cloud-product', name: 'TEST Account product', baseUnit: 'g', offers: [] }]
    };
    sessionStorage.setItem('qa-cloud-records', JSON.stringify({
      ['users/' + uid]: { uid, username: 'qa.persistence', userId: hero.id, name: 'TEST Account', status: 'active', character: hero },
      ['characters/' + hero.id]: hero,
      ...(withAccountData ? { ['playerModules/' + uid]: modules } : {})
    }));
    localStorage.setItem('pointy_debt_v5::uid_' + uid, JSON.stringify({ dragons: [{ id: 'stale', name: 'TEST Legacy debt', balance: 999 }] }));
    localStorage.setItem('pointy_treasury_v1::uid_' + uid, JSON.stringify({ income: 88999 }));
    localStorage.setItem('pointy_compare_v2::uid_' + uid, JSON.stringify([{ id: 'stale', name: 'TEST Legacy product', baseUnit: 'g' }]));
    localStorage.setItem('pointy_compare_v1', '[]');
    localStorage.setItem('pointy_debt_v4::uid_other-account', '{}');
    localStorage.setItem('pointy_module_sync_v1::uid_' + uid, '{}');
    localStorage.setItem('pointy_module_backup_debt_1234::uid_' + uid, '{}');
    localStorage.setItem('pointy_module_backup_latest_debt::uid_' + uid, '"old-key"');
    localStorage.setItem('pointy_debt_settings_v1', JSON.stringify({ strategy: 'snowball', sound: false }));
    localStorage.setItem('lang', 'th');
  }, withAccountData);
}

for (const [route, selector, accountText, emptySelector] of [
  ['/debt/', '[data-dragon-id="cloud-dragon"]', 'TEST Account debt', '.debt-first-run'],
  ['/treasury/', '.stat-income', '12,345', '.budget-empty'],
  ['/?view=compare', '.cmp-name', 'TEST Account product', '.arena-empty']
]) {
  test(`account-only modules clear legacy device data and show the server on ${route}`, async ({ page }) => {
    await installCloud(page, { existing: true });
    await seedLegacyModuleData(page);
    await page.goto(route);
    await expect(page.locator('[data-first-load]')).toHaveCount(0, { timeout: 8000 });
    await expect(page.locator(selector).first()).toContainText(accountText);
    await expect(page.locator('.module-sync-banner')).toHaveCount(0);
    await expect(page.locator('main:visible')).not.toContainText(/TEST Legacy|88,999/);
    expect(await page.evaluate(() => Object.keys(localStorage).filter(key => /^pointy_(?:debt_v[1-5]|treasury_v1|compare_v[12]|module_(?:sync|backup))/.test(key)))).toEqual([]);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_debt_settings_v1')))).toEqual({ sound: false });
    expect(await page.evaluate(() => window.qaModuleWrites)).toBe(0);
  });
  test(`account-only modules start empty even if an older device had records on ${route}`, async ({ page }) => {
    await installCloud(page, { existing: true });
    await seedLegacyModuleData(page, { withAccountData: false });
    await page.goto(route);
    await expect(page.locator('[data-first-load]')).toHaveCount(0, { timeout: 8000 });
    await expect(page.locator('.module-sync-banner')).toHaveCount(0);
    await expect(page.locator(emptySelector)).toBeVisible();
    await expect(page.locator('main:visible')).not.toContainText(/TEST Legacy|88,999|นมจืด UHT/);
    expect(await page.evaluate(() => window.qaRecords['playerModules/qa-persistence'])).toBeUndefined();
  });
}

test('account-only Debt Dragon saves a new debt to the server and reopens it after reload', async ({ page }) => {
  await installCloud(page, { existing: true });
  await seedLegacyModuleData(page);
  await page.goto('/debt/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.locator('.add-dragon').click();
  await page.locator('#new-name').fill('TEST Online debt');
  await page.locator('#new-balance').fill('1000');
  await page.locator('#new-original').fill('1000');
  await page.locator('#new-apr').fill('0');
  await page.locator('#new-payment').fill('200');
  await page.locator('#new-dueDay').fill('20');
  await page.locator('.df-actions .btn-primary').click();
  await expect(page.locator('.dragon-card').filter({ hasText: 'TEST Online debt' })).toBeVisible();
  expect(await page.evaluate(() => ({
    debts: window.qaRecords['playerModules/qa-persistence'].debt.dragons.length,
    legacy: localStorage.getItem('pointy_debt_v5::uid_qa-persistence'),
    writes: window.qaModuleWrites
  }))).toEqual({ debts: 2, legacy: null, writes: 1 });
  await page.reload();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('.dragon-card').filter({ hasText: 'TEST Online debt' })).toBeVisible();
});

async function seedCalculationAccount(page, modules) {
  await installCloud(page, { existing: true });
  await page.clock.setFixedTime(new Date('2026-12-01T12:00:00+07:00'));
  await page.addInitScript(modules => {
    if (sessionStorage.getItem('qa-cloud-records')) return;
    const uid = 'qa-persistence';
    const hero = { id: '8899', ownerUid: uid, name: 'TEST Calculation Hero', class: 'warrior', gender: 'male' };
    sessionStorage.setItem('qa-cloud-records', JSON.stringify({
      ['users/' + uid]: { uid, userId: hero.id, username: 'qa.persistence', name: hero.name,
        character: hero, characterId: hero.id, status: 'active' },
      ['characters/' + hero.id]: { ...hero, xp: 300, debtXp: 0, trips: { previous: 300 } },
      ['playerModules/' + uid]: { uid, characterId: hero.id, ...modules }
    }));
    localStorage.setItem('lang', 'th');
  }, modules);
}

test('Debt payoff commits Character XP with the account write and a failed write preserves both balances', async ({ page }) => {
  const at = Date.parse('2026-12-01T00:00:00+07:00');
  await seedCalculationAccount(page, { debt: { dragons: [{
    id: 'xp', name: 'TEST payoff', original: 100, balance: 100, payment: 100, dueDay: 1,
    apr: 0, payMode: 'monthly', createdAt: at, interestAccruedAt: at, log: []
  }] } });
  await page.goto('/debt/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => slayerTotalXp())).toBe(300);
  const card = page.locator('[data-dragon-id="xp"]');
  if (await card.locator('.dc-detail').isHidden()) await card.locator('.dc-summary').click();
  await card.getByRole('button', { name: 'บันทึกการจ่าย', exact: true }).filter({ visible: true }).click();
  const submit = card.locator('.dc-strike-form .btn-danger');
  await page.evaluate(() => { window.qaFailModuleWrite = true; });
  await submit.click();
  await expect(page.locator('.module-sync-banner')).toContainText('บันทึกลงบัญชีไม่สำเร็จ');
  await expect(card.locator('.dc-bal')).toHaveText('฿100');
  expect(await page.evaluate(() => ({
    log: qaRecords['playerModules/qa-persistence'].debt.dragons[0].log,
    xp: qaRecords['characters/8899'].xp
  }))).toEqual({ log: [], xp: 300 });
  await page.evaluate(() => {
    window.qaFailModuleWrite = false;
    qaRecords['characters/8899'].trips = { previous: 270, recent: 30 };
  });
  await submit.click();
  await expect(card).toHaveClass(/slain/);
  await expect.poll(() => page.evaluate(() => slayerTotalXp())).toBe(810);
  expect(await page.evaluate(() => ({
    payments: qaRecords['playerModules/qa-persistence'].debt.dragons[0].log.length,
    xp: qaRecords['characters/8899'].xp, debtXp: qaRecords['characters/8899'].debtXp, trips: qaRecords['characters/8899'].trips
  }))).toEqual({ payments: 1, xp: 810, debtXp: 510, trips: { previous: 270, recent: 30 } });
  await page.goto('/character/?id=8899');
  await expect(page.locator('.ribbon.summary .rib-n').nth(1)).toHaveText('810');
  await expect(page.locator('.mod-debt .ms-n').nth(1)).toHaveText('510');
});

test('Treasury month turnover reconciles Home, profile, bill reminders and history before account writes', async ({ page }) => {
  await seedCalculationAccount(page, { treasury: {
    month: '2026-11', income: 1000,
    categories: [{ id: 'rent', name: { th: 'ที่พัก', en: 'Rent' }, budget: 500 }],
    expenses: [{ id: 'nov', amount: 300, date: '2026-11-01', catId: 'rent', billId: 'due' }],
    bills: [{ id: 'due', name: { th: 'TEST Bill', en: 'TEST Bill' }, catId: 'rent', dueDay: 1, amount: 300 }],
    stats: { logged: 1, onTime: 1 }, history: []
  } });
  await page.goto('/');
  await expect(page.locator('[data-home-card="treasury"]')).toContainText('฿1,000');
  await expect.poll(() => page.evaluate(() => PointyProfileHub.computeProfile().treasuryReputation)).toBe(590);
  await page.locator('[data-home-action="reminders"]').click();
  await expect(page.locator('[data-rem-id="tbdue"]')).toContainText('TEST Bill');
  await page.locator('[data-rem-open="tbdue"]').click();
  await expect(page).toHaveURL(/\/treasury\/$/);
  await expect(page.locator('.stat-remaining .amount-full')).toHaveText('฿1,000');
  await expect(page.locator('#section-bills')).toContainText('ครบกำหนดวันนี้');
  await expect(page.locator('[data-action="pay"][data-id="due"]')).toHaveCount(1);
  await page.locator('[data-profile-hub="reminders"]').click();
  await expect(page.locator('[data-rem-id="tbdue"]')).toHaveClass(/is-read/);
  await page.keyboard.press('Escape');
  await page.locator('[data-month-step="-1"]').click();
  await expect(page.locator('.stat-remaining .amount-full')).toHaveText('฿700');
  expect(await page.evaluate(() => ({
    storedMonth: qaRecords['playerModules/qa-persistence'].treasury.month, writes: qaModuleWrites
  }))).toEqual({ storedMonth: '2026-11', writes: 0 });
  await page.goto('/character/?id=8899');
  await expect(page.locator('.mod-treasury .ms-n').nth(2)).toHaveText('590');
});

test('account-only Price Arena saves a new product to the server and reopens it after reload', async ({ page }) => {
  await installCloud(page, { existing: true });
  await seedLegacyModuleData(page);
  await page.goto('/?view=compare');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.locator('.arena-new').click();
  await page.locator('#new-name').fill('TEST Online product');
  await page.locator('.form-actions .btn-primary').click();
  await expect(page.locator('.cmp-name').filter({ hasText: 'TEST Online product' })).toBeVisible();
  expect(await page.evaluate(() => ({
    products: window.qaRecords['playerModules/qa-persistence'].comparisons.map(product => product.name),
    legacy: localStorage.getItem('pointy_compare_v2::uid_qa-persistence'),
    writes: window.qaModuleWrites
  }))).toEqual({ products: ['TEST Online product', 'TEST Account product'], legacy: null, writes: 1 });
  await page.reload();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('.cmp-name').filter({ hasText: 'TEST Online product' })).toBeVisible();
});

test('account-only Treasury waits for commit, keeps a failed form intact and adopts a newer server balance', async ({ page }) => {
  await installCloud(page, { existing: true });
  await seedLegacyModuleData(page);
  await page.goto('/treasury/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  const income = page.locator('#income-input');
  const notice = page.getByRole('complementary', { name: 'ข้อมูลที่ต้องตรวจสอบ' });
  const submit = page.getByRole('button', { name: 'บันทึก', exact: true });
  await page.locator('[data-action="income"]').click();
  await income.fill('18000');
  await page.evaluate(() => { window.qaHoldModuleWrite = true; window.qaFailModuleWrite = true; });
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(income).toBeVisible();
  await expect.poll(() => page.evaluate(() => typeof window.qaReleaseModuleWrite)).toBe('function');
  expect(await page.evaluate(() => window.qaRecords['playerModules/qa-persistence'].treasury.income)).toBe(12345);
  await page.evaluate(() => { window.qaHoldModuleWrite = false; window.qaReleaseModuleWrite(); });
  await expect(page.locator('#income-save-error')).toBeVisible();
  await expect(income).toHaveValue('18,000');
  await expect(notice).toContainText('บันทึกลงบัญชีไม่สำเร็จ');

  await page.evaluate(() => {
    window.qaFailModuleWrite = false;
    window.qaRecords['playerModules/qa-persistence'].treasury.income = 15000;
  });
  await submit.click();
  await expect(notice).toContainText('ข้อมูลบัญชีล่าสุด');
  await expect(income).toHaveValue('18,000');
  expect(await page.evaluate(() => window.qaModuleWrites)).toBe(0);
  await page.getByRole('button', { name: 'ยกเลิก', exact: true }).click();
  await page.locator('[data-action="income"]').click();
  await expect(income).toHaveValue('15,000');
  await income.fill('18000');
  await submit.click();
  await expect(income).toHaveCount(0);
  await expect(notice).toHaveCount(0);
  expect(await page.evaluate(() => ({
    saved: window.qaRecords['playerModules/qa-persistence'].treasury.income,
    comparisons: window.qaRecords['playerModules/qa-persistence'].comparisons.length,
    legacy: localStorage.getItem('pointy_treasury_v1::uid_qa-persistence'),
    writes: window.qaModuleWrites
  }))).toEqual({ saved: 18000, comparisons: 1, legacy: null, writes: 1 });
  await page.reload();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('.stat-income')).toContainText('18,000');
});

test('login and signup omit backend copy and configuration errors use player language', async ({ page }, testInfo) => {
  await installCloud(page, { signedOut: true, authError: 'auth/configuration-not-found' }); await page.goto('/');
  await expect(page.locator('[data-login-form]')).toBeVisible();
  await expect(page.locator('.login-note')).toHaveCount(0);
  await page.locator('[data-login-tab="up"]').click(); await expect(page.locator('.login-note')).toHaveCount(0);
  await page.locator('[data-login-tab="in"]').click();
  await page.locator('[data-login-email]').fill('test.copy'); await page.locator('[data-login-password]').fill('TEST-fixture-password');
  await page.locator('[data-login-form] .login-btn').click();
  await expect(page.locator('[data-login-error]')).toContainText('ยังเข้าสู่ระบบไม่ได้ในขณะนี้');
  await expect(page.locator('.login-card')).not.toContainText(/Firebase|Console/);
  await capturePlayer(page, testInfo.outputPath('player-login.png'));
});

test('profile lists a Firebase-owned board even without legacy character/name ownership', async ({ page }) => {
  await installCloud(page, { existing: true, ownedBoard: true }); await page.goto('/');
  await expect(page.locator('.login-gate')).toHaveCount(0);
  const profile = page.locator('[data-profile-hub="profile"]');
  if (await profile.isVisible()) await profile.click();
  else { await page.getByRole('button', { name: /^(Menu|เมนู)$/ }).click(); await page.locator('[data-mm-action="profile"]').click(); }
  await expect(page.locator('.pd-boards')).toContainText('TEST UID-owned board');
  await expect(page.locator('.pd-boards a')).toHaveAttribute('href', '/trip/?id=4466');
});

test('Account drawer signs out a Firebase session and releases its modal lock', async ({ page }) => {
  await installCloud(page, { existing: true }); await page.goto('/');
  await expect(page.locator('.login-gate')).toHaveCount(0);
  await page.locator('[data-profile-hub="profile"]').click();
  await page.locator('[data-sign-out]').click();
  await expect(page.locator('.drawer-overlay')).toHaveCount(0);
  await expect(page.locator('.login-gate')).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/account-drawer-open/);
  expect(await page.evaluate(() => window.PointyFirebase.auth().currentUser)).toBeNull();
  await page.locator('[data-login-email]').fill('qa.persistence');
  await expect(page.locator('[data-login-email]')).toHaveValue('qa.persistence');
});

async function captureCreation(page, testInfo, name) {
  await page.evaluate(() => document.fonts.ready);
  const output = testInfo.outputPath(name);
  await page.screenshot({ path: output, animations: 'disabled' });
  const qa = path.resolve(process.env.POINTY_QA_DIR || 'docs/character-creation-redesign-2026-10-13/qa');
  await fs.mkdir(qa, { recursive: true });
  await fs.copyFile(output, path.join(qa, name));
}

for (const width of [1440, 768, 390]) test(`Character creation and hero picker at ${width}px`, async ({ page }, testInfo) => {
  await installCloud(page);
  await page.setViewportSize({ width, height: width === 768 ? 1024 : width === 390 ? 844 : 900 });
  await page.goto('/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.locator('[data-char-name]').fill('Mali');
  await expect(page.locator('[data-char-form] .login-btn')).toBeDisabled();
  await captureCreation(page, testInfo, `creation-${width}-empty.png`);
  await page.locator('[data-char-open-picker]').click();
  await expect(page.locator('[data-char-class]')).toHaveCount(36);
  await page.locator('.picker-cell img').evaluateAll(images => Promise.all(images.map(img => img.decode().catch(() => {}))));
  expect(await page.locator('.picker-cell img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  expect(await page.locator('.picker-cell').first().evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(180);
  expect(await page.locator('.picker-grid').evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  expect(await page.locator('.creation-picker').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await captureCreation(page, testInfo, `creation-${width}-picker.png`);
  await page.locator('[data-picker-gender="female"]').click();
  await expect(page.locator('[data-char-class]')).toHaveCount(18);
  await page.locator('[data-char-class="ranger"][data-char-gender="female"]').click();
  await expect(page.locator('[data-char-name]')).toHaveValue('Mali');
  await expect(page.locator('[data-char-form] .login-btn')).toBeEnabled();
  await captureCreation(page, testInfo, `creation-${width}-selected.png`);
});

test('Character creation preserves choices through preferences and traps focus in the scrollable picker', async ({ page }, testInfo) => {
  await installCloud(page); await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.locator('[data-char-name]').fill('Mali นักผจญภัย');
  await page.locator('[data-char-open-picker]').click();
  await expect(page.locator('#cc-picker-title')).toBeFocused();
  await expect(page.locator('.auth-entry')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('[data-char-class]').last()).toBeFocused();
  await expect(page.locator('[data-char-class]').last()).toBeInViewport();
  await page.keyboard.press('Tab'); await expect(page.locator('.picker-close')).toBeFocused();
  await page.locator('[data-picker-gender="male"]').click();
  await expect(page.locator('[data-char-class]')).toHaveCount(18);
  await page.locator('[data-picker-gender="all"]').click();
  await expect(page.locator('[data-char-class]')).toHaveCount(36);
  await page.keyboard.press('Escape');
  await expect(page.locator('.creation-picker')).toHaveCount(0);
  await expect(page.locator('[data-char-open-picker]')).toBeFocused();
  await expect(page.locator('.auth-entry')).toHaveJSProperty('inert', false);
  await page.locator('[data-char-open-picker]').click();
  await page.locator('[data-char-class="ranger"][data-char-gender="female"]').click();
  await page.locator('[data-login-lang="en"]').click();
  await expect(page.locator('[data-char-name]')).toHaveValue('Mali นักผจญภัย');
  await expect(page.locator('.cc-cls')).toHaveText('Ranger');
  await page.locator('[data-login-theme]').click();
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'dungeon');
  await expect(page.locator('[data-char-name]')).toHaveValue('Mali นักผจญภัย');
  await expect(page.locator('[data-char-form] .login-btn')).toBeEnabled();
  await captureCreation(page, testInfo, 'creation-390-en-dark.png');
  await page.locator('[data-char-open-picker]').click();
  await expect(page.locator('[data-char-class="ranger"][data-char-gender="female"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.picker-close').click();
  await expect(page.locator('[data-char-open-picker]')).toBeFocused();
  await page.setViewportSize({ width: 320, height: 480 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.locator('.auth-entry').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.locator('[data-char-open-picker]').click();
  await expect(page.locator('[data-char-class]').last()).toBeAttached();
  await page.locator('[data-char-class]').last().focus();
  await expect(page.locator('[data-char-class]').last()).toBeInViewport();
  await page.keyboard.press('Escape');
  await page.locator('[data-char-back]').click();
  await expect(page.locator('[data-login-form]')).toBeVisible();
  expect(await page.evaluate(() => window.qaCharacterWrites)).toBe(0);
});

test('Character creation validates names, prevents duplicate saves and keeps the draft after a slow failed save', async ({ page }, testInfo) => {
  await installCloud(page, { characterDelay: true });
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto('/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.locator('[data-char-open-picker]').click();
  await page.locator('[data-char-class="ranger"][data-char-gender="female"]').click();
  const name = page.locator('[data-char-name]'), submit = page.locator('[data-char-form] .login-btn');
  await name.fill('   '); await submit.click();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('[data-char-error]')).toBeFocused();
  expect(await page.evaluate(() => window.qaCharacterWrites)).toBe(0);
  await name.fill('A'.repeat(31));
  await expect(name).toHaveValue('A'.repeat(30));
  await name.fill('TEST Slow Hero'); await submit.click();
  await expect(page.locator('[data-char-form]')).toHaveAttribute('aria-busy', 'true');
  await expect(name).toBeDisabled();
  await expect(page.locator('[data-char-open-picker]')).toBeDisabled();
  await expect(page.locator('[data-login-lang="en"]')).toBeDisabled();
  await expect(page.locator('[data-char-back]')).toBeDisabled();
  await expect(submit).toContainText('กำลังบันทึกตัวละคร');
  await expect.poll(() => page.evaluate(() => window.qaCharacterWrites)).toBe(1);
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => window.qaCharacterWrites)).toBe(1);
  await captureCreation(page, testInfo, 'creation-1440-saving.png');
  await page.evaluate(() => window.qaReleaseCharacter());
  await expect(page.locator('[data-char-error]')).toContainText('เชื่อมต่อไม่สำเร็จ');
  await expect(name).toHaveValue('TEST Slow Hero');
  await expect(submit).toBeEnabled();
  await captureCreation(page, testInfo, 'creation-1440-error.png');
  await submit.click();
  await expect.poll(() => page.evaluate(() => window.qaCharacterWrites)).toBe(2);
  await page.evaluate(() => window.qaReleaseCharacter());
  await expect(page.locator('.login-gate')).toHaveCount(0);
  expect(await page.evaluate(() => window.qaRecords['characters/8899'].name)).toBe('TEST Slow Hero');
});

test('character write failure keeps the gate and draft; retry commits once and reload restores the same identity', async ({ page }) => {
  await installCloud(page); await page.goto('/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('[data-char-name]')).toBeVisible();
  await page.locator('[data-char-name]').fill('TEST Persistent Hero');
  await expect(page.locator('[data-char-name]')).toHaveValue('TEST Persistent Hero');
  await page.locator('[data-char-open-picker]').click(); await page.locator('[data-char-class="warrior"][data-char-gender="male"]').click();
  await expect(page.locator('[data-char-name]')).toHaveValue('TEST Persistent Hero');
  await page.locator('[data-char-name]').fill(''); await page.locator('[data-char-form] .login-btn').click();
  await expect(page.locator('[data-char-error]')).toContainText('ชื่อตัวละคร');
  expect(await page.evaluate(() => window.qaCharacterWrites)).toBe(0);
  await page.locator('[data-char-name]').fill('TEST Persistent Hero');
  await page.locator('[data-char-form] .login-btn').click();
  await expect(page.locator('[data-char-error]')).toContainText('เชื่อมต่อไม่สำเร็จ');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_auth_v1')).character)).toBeNull();
  expect(await page.evaluate(() => window.qaRecords['characters/8899'])).toBeUndefined();
  await expect(page.locator('[data-char-name]')).toHaveValue('TEST Persistent Hero');
  await page.locator('[data-char-form] .login-btn').click(); await expect(page.locator('.login-gate')).toHaveCount(0);
  expect(await page.evaluate(() => window.qaRecords['characters/8899'].name)).toBe('TEST Persistent Hero');
  await page.reload(); await expect(page.locator('.login-gate')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_auth_v1')).character.id)).toBe('8899');
});

test('slow account hydration keeps the centered loading scene until the existing hero arrives', async ({ page }, testInfo) => {
  const viewport = { chromium: { width: 1440, height: 900 }, tablet: { width: 768, height: 1024 }, mobile: { width: 390, height: 844 } }[testInfo.project.name];
  await page.setViewportSize(viewport);
  await installCloud(page, { existing: true, delayed: true });
  await page.addInitScript(() => localStorage.setItem('pointy_auth_v1', JSON.stringify({ provider: 'firebase', uid: 'qa-persistence', username: 'qa.persistence', email: 'qa.persistence@coinquest.local', userId: '8899', name: 'Old mirror', character: null })));
  await page.goto('/');
  const pending = page.locator('[data-first-load]');
  await expect(pending).toBeVisible();
  await expect(pending.locator('.first-load-title')).toHaveText('COIN QUEST');
  await expect(pending.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow', '100');
  await expect(page.locator('.account-loading')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  await pending.locator('img').evaluate(img => img.decode());
  const bounds = await pending.boundingBox();
  expect(bounds).toEqual({ x: 0, y: 0, ...viewport });
  const content = await pending.locator('.first-load-box').boundingBox();
  expect(Math.abs(content.x + content.width / 2 - viewport.width / 2)).toBeLessThan(1);
  expect(Math.abs(content.y + content.height / 2 - viewport.height / 2)).toBeLessThan(viewport.height * .05);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await pending.evaluate(el => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Tab');
  expect(await pending.evaluate(el => el.contains(document.activeElement))).toBe(true);
  await page.screenshot({ path: testInfo.outputPath(`account-loading-${viewport.width}.png`), animations: 'disabled' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await pending.locator('.first-load-fill').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  await expect(page.locator('[data-char-form]')).toHaveCount(0);
  await page.evaluate(() => window.qaReleaseAccount());
  await expect(pending).toHaveCount(0);
  await expect(page.locator('.login-gate')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_auth_v1')).character.name)).toBe('Existing TEST Hero');
  expect(await page.evaluate(() => window.qaCharacterWrites)).toBe(0);
});

test('account loading hands off to character creation after the account is ready', async ({ page }) => {
  await installCloud(page, { delayed: true });
  await page.goto('/');
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await expect(page.locator('[data-char-form]')).toHaveCount(0);
  await page.evaluate(() => window.qaReleaseAccount());
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('[data-char-form]')).toBeVisible();
  await expect(page.locator('#auth-title')).toBeFocused();
});

test('account loading stays usable in a short viewport and gives way to login on read failure', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 450 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('lang', 'en'));
  await installCloud(page, { existing: true, delayed: true });
  await page.goto('/');
  const pending = page.locator('[data-first-load]');
  await expect(pending).toBeVisible();
  await expect(pending.locator('.first-load-box')).toBeInViewport({ ratio: 1 });
  await expect(pending.locator('.first-load-quote')).toBeInViewport({ ratio: 1 });
  expect(await pending.locator('.first-load-fill').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  await page.evaluate(() => { window.qaFailAccountRead = true; window.qaReleaseAccount(); });
  await expect(pending).toHaveCount(0);
  await expect(page.locator('[data-login-form]')).toBeVisible();
  await expect(page.locator('[data-login-error]')).toBeVisible();
  await expect(page.locator('#auth-title')).toBeFocused();
  await expect(page.locator('[data-login-form] .login-btn')).toBeEnabled();
  expect(await page.evaluate(() => window.qaCharacterWrites)).toBe(0);
});

test('login, signup and recovery reject invalid fields before sending credentials or reset requests', async ({ page }) => {
  await installCloud(page, { signedOut: true }); let resets = 0;
  await page.route('**/api/recover-account', route => { resets++; return route.fulfill({ status: 400, body: '{}' }); });
  await page.goto('/'); await page.locator('[data-login-email]').fill('bad/name'); await page.locator('[data-login-password]').fill('TEST-password');
  await page.locator('[data-login-form] .login-btn').click(); await expect(page.locator('[data-login-error]')).toContainText('ชื่อผู้ใช้ใช้');
  await page.locator('[data-login-tab="up"]').click(); await page.locator('[data-login-email]').fill('test.validation');
  await page.locator('[data-login-password]').fill('short'); await page.locator('[data-login-password2]').fill('short');
  await page.locator('[data-login-form] .login-btn').click(); await expect(page.locator('[data-login-error]')).toBeVisible();
  await page.locator('[data-login-name]').fill('TEST name'); await page.locator('[data-login-form] .login-btn').click(); await expect(page.locator('[data-login-error]')).toContainText('6');
  await page.locator('[data-login-password]').fill('TEST-password'); await page.locator('[data-login-form] .login-btn').click(); await expect(page.locator('[data-login-error]')).toContainText('ตรงกัน');
  expect(await page.evaluate(() => window.qaAuthCalls)).toBe(0);
  await page.locator('[data-login-tab="in"]').click(); await page.locator('[data-forgot-password]').click();
  await page.locator('[data-recovery-username]').fill('test.validation'); await page.locator('[data-recovery-code]').fill('bad');
  await page.locator('[data-recovery-password]').fill('TEST-password'); await page.locator('[data-recovery-confirm]').fill('TEST-password');
  await page.locator('[data-recovery-form] .login-btn').click(); await expect(page.locator('[data-recovery-error]')).toContainText('12');
  await page.locator('[data-recovery-code]').fill('ABCD-EFGH-JKLM'); await page.locator('[data-recovery-confirm]').fill('mismatch');
  await page.locator('[data-recovery-form] .login-btn').click(); await expect(page.locator('[data-recovery-error]')).toContainText('ตรงกัน');
  expect(resets).toBe(0);
});

async function captureAuth(page, testInfo, name) {
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.auth-entry img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
  const output = testInfo.outputPath(name);
  await page.screenshot({ path: output, animations: 'disabled' });
  const qa = path.resolve(process.env.POINTY_QA_DIR || 'docs/auth-guild-2026-10-14/qa');
  await fs.mkdir(qa, { recursive: true });
  await fs.copyFile(output, path.join(qa, name));
}
// Keep each visual state inside the normal test timeout: high-DPI mobile
// captures at desktop widths can take several seconds per image.
for (const width of [1440, 768, 390]) for (const mode of ['in', 'up', 'recovery']) {
  const label = { in: 'Login', up: 'Sign Up', recovery: 'Recovery' }[mode];
  test(`Tavern auth ${label} composition at ${width}px`, async ({ page }, testInfo) => {
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await installCloud(page, { signedOut: true });
    await page.setViewportSize({ width, height: width === 768 ? 1024 : width === 390 ? 844 : 900 });
    await page.goto('/');
    await expect(page.locator('[data-login-form]')).toBeVisible();
    if (mode !== 'recovery') {
      await page.locator(`[data-login-tab="${mode}"]`).click();
      await page.locator('.login-gate').evaluate(el => { el.scrollTop = 0; });
      await expect(page.locator(`[data-login-tab="${mode}"]`)).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('[data-login-form] input')).toHaveCount(mode === 'up' ? 4 : 2);
      await expect(page.locator('.auth-seal img')).toHaveJSProperty('naturalWidth', 320);
      const title = await page.locator('#auth-title').boundingBox();
      const tabs = await page.locator('.login-tabs').boundingBox();
      expect(title.y + title.height).toBeLessThan(tabs.y);
      expect(await page.locator('.auth-entry').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await captureAuth(page, testInfo, `auth-${width}-${mode}-top.png`);
      if (await page.locator('.login-gate').evaluate(el => el.scrollHeight > el.clientHeight + 1)) {
        await page.locator('.login-gate').evaluate(el => { el.scrollTop = el.scrollHeight; });
        await expect(page.locator('.login-btn')).toBeInViewport();
        await captureAuth(page, testInfo, `auth-${width}-${mode}-bottom.png`);
      }
    } else {
      await page.locator('[data-login-tab="in"]').click();
      await page.locator('[data-forgot-password]').click();
      await expect(page.locator('[data-recovery-form] input')).toHaveCount(4);
      await page.locator('.login-gate').evaluate(el => { el.scrollTop = 0; });
      await captureAuth(page, testInfo, `auth-${width}-recovery-top.png`);
      await page.locator('[data-back-login]').scrollIntoViewIfNeeded();
      await expect(page.locator('.login-btn')).toBeInViewport();
      expect(await page.locator('.auth-entry').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await captureAuth(page, testInfo, `auth-${width}-recovery-bottom.png`);
    }
    await expect(page.locator('.auth-entry')).not.toContainText(/Firebase|regression|production auth/);
    expect(errors).toEqual([]);
  });
}

test('Tavern auth keeps drafts through language and theme changes; password reveal and keyboard tabs work', async ({ page }, testInfo) => {
  await installCloud(page, { signedOut: true }); await page.goto('/');
  await page.locator('[data-login-email]').fill('test.draft');
  await page.locator('[data-login-password]').fill('TEST-draft-only');
  await page.locator('[data-auth-reveal="auth-login-password"]').click();
  await expect(page.locator('[data-login-password]')).toHaveAttribute('type', 'text');
  await expect(page.getByRole('button', { name: 'ซ่อนรหัสผ่าน', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-login-lang="en"]').click();
  await expect(page.locator('[data-login-email]')).toHaveValue('test.draft');
  await expect(page.locator('[data-login-password]')).toHaveValue('TEST-draft-only');
  await expect(page.locator('[data-login-password]')).toHaveAttribute('type', 'password');
  await page.locator('[data-login-theme]').click();
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'dungeon');
  await expect(page.locator('[data-login-password]')).toHaveValue('TEST-draft-only');
  await page.locator('[data-login-tab="in"]').press('ArrowRight');
  await expect(page.locator('[data-login-tab="up"]')).toBeFocused();
  await expect(page.locator('[data-login-email]')).toHaveValue('test.draft');
  await expect(page.locator('[data-login-password]')).toBeEmpty();
  await page.locator('[data-login-name]').fill('TEST Adventurer');
  await page.locator('[data-login-password]').fill('TEST-private');
  await page.locator('[data-login-password2]').fill('TEST-private');
  await page.locator('[data-login-lang="th"]').click();
  for (const [field, value] of [['name', 'TEST Adventurer'], ['email', 'test.draft'], ['password', 'TEST-private'], ['password2', 'TEST-private']]) await expect(page.locator(`[data-login-${field}]`)).toHaveValue(value);
  await page.locator('[data-login-lang="en"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.login-gate').evaluate(el => { el.scrollTop = 0; });
  await captureAuth(page, testInfo, 'auth-390-signup-english-dark-top.png');
  await page.locator('.login-gate').evaluate(el => { el.scrollTop = el.scrollHeight; });
  await captureAuth(page, testInfo, 'auth-390-signup-english-dark-bottom.png');
  // Passwords remain only in the form, not in local/session storage for draft persistence.
  expect(await page.evaluate(() => JSON.stringify([Object.values(localStorage), Object.values(sessionStorage)]))).not.toContain('TEST-private');
  const legalLinks = page.locator('.auth-legal-links');
  await page.locator('.login-btn').focus(); await page.keyboard.press('Tab');
  await expect(legalLinks.getByRole('link', { name: 'About', exact: true })).toBeFocused();
  await page.keyboard.press('Tab'); await expect(legalLinks.getByRole('link', { name: 'Privacy', exact: true })).toBeFocused();
  await page.keyboard.press('Tab'); await expect(legalLinks.getByRole('link', { name: 'Terms', exact: true })).toBeFocused();
  await page.keyboard.press('Tab'); await expect(page.locator('[data-login-theme]')).toBeFocused();
  await page.keyboard.press('Shift+Tab'); await expect(legalLinks.getByRole('link', { name: 'Terms', exact: true })).toBeFocused();
  await page.locator('[data-login-tab="up"]').press('Home'); await expect(page.locator('[data-login-tab="in"]')).toBeFocused();
  await legalLinks.getByRole('link', { name: 'Privacy', exact: true }).click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole('heading', { name: 'นโยบายความเป็นส่วนตัว', exact: true })).toBeVisible();
  await expect(page.locator('.login-gate')).toHaveCount(0);
});

test('Tavern auth loading blocks duplicate requests and restores form after failure', async ({ page }) => {
  await installCloud(page, { signedOut: true, authDelay: true, authError: 'auth/invalid-credential' }); await page.goto('/');
  await page.locator('[data-login-email]').fill('qa.persistence'); await page.locator('[data-login-password]').fill('TEST-password');
  await page.locator('.login-btn').click();
  await expect(page.locator('[data-login-form]')).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('.login-btn')).toContainText('กำลังเข้าสู่ระบบ');
  await expect(page.locator('[data-login-tab="up"]')).toBeDisabled(); await expect(page.locator('[data-login-theme]')).toBeDisabled();
  expect(await page.evaluate(() => window.qaAuthCalls)).toBe(1);
  await page.evaluate(() => window.qaReleaseSignIn());
  await expect(page.locator('[data-login-error]')).toBeVisible(); await expect(page.locator('.login-btn')).toBeEnabled();
  await expect(page.locator('[data-login-password]')).toHaveValue('TEST-password');
  await expect(page.locator('[data-login-form]')).toHaveAttribute('aria-busy', 'false');
});

test('Tavern auth recovery, short viewport and shared module entry remain usable', async ({ page }, testInfo) => {
  await installCloud(page, { signedOut: true }); await page.goto('/');
  await page.setViewportSize({ width: 320, height: 450 });
  await page.locator('[data-login-tab="up"]').click();
  await page.locator('[data-login-password2]').fill('TEST-short-viewport');
  await expect(page.locator('[data-login-password2]')).toBeInViewport();
  // Simulate artwork completing late and moving the form after keyboard focus.
  await page.locator('#auth-title').evaluate(title => { title.style.paddingBlock = '80px'; });
  await expect(page.locator('[data-login-password2]')).toBeInViewport();
  await page.locator('#auth-title').evaluate(title => { title.style.paddingBlock = ''; });
  expect(await page.locator('.auth-entry').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.locator('.login-btn').click(); await expect(page.locator('[data-login-error]')).toBeInViewport();
  await page.locator('[data-login-tab="in"]').click(); await page.locator('[data-forgot-password]').click();
  await page.locator('[data-recovery-username]').fill('test.recovery');
  await page.locator('[data-login-lang="en"]').click();
  await expect(page.locator('[data-recovery-username]')).toHaveValue('test.recovery');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.login-gate').evaluate(el => { el.scrollTop = el.scrollHeight; });
  await captureAuth(page, testInfo, 'auth-390-recovery-english-bottom.png');
  await page.locator('[data-back-login]').click(); await expect(page.locator('[data-login-email]')).toBeFocused();
  for (const route of ['/trip/', '/debt/', '/treasury/']) {
    await page.goto(route); await expect(page.locator('.auth-signin')).toBeVisible();
    await expect(page.locator('[data-forgot-password]')).toBeVisible();
    expect(await page.locator('.auth-entry').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test('Tavern auth signup creates one identity, keeps Recovery ID and restores the hero after sign-in and reload', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await installCloud(page, { signedOut: true, newAccount: true }); await page.goto('/');
  await page.locator('[data-login-tab="up"]').click();
  await page.locator('[data-login-name]').fill('TEST Tavern');
  await page.locator('[data-login-email]').fill('test.tavern');
  await page.locator('[data-login-password]').fill('TEST-password-only');
  await page.locator('[data-login-password2]').fill('TEST-password-only');
  await page.locator('.login-btn').click();
  await expect(page.locator('[data-char-form]')).toBeVisible();
  expect(await page.evaluate(() => !!sessionStorage.getItem('pointy_pending_recovery_code_v1'))).toBe(true);
  expect(await page.evaluate(() => window.qaAuthCalls)).toBe(1);
  await page.locator('[data-char-name]').fill('TEST Tavern Hero');
  await page.locator('[data-char-open-picker]').click();
  await page.locator('[data-char-class="ranger"][data-char-gender="female"]').click();
  await page.locator('[data-char-form] .login-btn').click();
  await expect(page.locator('.login-gate')).toHaveCount(0);
  expect(errors).toEqual([]);
  await expect(page.locator('.recovery-panel')).toBeVisible();
  await expect(page.locator('.recovery-code')).toHaveText(/[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}/);
  const identity = await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_auth_v1')).character.id);
  expect(await page.evaluate(() => Object.keys(window.qaRecords).filter(key => key.startsWith('users/')).length)).toBe(1);
  await page.evaluate(() => window.PointyProfileHub.showTour());
  await expect(page.locator('.recovery-panel')).toBeVisible();
  await expect(page.locator('.tour-overlay')).toHaveCount(0);
  await page.getByRole('button', { name: 'ฉันเก็บไว้แล้ว', exact: true }).click();
  await expect(page.locator('.tour-overlay')).toBeVisible(); await page.locator('.tour-skip').click();
  await page.reload(); await expect(page.locator('.login-gate')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_auth_v1')).character.id)).toBe(identity);
  await page.locator('[data-profile-hub="profile"]').click(); await page.locator('[data-sign-out]').click();
  await expect(page.locator('[data-login-form]')).toBeVisible();
  await page.locator('[data-login-email]').fill('test.tavern'); await page.locator('[data-login-password]').fill('TEST-password-only');
  await page.locator('.login-btn').click(); await expect(page.locator('.login-gate')).toHaveCount(0);
  await page.reload(); await expect(page.locator('[data-char-form]')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_auth_v1')).character.id)).toBe(identity);
});

// All recovery captures use this synthetic key and intercepted Firebase transport.
async function createRecoveryPreview(page, { language = 'th', theme = 'tavern' } = {}) {
  await installCloud(page, { signedOut: true, newAccount: true });
  await page.addInitScript(({ language, theme }) => {
    localStorage.setItem('lang', language); localStorage.setItem('pointy_theme', theme);
  }, { language, theme });
  await page.goto('/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.evaluate(() => { window.PointyRecovery.generateCode = () => 'DEMO-TEST-ONLY'; });
  await page.locator('[data-login-tab="up"]').click();
  await page.locator('[data-login-name]').fill('TEST Recovery');
  await page.locator('[data-login-email]').fill('test.recovery');
  await page.locator('[data-login-password]').fill('TEST-password-only');
  await page.locator('[data-login-password2]').fill('TEST-password-only');
  await page.locator('.login-btn').click();
  await page.locator('[data-char-name]').fill('Mali');
  await page.locator('[data-char-open-picker]').click();
  await page.locator('[data-char-class="ranger"][data-char-gender="female"]').click();
  await page.locator('[data-char-form] .login-btn').click();
  await expect(page.locator('.recovery-panel')).toBeVisible();
  await expect(page.locator('.recovery-code')).toHaveText('DEMO-TEST-ONLY');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.recovery-crest img').evaluate(img => img.decode());
}
async function captureRecovery(page, file) {
  const dir = path.resolve('docs/recovery-key-2026-10-14/qa');
  await fs.mkdir(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, file), animations: 'disabled', scale: 'css' });
  if (file.endsWith('-copied.png')) await page.locator('.recovery-panel').screenshot({ path: path.join(dir, file.replace('.png', '-panel.png')), animations: 'disabled', scale: 'css' });
}
for (const width of [1440, 768, 390]) {
  test(`Recovery save modal composition, copy and dismissal at ${width}px`, async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name === 'tablet' && width !== 768 || testInfo.project.name === 'mobile' && width !== 390, 'Use the matching touch viewport for this composition.');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: width === 768 ? 1024 : width === 390 ? 844 : 900 });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await createRecoveryPreview(page);
    await expect(page.getByRole('dialog', { name: 'บันทึกรหัสกู้คืนของคุณ' })).toBeVisible();
    await expect(page.locator('#recovery-title')).toBeFocused();
    await expect(page.locator('.recovery-feedback')).toBeHidden();
    const bounds = await page.locator('.recovery-panel').evaluate(el => {
      const box = el.getBoundingClientRect(), buttons = [...el.querySelectorAll('button')];
      const confirm = el.querySelector('.recovery-confirm').getBoundingClientRect(), back = el.querySelector('.recovery-back').getBoundingClientRect();
      return { inside: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight,
        overflow: el.scrollWidth > el.clientWidth, centered: Math.abs((box.left + box.right) / 2 - innerWidth / 2) < 1,
        targets: buttons.every(button => button.getBoundingClientRect().height >= 44), primaryFirst: confirm.top < back.top,
        sameRow: Math.abs(confirm.top - back.top) < 1, blur: getComputedStyle(el.parentElement).backdropFilter };
    });
    expect(bounds).toMatchObject({ inside: true, overflow: false, centered: true, targets: true, primaryFirst: width < 768, sameRow: width >= 768 });
    expect(bounds.blur).toContain('blur');
    await captureRecovery(page, `recovery-${width}.png`);
    await page.locator('[data-copy-recovery]').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('DEMO-TEST-ONLY');
    await expect(page.getByRole('status').filter({ hasText: 'คัดลอกรหัสกู้คืนแล้ว' })).toBeVisible();
    await captureRecovery(page, `recovery-${width}-copied.png`);
    await page.locator('.recovery-confirm').focus(); await page.keyboard.press('Tab');
    await expect(page.locator('.recovery-close')).toBeFocused();
    await page.keyboard.press('Shift+Tab'); await expect(page.locator('.recovery-confirm')).toBeFocused();
    if (width === 1440) await page.locator('.recovery-confirm').click();
    else if (width === 768) await page.locator('.recovery-close').click();
    else await page.locator('.recovery-back').click();
    await expect(page.locator('.recovery-overlay')).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveClass(/recovery-open/);
    expect(await page.locator('[data-profile-hub="profile"]').evaluate(el => !!el.closest('[inert]'))).toBe(false);
    await expect(page.locator('[data-profile-hub="profile"]')).toBeFocused();
    expect(errors).toEqual([]);
  });
}
test('Recovery save modal handles clipboard denial, retry and Escape without losing the code', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await createRecoveryPreview(page);
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new DOMException('TEST denied', 'NotAllowedError'); }; });
  await page.locator('[data-copy-recovery]').click();
  await expect(page.locator('.recovery-feedback')).toContainText('คัดลอกไม่สำเร็จ');
  await expect(page.locator('.recovery-code')).toBeFocused();
  expect(await page.evaluate(() => getSelection().toString())).toBe('DEMO-TEST-ONLY');
  await captureRecovery(page, 'recovery-390-copy-error.png');
  await page.evaluate(() => { navigator.clipboard.writeText = async value => { window.qaCopiedCode = value; }; });
  await page.locator('[data-copy-recovery]').click();
  await expect(page.locator('.recovery-feedback')).not.toHaveClass(/is-error/);
  expect(await page.evaluate(() => window.qaCopiedCode)).toBe('DEMO-TEST-ONLY');
  await page.keyboard.press('Escape');
  await expect(page.locator('.recovery-overlay')).toHaveCount(0);
  await expect(page.locator('[data-profile-hub="profile"]')).toBeFocused();
});
test('Recovery save modal supports English Dungeon and short narrow viewports', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await createRecoveryPreview(page, { language: 'en', theme: 'dungeon' });
  await expect(page.getByRole('dialog', { name: 'Save your recovery key' })).toBeVisible();
  await captureRecovery(page, 'recovery-390-en-dungeon.png');
  await page.setViewportSize({ width: 320, height: 480 });
  expect(await page.locator('.recovery-panel').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect(page.locator('.recovery-close')).toBeInViewport();
  await page.locator('.recovery-back').scrollIntoViewIfNeeded();
  await expect(page.locator('.recovery-confirm')).toBeInViewport();
  await expect(page.locator('.recovery-back')).toBeInViewport();
  await page.locator('.recovery-back').click();
  await expect(page.locator('.recovery-overlay')).toHaveCount(0);
});
for (const existing of [true, false]) {
  test(`Recovery reset reveals the rotated key and returns to ${existing ? 'the game' : 'character creation'}`, async ({ page }) => {
    await installCloud(page, { signedOut: true, existing, recoveryAccount: true });
    let requests = 0;
    await page.route('**/api/recover-account', route => {
      requests++;
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ authEmail: 'qa.persistence@coinquest.local', recoveryCode: 'DEMO-NEWK-EYAA', recoveryIssuedAt: Date.now() }) });
    });
    await page.goto('/debt/');
    await expect(page.locator('[data-first-load]')).toHaveCount(0);
    await page.locator('[data-forgot-password]').click();
    await page.locator('[data-recovery-username]').fill('qa.persistence');
    await page.locator('[data-recovery-code]').fill('DEMO-OLDK-EYAA');
    await page.locator('[data-recovery-password]').fill('TEST-new-password');
    await page.locator('[data-recovery-confirm]').fill('TEST-new-password');
    await page.locator('[data-recovery-form] .login-btn').click();
    await expect(page.locator('.recovery-code')).toHaveText('DEMO-NEWK-EYAA');
    await expect(page.locator('#recovery-title')).toBeFocused();
    expect(requests).toBe(1);
    if (!existing) expect(await page.locator('[data-char-form]').evaluate(el => !!el.closest('[inert]'))).toBe(true);
    await page.locator('.recovery-confirm').click();
    await expect(page.locator('.recovery-overlay')).toHaveCount(0);
    if (existing) await expect(page.locator('.login-gate')).toHaveCount(0);
    else {
      await expect(page.locator('[data-char-form]')).toBeVisible();
      await expect(page.locator('[data-char-name]')).toBeFocused();
      await page.locator('[data-char-name]').fill('TEST Recovered Hero');
    }
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_auth_v1')).recoveryCode)).toBe('DEMO-NEWK-EYAA');
  });
}
