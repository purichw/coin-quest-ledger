import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { runPartyLedger } from '../../server/party-ledger.js';

const projectId = 'demo-coin-quest';
const L = globalThis.PointyLogic;
const start = Date.parse('2026-11-20T09:00:00+07:00');
let env, app, db, count = 0;

before(async () => {
  assert.match(process.env.FIRESTORE_EMULATOR_HOST || '', /^127\.0\.0\.1:/);
  app = initializeApp({ projectId }, 'party-ledger-cases');
  db = getFirestore(app);
  env = await initializeTestEnvironment({ projectId, firestore: {
    rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8')
  } });
});
after(async () => { await env?.cleanup(); if (app) await deleteApp(app); });

async function fixture({ join = true } = {}) {
  const n = ++count, boardId = `party-ledger-case-${n}`;
  const actors = {};
  for (const [i, name] of ['A', 'B', 'C', 'D'].entries()) {
    const uid = `party-${n}-${name}`, characterId = String(8000 + n * 10 + i);
    await db.doc(`users/${uid}`).set({ uid, username: name.toLowerCase(), status: 'active', characterId });
    await db.doc(`characters/${characterId}`).set({ id: characterId, ownerUid: uid, name, class: 'warrior' });
    actors[name] = { uid, characterId };
  }
  const call = (who, action, extra = {}, at = start) =>
    runPartyLedger(db, actors[who] || who, { boardId, ...extra, action }, at);
  const read = async who => (await call(who, 'read')).view;
  await call('A', 'create', { title: 'Weekend trip' });
  const add = async (who, at = start) => {
    await call(who, 'request-join', {}, at);
    await call('A', 'decide-join', { target: actors[who].uid, accept: true }, at);
  };
  if (join) { await add('B'); await add('C'); }
  const save = async (who, change, extra = {}, at = start) => {
    const v = await read(who);
    return call(who, 'save', { revision: v.revision, state: change(v.board), ...extra }, at);
  };
  const expense = (id, paidBy, amount, sharedBy, date) => ({ id, desc: id, paidBy, amount, sharedBy, ...(date ? { date } : {}) });
  const pay = async (actor, from, to, amount, expectedDue, id, as = actor) => {
    const draft = await call(actor, 'repayment-create', { from, to, amount, expectedDue, id });
    return call(as, 'repayment-confirm', { draft: draft.draftId });
  };
  return { boardId, actors, call, read, add, save, expense, pay };
}

test('TC-INV-05, TC-BOARD-04 and TC-BOARD-15 · private preview, approval and payer permissions', async () => {
  const f = await fixture({ join: false });
  await f.save('A', board => ({ ...board, expenses: [f.expense('Private dinner', 'A', 55, ['A'])] }));
  const outsider = await f.read('C');
  assert.equal(outsider.title, 'Weekend trip');
  assert.equal(outsider.owner, 'A');
  assert.equal(outsider.role, 'visitor');
  assert.equal(outsider.board, undefined);
  assert.equal(JSON.stringify(outsider).includes('Private dinner'), false);
  const c = env.authenticatedContext(f.actors.C.uid).firestore();
  await assertFails(getDoc(doc(c, 'trips', f.boardId)));
  for (let i = 0; i < 2; i++) await f.call('C', 'request-join');
  assert.equal((await f.read('A')).requests.length, 1);
  assert.equal((await f.read('C')).requestStatus, 'pending');
  await assert.rejects(f.call('C', 'decide-join', { target: f.actors.C.uid, accept: true }), /owner-only/);
  await f.add('C');
  assert.equal((await f.read('C')).board.expenses[0].desc, 'Private dinner');
  await assertFails(setDoc(doc(c, 'trips', f.boardId), { webLedger: { version: 1 } }, { merge: true }));
  await assert.rejects(f.save('C', b => ({ ...b, expenses: [...b.expenses, f.expense('Disallowed', 'A', 100, ['A', 'C'])] })), /expense-payer-only/);
  await f.save('A', b => ({ ...b, expenses: [...b.expenses, f.expense('On behalf', 'C', 100, ['A', 'C'])] }));
  await f.save('C', b => ({ ...b, expenses: b.expenses.map(e => e.id === 'On behalf' ? { ...e, amount: 110 } : e) }));
  assert.equal((await f.read('C')).history.find(e => e.kind === 'expense-edited').after.amount, 110);
  const legacy = `${f.boardId}-legacy`;
  await db.doc(`trips/${legacy}`).set({ tripName: 'Old trip', participants: ['A', 'C'], admin: { characterId: f.actors.A.characterId }, characterIds: {
    A: f.actors.A.characterId, C: f.actors.C.characterId }, expenses: [f.expense('Old meal', 'A', 80, ['A', 'C'])] });
  const legacyAs = who => runPartyLedger(db, f.actors[who], { action: 'read', boardId: legacy });
  assert.equal((await legacyAs('C')).view.board.expenses[0].id, 'Old meal');
  assert.equal((await legacyAs('D')).view.board, undefined);
  await assertFails(getDoc(doc(env.authenticatedContext(f.actors.D.uid).firestore(), 'trips', legacy)));
});

