import { randomUUID } from 'node:crypto';
import '../shared/pointy-logic.js';

const L = globalThis.PointyLogic;
const VERSION = 1;
const BLOCKED = new Set(['archived', 'deactivated', 'delete_requested', 'deleted']);
const CORE = ['tripName', 'participants', 'expenses', 'budgets', 'heroClasses', 'heroGenders',
  'heroSkins', 'characterIds', 'guestHeroes', 'promptpay', 'settleXp', 'settlementRecords', 'expenseTrash'];
const own = (map, key) => !!map && Object.hasOwn(map, key) ? map[key] : undefined;
const same = (a, b) => L.tripContentKey({ value: a }) === L.tripContentKey({ value: b });
const day = epoch => new Date(epoch + 7 * 3600000).toISOString().slice(0, 10);
const millis = v => typeof v?.toMillis === 'function' ? v.toMillis()
  : typeof v === 'number' && Number.isFinite(v) ? v : 0;

function insist(condition, code, status = 403) {
  if (condition) return;
  throw Object.assign(new Error(code), { status });
}

function id(value, code = 'invalid-id') {
  insist(typeof value === 'string' && /^[\w-]{1,120}$/.test(value)
    && !['__proto__', 'constructor', 'prototype'].includes(value), code, 400);
  return value;
}

function label(value, max = 80) {
  return L.validateText(value, { label: 'Name', max });
}

function account(data, uid) {
  insist(data && !BLOCKED.has(data.status) && !BLOCKED.has(data.lifecycleStatus), 'account-unavailable');
  return { ...data, uid };
}

async function heroFor(tx, db, player) {
  const key = player.characterId || player.character?.id;
  insist(/^\d{4}$/.test(key || ''), 'character-required', 409);
  const hero = (await tx.get(db.doc(`characters/${key}`))).data();
  insist(hero?.ownerUid === player.uid, 'character-required', 409);
  return { ...hero, id: key };
}

function createMeta(ownerUid, ownerName) {
  return { version: VERSION, ownerUid, ownerName, members: {}, requests: {}, drafts: {},
    phase: 'open', tracking: true, revision: 0 };
}

function member(meta, uid) {
  return own(meta.members, uid);
}

function role(meta, uid) {
  const row = member(meta, uid);
  if (!row) return 'visitor';
  if (meta.ownerUid === uid) return 'owner';
  return row.leftAt ? 'former' : 'member';
}

function playable(r) { return r === 'owner' || r === 'member'; }
function activeNames(meta) {
  return new Set(Object.values(meta.members).filter(m => !m.leftAt).map(m => m.name));
}

function baseBoard(raw, boardId) {
  const board = L.normalizeTripState(raw);
  board.activeCampaignId ||= `trip-${boardId}`;
  board.expenseTrash ||= [];
  return board;
}

async function recoverLegacyMeta(tx, db, board) {
  const chars = [...new Set([board.admin.characterId, ...Object.values(board.characterIds)])].filter(k => /^\d{4}$/.test(k || ''));
  const profiles = chars.length ? await tx.getAll(...chars.map(k => db.doc(`characters/${k}`))) : [];
  const owners = new Map(profiles.filter(s => s.exists && s.data().ownerUid).map(s => [s.id, s.data().ownerUid]));
  const fallback = Array.isArray(board.access?.ownerUids) ? board.access.ownerUids : [];
  const validFallback = fallback.length === 1 && typeof fallback[0] === 'string' && /^[\w-]{1,120}$/.test(fallback[0]);
  const ownerUid = owners.get(board.admin.characterId) || (validFallback ? fallback[0] : '');
  const meta = createMeta(ownerUid, board.admin.adminName || '');
  const joinedAt = millis(board.admin.createdAt);
  for (const [name, characterId] of Object.entries(board.characterIds)) {
    const uid = owners.get(characterId);
    if (uid && board.participants.includes(name) && !board.guestHeroes[name]) {
      meta.members[uid] = { name, characterId, joinedAt, leftAt: null, periods: [] };
    }
  }
  if (ownerUid && !member(meta, ownerUid)) {
    meta.members[ownerUid] = { name: board.admin.adminName || '', characterId: board.admin.characterId, joinedAt, leftAt: null, periods: [] };
  }
  return meta;
}