test('A verified member can recover a legacy board with no owner through an Admin offer', async () => {
  const f = await fixture({ join: false });
  const characterId = f.actors.B.characterId;
  await db.doc(`trips/${f.boardId}`).set({
    tripName: 'Legacy board', participants: ['B'], characterIds: { B: characterId },
    admin: { adminName: 'Former organizer' }, access: { memberCharacterIds: [characterId] }
  });
  assert.equal((await f.read('B')).role, 'member');
  await assert.rejects(f.call('C', 'request-admin-help', { reason: 'Please recover this board' }), /active-member-required/);
  await assert.rejects(f.call('B', 'accept-transfer', { transferId: 'unapproved' }), /transfer-unavailable/);
  await f.call('B', 'request-admin-help', { reason: 'The old owner link is missing' });
  await assert.rejects(f.call('B', 'admin-help-approve'), /admin-only/);
  await f.call({ uid: 'party-admin', superAdmin: true }, 'admin-help-approve');
  const pending = await f.read('B');
  assert.equal(pending.role, 'member');
  await f.call('B', 'accept-transfer', { transferId: pending.transfer.id });
  const recovered = await f.read('B');
  assert.equal(recovered.role, 'owner');
  assert.deepEqual(recovered.board.participants, ['B']);
  assert.equal(recovered.board.tripName, 'Legacy board');
});

test('TC-BOARD-06–09, TC-SET-04 and TC-SET-08 · expenses, partial money, hard closure and reopening', async () => {
  const f = await fixture();
  await f.save('B', b => ({ ...b, expenses: [f.expense('meal', 'B', 300, ['A', 'B', 'C'])] }));
  await f.pay('C', 'C', 'B', 50, 100, 'first');
  await f.call('C', 'repayment-confirm', { draft: 'first' });
  assert.equal((await f.read('B')).board.settlementRecords.length, 1);
  await f.pay('C', 'C', 'B', 50, 50, 'second', 'B');
  const edit = b => ({ ...b, expenses: b.expenses.map(e => ({ ...e, amount: 450 })) });
  await assert.rejects(f.save('B', edit), /expense-review-required/);
  await f.save('B', edit, { confirmedExpenseIds: ['meal'] });
  const open = await f.read('A');
  assert.deepEqual(L.pendingSettlements(open.board), [
    { from: 'A', to: 'B', amount: 150 }, { from: 'C', to: 'B', amount: 50 }
  ]);
  assert.equal(open.board.settlementRecords.length, 2);
  assert.deepEqual(open.board.settleXp, { C: 180, B: 120 });
  await assert.rejects(f.call('B', 'end'), /owner-only/);
  assert.equal((await f.call('A', 'end')).view.status, 'ended');
  await assert.rejects(f.save('A', edit, { confirmedExpenseIds: ['meal'] }).then(async () => {
    await f.save('A', b => ({ ...b, expenses: b.expenses.map(e => ({ ...e, amount: 451 })) }), { confirmedExpenseIds: ['meal'] });
  }), /board-closed/);
  await f.pay('C', 'C', 'B', 50, 50, 'third');
  await f.pay('A', 'A', 'B', 150, 150, 'fourth');
  assert.equal((await f.read('A')).status, 'settled');
  await assert.rejects(f.call('B', 'repayment-edit', { original: 'fourth', id: 'fix', amount: 130 }), /board-closed/);
  await f.call('A', 'reopen');
  await f.call('B', 'repayment-edit', { original: 'fourth', id: 'fix', amount: 130 });
  await f.call('B', 'repayment-confirm', { draft: 'fix' });
  assert.equal((await f.read('A')).status, 'open');
  assert.deepEqual(L.pendingSettlements((await f.read('A')).board), [{ from: 'A', to: 'B', amount: 20 }]);
  const closed = (await f.call('A', 'hard-close')).view;
  assert.equal(closed.status, 'hard-closed');
  assert.equal(closed.tracking, false);
  assert.equal(closed.closure.by.uid, f.actors.A.uid);
  assert.deepEqual(closed.closure.balances, [{ from: 'A', to: 'B', amount: 20 }]);
  await assert.rejects(f.save('A', b => ({ ...b, expenses: [...b.expenses, f.expense('late', 'A', 40, ['A'])] })), /board-closed/);
  assert.equal((await f.call('A', 'reopen')).view.tracking, false);
  assert.equal((await f.call('A', 'resume-tracking')).view.tracking, true);
});

test('TC-BOARD-10–12 and TC-SET-06/07 · personal history, corrections, alerts, proxy and return', async () => {
  const f = await fixture();
  await f.save('B', b => ({ ...b, expenses: [f.expense('group', 'B', 200, ['B', 'C']), f.expense('private', 'B', 180, ['A', 'B'])] }));
  await f.call('A', 'repayment-create', { from: 'C', to: 'B', amount: 100, expectedDue: 100, id: 'original' });
  await assert.rejects(f.call('A', 'repayment-confirm', { draft: 'original', onBehalf: 'C' }), /confirmation-party-only/);
  await f.call('C', 'repayment-confirm', { draft: 'original' });
  await f.call('A', 'repayment-edit', { original: 'original', id: 'correction', amount: 80 });
  await assert.rejects(f.call('A', 'repayment-confirm', { draft: 'correction' }), /confirmation-party-only/);
  assert.equal((await f.read('B')).board.settlementRecords[0].amount, 100);
  await f.call('B', 'repayment-confirm', { draft: 'correction' });
  assert.equal((await f.read('B')).board.settlementRecords[0].amount, 80);
  await assert.rejects(f.call('C', 'leave'), /member-has-balance/);
  const nextDay = start + 86400000;
  await f.call('A', 'remove-member', { target: f.actors.C.uid }, nextDay);
  assert.equal((await f.read('C')).role, 'former');
  assert.equal((await f.read('C')).board, undefined);
  assert.equal(JSON.stringify((await f.read('C')).personal).includes('private'), false);
  await f.save('B', b => ({ ...b, expenses: [...b.expenses, f.expense('Taxi', 'B', 200, ['B', 'C'], '2026-11-20T19:30')] }), {}, nextDay + 60000);
  const { notices } = await f.call('C', 'list');
  assert.equal(notices.length, 1);
  assert.equal(notices[0].amount, 100);
  assert.deepEqual((await f.read('C')).personal[0].balances, [{ from: 'C', to: 'B', amount: 120 }]);
  await f.call('A', 'repayment-create', { from: 'C', to: 'B', amount: 30, expectedDue: 120, id: 'proxy' });
  await f.call('A', 'repayment-confirm', { draft: 'proxy', onBehalf: 'C' });
  const proxy = (await f.read('B')).board.settlementRecords.find(r => r.id === 'proxy');
  assert.equal(proxy.confirmedBy.uid, f.actors.A.uid);
  assert.equal(proxy.onBehalf, 'C');
  await f.add('C', nextDay + 120000);
  await f.call('A', 'repayment-create', { from: 'C', to: 'B', amount: 90, expectedDue: 90, id: 'after-return' });
  await assert.rejects(f.call('A', 'repayment-confirm', { draft: 'after-return', onBehalf: 'C' }), /confirmation-party-only/);
  await f.call('C', 'repayment-confirm', { draft: 'after-return' });
  const v = (await f.call('C', 'leave')).view;
  assert.equal(v.role, 'former');
  assert.deepEqual(v.personal[0].balances, []);
  await f.call('A', 'hard-close');
  await f.call('A', 'reopen');
  await f.save('B', b => ({ ...b, expenses: [...b.expenses, f.expense('Taxi 2', 'B', 200, ['B', 'C'], '2026-11-20T20:30')] }));
  assert.equal((await f.call('C', 'list')).notices.length, 0);
  await f.call('A', 'resume-tracking');
  assert.equal((await f.call('C', 'list')).notices.length, 1);
});