function activate(board, meta, player, hero, now) {
  const old = member(meta, player.uid);
  if (old && !old.leftAt && board.participants.includes(old.name)) return old;
  const linked = board.participants.find(name => board.characterIds[name] === hero.id && !board.guestHeroes[name]);
  const display = String(hero.name || player.username || 'Hero').trim().slice(0, 40);
  let name = linked || old?.name || display;
  if (!linked && !old?.leftAt && board.participants.includes(name)) name = `${display} · ${hero.id}`;
  if (!board.participants.includes(name)) board.participants.push(name);
  board.characterIds[name] = hero.id;
  board.heroClasses[name] = L.normalizeClass(hero.class || hero.cls);
  board.heroGenders[name] = hero.gender === 'female' ? 'female' : 'male';
  board.heroSkins[name] = String(hero.skin || '');
  board.budgets[name] ??= 3000;
  meta.members[player.uid] = { name, characterId: hero.id, joinedAt: now, leftAt: null, periods: old?.periods || [] };
  if (player.uid === meta.ownerUid) meta.ownerName = display;
  return meta.members[player.uid];
}

function snapshotCampaign(board) {
  const active = board.campaigns.find(c => c.id === board.activeCampaignId);
  const snapshot = { ...active, id: board.activeCampaignId, ...Object.fromEntries(CORE.map(k => [k, board[k]])) };
  board.campaigns = [snapshot, ...board.campaigns.filter(c => c.id !== snapshot.id)];
}

function updateAccess(board, meta, now) {
  const entries = Object.entries(meta.members);
  const owner = member(meta, meta.ownerUid) ? [meta.ownerUid] : [];
  board.access = { ...board.access, visibility: 'members',
    ownerUids: owner, memberUids: entries.filter(([, m]) => !m.leftAt).map(([uid]) => uid),
    formerUids: entries.filter(([, m]) => m.leftAt).map(([uid]) => uid),
    memberCharacterIds: entries.filter(([, m]) => !m.leftAt).map(([, m]) => m.characterId).filter(Boolean),
    updatedAt: now };
}

function status(board, meta) {
  return meta.phase === 'ended' && !L.pendingSettlements(board).length ? 'settled' : meta.phase;
}

function cleanBoard(board) {
  const { webLedger, admin, ...rest } = board;
  const { ownerHash, passwordHash, ...publicAdmin } = admin;
  return L.cleanFirestoreData({ ...rest, admin: publicAdmin, updatedAt: millis(board.updatedAt) });
}

function personalHistory(board, person) {
  const name = person.name;
  const campaigns = [board, ...board.campaigns.filter(c => c.id !== board.activeCampaignId)];
  const affects = row => row.from === name || row.to === name;
  return campaigns.flatMap(c => {
    const expenses = (c.expenses || []).flatMap(exp => {
      const share = L.splitShares(exp, c.participants)[name] || 0;
      const paid = L.payerMap(exp)[name] || 0;
      return share || paid || exp.sharedBy?.includes(name) ? [{ id: exp.id, desc: exp.desc, date: exp.date, share, paid }] : [];
    });
    const repayments = (c.settlementRecords || []).filter(r => r.kind === 'repayment' && affects(r))
      .map(({ id, from, to, amount, at, confirmedBy, confirmedAt, onBehalf }) => ({ id, from, to, amount, at, confirmedBy: confirmedBy?.name, confirmedAt, onBehalf }));
    const balances = L.pendingSettlements(c).filter(affects);
    return expenses.length || repayments.length || balances.length ? [{ title: c.tripName, expenses, repayments, balances }] : [];
  });
}

function confirmationProxy(board, meta, uid, draft, target) {
  const me = member(meta, uid)?.name;
  const parties = [draft.from, draft.to];
  if (parties.includes(me) && !target) return { as: me };
  if (meta.ownerUid !== uid) return null;
  const former = Object.values(meta.members).filter(m => m.leftAt && parties.includes(m.name));
  if (target) return former.some(m => m.name === target) ? { as: target, onBehalf: target } : null;
  if (former.length) return { as: former[0].name, onBehalf: former[0].name };
  if (parties.every(name => board.guestHeroes[name])) return { as: draft.from, onBehalf: draft.from };
  return null;
}