test('TC-SET-04 · one confirmation per payment and a second real payment at the same amount', async () => {
  const f = await fixture();
  await f.save('B', b => ({ ...b, expenses: [f.expense('two-person meal', 'B', 300, ['B', 'C'])] }));
  await f.call('C', 'repayment-create', { from: 'C', to: 'B', amount: 50, expectedDue: 150, id: 'payment-1' });
  await Promise.all(['B', 'C'].map(actor => f.call(actor, 'repayment-confirm', { draft: 'payment-1' })));
  const first = (await f.read('B')).board;
  assert.deepEqual(L.pendingSettlements(first), [{ from: 'C', to: 'B', amount: 100 }]);
  assert.equal(first.settlementRecords.length, 1);
  await f.pay('C', 'C', 'B', 50, 100, 'payment-2');
  const second = (await f.read('B')).board;
  assert.deepEqual(L.pendingSettlements(second), [{ from: 'C', to: 'B', amount: 50 }]);
  assert.equal(second.settlementRecords.length, 2);
  assert.deepEqual(second.settleXp, first.settleXp);
});

test('TC-INV-06, TC-BOARD-13/14 and TC-SET-05 · existing invites, Guest confirmation and owner transfer', async () => {
  const f = await fixture();
  const { uid, characterId } = f.actors.D, inviteId = 'legacy-invite';
  await db.doc(`users/${uid}/boardInvites/${inviteId}`).set({
    tripId: f.boardId, targetOwnerUid: uid, targetCharacterId: characterId, status: 'pending', expiresAt: start + 1000
  });
  await f.call('D', 'accept-invite', { inviteId });
  await f.call('D', 'accept-invite', { inviteId });
  assert.equal((await f.read('D')).board.participants.filter(name => name === 'D').length, 1);
  await f.save('A', b => ({ ...b, participants: [...b.participants, 'X', 'Y'], guestHeroes: { X: true, Y: true },
    expenses: [f.expense('Guest meal', 'Y', 150, ['X'])] }));
  await f.pay('A', 'X', 'Y', 50, 150, 'guest-payment');
  assert.equal((await f.read('A')).board.settlementRecords[0].confirmedBy.uid, f.actors.A.uid);
  assert.equal((await f.read('A')).board.characterIds.X, undefined);
  await f.call('A', 'offer-transfer', { target: f.actors.B.uid });
  assert.equal((await f.read('A')).role, 'owner');
  const offer = (await f.read('B')).transfer.id;
  await assert.rejects(f.call('C', 'accept-transfer', { transferId: offer }), /transfer-unavailable/);
  await f.call('A', 'end');
  await f.call('B', 'accept-transfer', { transferId: offer });
  assert.equal((await f.read('A')).role, 'member');
  await f.call('B', 'reopen');
  await f.call('C', 'request-admin-help', { reason: 'We cannot reach the new owner' });
  await assert.rejects(f.call('D', 'admin-help-approve'), /admin-only/);
  const admin = { uid: 'synthetic-admin', superAdmin: true };
  assert.equal((await f.call(admin, 'admin-help-list')).requests.some(r => r.boardId === f.boardId), true);
  await f.call(admin, 'admin-help-approve');
  assert.equal((await f.read('B')).role, 'owner');
  await f.call('C', 'accept-transfer', { transferId: (await f.read('C')).transfer.id });
  assert.equal((await f.read('C')).role, 'owner');
  assert.equal((await f.read('B')).role, 'member');
});