function describe(boardId, board, meta, uid, history) {
  const r = role(meta, uid);
  const view = { id: boardId, role: r, title: board.tripName, owner: meta.ownerName || board.admin.adminName || '',
    requestStatus: own(meta.requests, uid)?.status || '', canRequest: !!meta.ownerUid };
  if (r === 'former') return L.cleanFirestoreData({ ...view, personal: personalHistory(board, member(meta, uid)) });
  if (!playable(r)) return view;
  const roster = Object.entries(meta.members).map(([uid, m]) => ({ uid, name: m.name, leftAt: m.leftAt, characterId: m.characterId }));
  const pending = Object.values(meta.drafts).filter(d => d.campaignId === board.activeCampaignId)
    .map(d => ({ ...d, canConfirm: !!confirmationProxy(board, meta, uid, d), canCancel: d.actor.uid === uid || r === 'owner' }));
  return L.cleanFirestoreData({ ...view, board: cleanBoard(board), status: status(board, meta),
    revision: meta.revision, tracking: meta.tracking, person: member(meta, uid)?.name, roster,
    closure: meta.closure, transfer: r === 'owner' || meta.transfer?.target === uid ? meta.transfer : null,
    helpStatus: meta.help?.target === uid ? meta.help.status : '', pending, history,
    requests: r === 'owner' ? Object.entries(meta.requests).filter(([, q]) => q.status === 'pending')
      .map(([uid, q]) => ({ uid, ...q })) : [] });
}

function expenseSnapshot(expense) {
  if (!expense) return null;
  const { receipt, ...fields } = expense;
  return { ...fields, hasReceipt: !!receipt };
}

function receiptDateFits(exp, member, previous) {
  if (!member?.leftAt) return true;
  if (previous && (previous.sharedBy.includes(member.name) || Object.hasOwn(L.payerMap(previous), member.name))
    && (!exp.date || exp.date === previous.date)) return true;
  const date = typeof exp.date === 'string' ? exp.date.slice(0, 10) : '';
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && (member.periods || []).some(p => date >= day(p.joinedAt) && date <= day(p.leftAt));
}

function applyExpenses(board, meta, candidate, ctx) {
  const { actor, owner, event, alerts, confirmed } = ctx;
  const original = new Map(board.expenses.map(e => [String(e.id), e]));
  const added = [];
  const seen = new Set();
  insist(Array.isArray(candidate) && candidate.length <= 2000, 'invalid-expenses', 400);
  for (const expense of candidate) {
    const key = String(expense?.id ?? '');
    insist(key && key.length <= 120 && !seen.has(key), 'invalid-expense-id', 400);
    seen.add(key);
    const before = original.get(key);
    if (same(expense, before)) continue;
    insist(meta.phase === 'open', 'board-closed', 409);
    const payers = e => Object.keys(L.payerMap(e));
    const mine = e => !!actor.person && payers(e).length === 1 && payers(e)[0] === actor.person;
    insist(owner || mine(expense) && (!before || mine(before)), 'expense-payer-only');
    insist(!expense.receipt || typeof expense.receipt === 'string'
      && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(expense.receipt), 'invalid-receipt', 400);
    L.validateLedgerExpense(expense, board.participants);
    const names = new Set([...payers(expense), ...expense.sharedBy]);
    for (const person of Object.values(meta.members)) {
      if (names.has(person.name)) insist(receiptDateFits(expense, person, before), 'expense-outside-membership', 409);
    }
    const related = new Set([...names, ...(before?.sharedBy || []), ...(before ? payers(before) : [])]);
    const hasPayments = before && board.settlementRecords.some(r => r.kind === 'repayment' && related.has(r.from) && related.has(r.to));
    insist(!hasPayments || confirmed.has(key), 'expense-review-required', 409);
    event(before ? 'expense-edited' : 'expense-added', { item: key, before: expenseSnapshot(before), after: expenseSnapshot(expense) });
    if (!before) added.push({ key, former: Object.entries(meta.members).filter(([, m]) => m.leftAt && names.has(m.name)) });
  }
  for (const [key, expense] of original) {
    if (seen.has(key)) continue;
    insist(meta.phase === 'open' && owner, 'expense-remove-denied');
    event('expense-removed', { item: key, before: expenseSnapshot(expense) });
    board.expenseTrash = [...board.expenseTrash.filter(e => String(e.id) !== key), expense];
  }
  if (meta.tracking && added.length) {
    const old = L.pendingSettlements(board);
    const next = L.pendingSettlements({ ...board, expenses: candidate });
    const total = (list, name) => list.filter(d => d.from === name).reduce((sum, d) => sum + Math.round(d.amount * 100), 0);
    const notified = new Set();
    for (const { key, former } of added) {
      for (const [uid, person] of former) {
        const cents = total(next, person.name) - total(old, person.name);
        if (cents > 0 && !notified.has(uid)) {
          notified.add(uid);
          alerts.push({ uid, item: key, amount: cents / 100 });
        }
      }
    }
  }
  board.expenses = candidate;
}

function saveBoard(board, meta, body, ctx) {
  const { owner, actor } = ctx;
  const draft = body.state;
  insist(draft && typeof draft === 'object' && !Array.isArray(draft), 'invalid-board-state', 400);
  insist(body.revision === meta.revision, 'stale-board', 409);
  const select = (map, name) => own(map, name);
  if (owner && meta.phase === 'open') {
    if (draft.activeCampaignId && draft.activeCampaignId !== board.activeCampaignId) {
      insist(!Object.keys(meta.drafts).length, 'pending-repayment', 409);
      snapshotCampaign(board);
      const next = board.campaigns.find(c => c.id === draft.activeCampaignId);
      if (next) {
        for (const k of CORE) board[k] = next[k] ?? board[k];
        board.activeCampaignId = next.id;
      } else {
        board.activeCampaignId = id(draft.activeCampaignId, 'invalid-campaign');
        board.expenses = []; board.expenseTrash = []; board.settlementRecords = []; board.settleXp = {};
      }
      // Current real members keep their account identity even on old campaigns.
      for (const name of activeNames(meta)) {
        const row = Object.values(meta.members).find(m => m.name === name);
        if (name && row.characterId) {
          if (!board.participants.includes(name)) board.participants.push(name);
          board.characterIds[name] = row.characterId;
        }
      }
    }
    if (typeof draft.tripName === 'string' && draft.tripName !== board.tripName) board.tripName = label(draft.tripName);
    for (const name of Array.isArray(draft.participants) ? draft.participants : []) {
      if (board.participants.includes(name) || !select(draft.guestHeroes, name)) continue;
      insist(typeof name === 'string' && name.trim() && name.length <= 85 && !name.includes('\u0000'), 'invalid-guest-name', 400);
      board.participants.push(name);
      board.guestHeroes[name] = true;
    }
    const keep = new Set(draft.participants);
    const used = name => [...board.expenses, ...board.expenseTrash].some(e => e.sharedBy?.includes(name) || L.payerMap(e)[name])
      || board.settlementRecords.some(r => r.from === name || r.to === name);
    for (const name of board.participants.filter(name => board.guestHeroes[name] && !keep.has(name) && !used(name))) {
      board.participants = board.participants.filter(p => p !== name);
      for (const key of ['guestHeroes', 'budgets', 'heroClasses', 'heroGenders', 'heroSkins', 'promptpay']) delete board[key][name];
    }
  }
  if (meta.phase === 'open') {
    for (const name of board.participants) {
      if (!owner && name !== actor.person) continue;
      for (const key of ['budgets', 'heroClasses', 'heroGenders', 'heroSkins', 'promptpay']) {
        const value = select(draft[key], name);
        if (['string', 'number'].includes(typeof value)) board[key][name] = value;
      }
    }
  }
  if (owner && draft.settings && typeof draft.settings === 'object') {
    for (const key of Object.keys(board.settings)) {
      if (typeof draft.settings[key] === typeof board.settings[key]) board.settings[key] = draft.settings[key];
    }
  }
  applyExpenses(board, meta, draft.expenses, { ...ctx, confirmed: new Set(Array.isArray(body.confirmedExpenseIds) ? body.confirmedExpenseIds.map(String) : []) });
}

function paymentChange(board, meta, action, body, ctx) {
  const { actor, owner, event, now } = ctx;
  if (action === 'repayment-confirm' && !own(meta.drafts, body.draft)
    && board.settlementRecords.some(r => r.id === body.draft || r.correctionId === body.draft)) return { draftId: body.draft };
  insist(meta.phase === 'open' || action !== 'repayment-edit' && status(board, meta) === 'ended', 'board-closed', 409);
  if (action === 'repayment-cancel') {
    const key = id(body.draft);
    const draft = own(meta.drafts, key);
    insist(draft && (owner || draft.actor.uid === actor.uid), 'repayment-cancel-denied');
    delete meta.drafts[key];
    event('repayment-cancelled', { item: key });
    return { draftId: key };
  }
  if (action === 'repayment-confirm') {
    const key = id(body.draft);
    const draft = own(meta.drafts, key);
    if (!draft && board.settlementRecords.some(r => r.id === key || r.correctionId === key)) return { draftId: key };
    insist(draft?.campaignId === board.activeCampaignId, 'repayment-not-found', 404);
    const proxy = confirmationProxy(board, meta, actor.uid, draft, body.onBehalf);
    insist(proxy, 'confirmation-party-only');
    const { from, to, amount, original } = draft;
    const confirmation = { confirmedBy: actor, confirmedAt: now, onBehalf: proxy.onBehalf || '' };
    if (original) {
      insist(meta.phase === 'open', 'board-closed', 409);
      const index = board.settlementRecords.findIndex(r => String(r.id) === original);
      const old = board.settlementRecords[index];
      insist(old && same(old.amount, draft.before), 'repayment-changed', 409);
      board.settlementRecords[index] = { ...old, amount, correctionId: key, ...confirmation };
      event('repayment-corrected', { item: original, before: old, after: board.settlementRecords[index], madeBy: draft.actor });
    } else {
      const due = L.pendingSettlements(board).find(r => r.from === from && r.to === to);
      insist(due && Math.round(due.amount * 100) >= Math.round(amount * 100), 'repayment-amount-changed', 409);
      const next = L.confirmSettlement(board, from, to, now);
      board.settlementRecords = next.settlementRecords.slice(0, -1).concat({
        ...next.settlementRecords.at(-1), id: key, amount, madeBy: draft.actor, ...confirmation });
      board.settleXp = next.settleXp;
      event('repayment-confirmed', { item: key, after: board.settlementRecords.at(-1) });
    }
    delete meta.drafts[key];
    return { draftId: key };
  }
  const key = id(body.id);
  const old = action === 'repayment-edit' ? board.settlementRecords.find(r => String(r.id) === String(body.original) && r.kind === 'repayment') : null;
  insist(action !== 'repayment-edit' || old, 'repayment-not-found', 404);
  const amount = L.validateNumber(body.amount, { label: 'Amount', min: .01, max: 100000000, decimals: 2 });
  const from = old?.from || body.from, to = old?.to || body.to;
  insist(from !== to && board.participants.includes(from) && board.participants.includes(to), 'invalid-pair', 400);
  insist(owner || [from, to].includes(actor.person), 'repayment-party-only');
  const existing = own(meta.drafts, key);
  if (existing || board.settlementRecords.some(r => r.id === key || r.correctionId === key)) return { draftId: key };
  const pending = Object.values(meta.drafts).find(d => d.campaignId === board.activeCampaignId
    && (old ? d.original === String(old.id) : !d.original && d.from === from && d.to === to));
  if (pending) {
    insist(pending.amount === amount, 'pending-repayment', 409);
    return { draftId: pending.id };
  }
  if (!old) {
    const due = L.pendingSettlements(board).find(r => r.from === from && r.to === to);
    insist(due && Math.round(due.amount * 100) === Math.round(body.expectedDue * 100) && amount <= due.amount, 'repayment-amount-changed', 409);
  }
  meta.drafts[key] = { id: key, from, to, amount, original: old ? String(old.id) : '', before: old?.amount || 0,
    campaignId: board.activeCampaignId, actor, at: now };
  event(old ? 'repayment-correction-proposed' : 'repayment-proposed', { item: key, after: meta.drafts[key] });
  return { draftId: key };
}

function endMembership(board, meta, uid, now) {
  const person = member(meta, uid);
  insist(uid !== meta.ownerUid && person && !person.leftAt, 'active-member-required', 409);
  person.periods = [...(person.periods || []), { joinedAt: person.joinedAt, leftAt: now }];
  person.leftAt = now;
  if (meta.transfer?.target === uid) delete meta.transfer;
}

async function listedBoards(db, actor, includeArchived) {
  const player = account((await db.doc(`users/${actor.uid}`).get()).data(), actor.uid);
  const collection = db.collection('trips');
  const queries = ['ownerUids', 'memberUids', 'formerUids'].map(key => collection.where(`access.${key}`, 'array-contains', actor.uid));
  if (player.characterId) {
    queries.push(collection.where('access.memberCharacterIds', 'array-contains', player.characterId));
    queries.push(collection.where('admin.characterId', '==', player.characterId));
  }
  const [groups, notices] = await Promise.all([Promise.all(queries.map(q => q.get())),
    db.collection(`partyLedgerNotices/${actor.uid}/items`).orderBy('at', 'desc').limit(60).get()]);
  const keyed = new Map(groups.flatMap(s => s.docs).map(s => [s.id, s.data()]));
  const entries = [...keyed].flatMap(([id, raw]) => {
    const board = baseBoard(raw, id), meta = raw.webLedger;
    if (meta?.version === VERSION) {
      const r = role(meta, actor.uid);
      if (!playable(r) || raw.archived && !(includeArchived && r === 'owner')) return [];
      return [{ id, data: { ...cleanBoard(board), tracking: meta.tracking }, role: r }];
    }
    const owns = raw.access?.ownerUids?.includes(actor.uid) || !!player.characterId && raw.admin?.characterId === player.characterId;
    const linked = !!player.characterId && Object.values(board.characterIds).includes(player.characterId);
    if (!(owns || linked) || raw.archived && !(includeArchived && owns)) return [];
    return [{ id, data: cleanBoard(board), role: owns ? 'owner' : 'member' }];
  });
  const visibleNotices = notices.docs.map(n => ({ id: n.id, ...n.data() })).filter(n => {
    const board = keyed.get(n.boardId);
    return board && !board.archived && board.webLedger?.tracking !== false;
  });
  return { entries, notices: visibleNotices };
}

export async function runPartyLedger(db, actor, body, now = Date.now()) {
  const action = body.action;
  if (action === 'list') return listedBoards(db, actor, body.includeArchived === true);
  if (action === 'admin-help-list') {
    insist(actor.superAdmin, 'admin-only');
    const pending = await db.collection('partyLedgerHelp').where('status', '==', 'pending').limit(100).get();
    return { requests: pending.docs.map(s => ({ id: s.id, ...s.data() })) };
  }
  const boardId = id(body.boardId, 'invalid-board-id');
  const ref = db.doc(`trips/${boardId}`);
  const historyRef = ref.collection('partyHistory');
  return db.runTransaction(async tx => {
    const snapshot = await tx.get(ref);
    const raw = snapshot.data();
    const adminAction = action === 'admin-help-approve';
    if (adminAction) insist(actor.superAdmin, 'admin-only');
    const player = adminAction ? null : account((await tx.get(db.doc(`users/${actor.uid}`))).data(), actor.uid);
    if (action === 'exists') return { exists: snapshot.exists };
    if (action === 'create') insist(!snapshot.exists, 'board-exists', 409);
    else insist(snapshot.exists && (!raw.archived || action === 'archive'), 'board-unavailable', 404);

    const board = baseBoard(raw, boardId);
    const meta = action === 'create' ? createMeta(actor.uid, player.character?.name || player.username || '')
      : raw.webLedger?.version === VERSION ? raw.webLedger : await recoverLegacyMeta(tx, db, board);
    const r = role(meta, actor.uid);
    if (action === 'read') {
      const history = playable(r) ? (await tx.get(historyRef.orderBy('at', 'desc').limit(60))).docs.map(s => ({ id: s.id, ...s.data() })) : undefined;
      return { view: describe(boardId, board, meta, actor.uid, history) };
    }
    const ownerRecovery = action === 'request-admin-help' || adminAction || action === 'accept-transfer';
    insist(meta.ownerUid || ownerRecovery, 'board-owner-unavailable', 409);
    const eventRows = [], alerts = [];
    const by = { uid: actor.uid, person: member(meta, actor.uid)?.name || '', name: member(meta, actor.uid)?.name || player?.username || 'Admin' };
    const event = (kind, details = {}) => eventRows.push({ kind, actor: by, at: now, campaignId: board.activeCampaignId, ...details });
    const owner = r === 'owner';
    const mustOwn = () => insist(owner, 'owner-only');
    const mustPlay = () => insist(playable(r), 'member-only');
    const helpRef = db.doc(`partyLedgerHelp/${boardId}`);
    let helpUpdate;
    let result = {};
    switch (action) {
      case 'create': {
        board.tripName = label(body.title);
        board.admin = { ...board.admin, createdAt: now, urlLocked: true };
        if (player.characterId || player.character?.id) {
          const m = activate(board, meta, player, await heroFor(tx, db, player), now);
          board.admin.characterId = m.characterId;
        } else {
          meta.members[actor.uid] = { name: '', characterId: '', joinedAt: now, leftAt: null, periods: [] };
        }
        board.admin.adminName = meta.ownerName;
        event('board-created');
        break;
      }
      case 'pin-character': {
        mustOwn();
        insist(meta.phase === 'open', 'board-closed', 409);
        const m = activate(board, meta, player, await heroFor(tx, db, player), now);
        board.admin.characterId = m.characterId;
        board.admin.adminName = meta.ownerName;
        break;
      }
      case 'request-join': {
        insist(!playable(r), 'already-member', 409);
        if (own(meta.requests, actor.uid)?.status === 'pending') return { view: describe(boardId, board, meta, actor.uid) };
        const hero = await heroFor(tx, db, player);
        meta.requests[actor.uid] = { name: hero.name || player.username, characterId: hero.id, status: 'pending', at: now };
        event('join-requested', { target: actor.uid });
        break;
      }
      case 'decide-join': {
        mustOwn();
        const target = id(body.target);
        const request = own(meta.requests, target);
        if (playable(role(meta, target)) && body.accept === true) return { view: describe(boardId, board, meta, actor.uid) };
        insist(request?.status === 'pending' && typeof body.accept === 'boolean', 'join-not-pending', 409);
        if (body.accept) {
          const applicant = account((await tx.get(db.doc(`users/${target}`))).data(), target);
          activate(board, meta, applicant, await heroFor(tx, db, applicant), now);
        }
        delete meta.requests[target];
        event(body.accept ? 'join-approved' : 'join-declined', { target });
        break;
      }
      case 'accept-invite': {
        const inviteRef = db.doc(`users/${actor.uid}/boardInvites/${id(body.inviteId)}`);
        const inv = (await tx.get(inviteRef)).data();
        insist(inv?.targetOwnerUid === actor.uid && inv.tripId === boardId, 'invite-unavailable', 404);
        if (inv.status === 'accepted' && playable(r)) return { view: describe(boardId, board, meta, actor.uid) };
        insist(inv.status === 'pending' && millis(inv.expiresAt) > now, 'invite-unavailable', 409);
        const hero = await heroFor(tx, db, player);
        insist(inv.targetCharacterId === hero.id, 'invite-unavailable', 409);
        activate(board, meta, player, hero, now);
        delete meta.requests[actor.uid];
        tx.update(inviteRef, { status: 'accepted', respondedAt: now });
        event('invite-accepted');
        break;
      }
      case 'save':
        mustPlay();
        saveBoard(board, meta, body, { actor: by, owner, event, alerts });
        break;
      case 'archive':
        mustOwn();
        insist(typeof body.archived === 'boolean', 'invalid-archive', 400);
        board.archived = body.archived;
        event(body.archived ? 'board-archived' : 'board-restored');
        break;
      case 'leave': {
        insist(r === 'member', 'active-member-required', 409);
        const related = d => d.from === by.person || d.to === by.person;
        const campaigns = [board, ...board.campaigns.filter(c => c.id !== board.activeCampaignId)];
        insist(!campaigns.some(c => L.pendingSettlements(c).some(related)) && !Object.values(meta.drafts).some(related), 'member-has-balance', 409);
        endMembership(board, meta, actor.uid, now);
        event('member-left', { target: actor.uid });
        break;
      }
      case 'remove-member': {
        mustOwn();
        const target = id(body.target);
        endMembership(board, meta, target, now);
        if (meta.help?.target === target) {
          meta.help.status = 'resolved';
          helpUpdate = meta.help;
        }
        event('member-removed', { target });
        break;
      }
      case 'offer-transfer':
      case 'admin-help-approve': {
        if (!adminAction) mustOwn();
        const target = adminAction ? meta.help?.target : id(body.target);
        insist(target && target !== meta.ownerUid && role(meta, target) === 'member', 'active-member-required', 409);
        insist(!adminAction || meta.help?.status === 'pending', 'help-not-pending', 409);
        meta.transfer = { id: randomUUID(), target, ownerUid: meta.ownerUid, offeredBy: by, at: now };
        if (meta.help?.status === 'pending') {
          meta.help.status = adminAction ? 'offered' : 'resolved';
          helpUpdate = meta.help;
        }
        event(adminAction ? 'admin-transfer-offered' : 'transfer-offered', { target, reason: adminAction ? meta.help.reason : '' });
        break;
      }
      case 'accept-transfer': {
        const transfer = meta.transfer;
        insist(r === 'member' && transfer?.target === actor.uid && transfer.id === body.transferId && transfer.ownerUid === meta.ownerUid,
          'transfer-unavailable', 409);
        const previous = meta.ownerUid;
        meta.ownerUid = actor.uid;
        meta.ownerName = member(meta, actor.uid).name;
        board.admin.characterId = member(meta, actor.uid).characterId;
        board.admin.adminName = meta.ownerName;
        delete meta.transfer;
        if (meta.help) {
          meta.help.status = 'resolved';
          helpUpdate = meta.help;
        }
        event('transfer-accepted', { before: previous, after: actor.uid });
        break;
      }
      case 'request-admin-help': {
        insist(r === 'member', 'active-member-required');
        insist(!meta.transfer && meta.help?.status !== 'pending', 'help-not-available', 409);
        meta.help = { target: actor.uid, memberName: by.name, boardId, title: board.tripName,
          owner: meta.ownerName, reason: label(body.reason, 400), status: 'pending', at: now };
        helpUpdate = meta.help;
        event('admin-help-requested', { target: actor.uid });
        break;
      }
      case 'end':
      case 'hard-close':
      case 'reopen':
      case 'resume-tracking': {
        mustOwn();
        const before = status(board, meta);
        if (action === 'end') {
          insist(meta.phase === 'open', 'board-closed', 409);
          meta.phase = 'ended';
        } else if (action === 'hard-close') {
          insist(meta.phase !== 'hard-closed', 'board-closed', 409);
          meta.phase = 'hard-closed';
          meta.tracking = false;
          meta.closure = { at: now, by, balances: L.pendingSettlements(board) };
        } else if (action === 'reopen') {
          insist(meta.phase !== 'open', 'board-already-open', 409);
          meta.phase = 'open';
        } else {
          insist(meta.phase !== 'hard-closed', 'board-closed', 409);
          meta.tracking = true;
        }
        event(action, { before, after: status(board, meta), ...(action === 'hard-close' ? { closure: meta.closure } : {}) });
        break;
      }
      case 'repayment-create':
      case 'repayment-confirm':
      case 'repayment-edit':
      case 'repayment-cancel':
        mustPlay();
        result = paymentChange(board, meta, action, body, { actor: by, owner, event, now });
        break;
      default:
        insist(false, 'unknown-action', 400);
    }
    meta.revision++;
    snapshotCampaign(board);
    updateAccess(board, meta, now);
    board.webLedger = meta;
    tx.set(ref, L.cleanFirestoreData({ ...board, updatedAt: now }));
    for (const row of eventRows) tx.create(historyRef.doc(), L.cleanFirestoreData(row));
    if (helpUpdate) tx.set(helpRef, helpUpdate);
    for (const alert of alerts) {
      const notice = db.doc(`partyLedgerNotices/${alert.uid}/items/${boardId}-${meta.revision}`);
      tx.set(notice, { boardId, title: board.tripName, amount: alert.amount, at: now, item: alert.item });
    }
    return { ...result, view: describe(boardId, board, meta, actor.uid) };
  });
}
