const ledgerCopy = {
  th: {
    open: 'เปิดรับค่าใช้จ่าย', ended: 'จบทริปแล้ว · รอคืนเงิน', settled: 'ปิดยอดแล้ว', 'hard-closed': 'ปิดบอร์ดแล้ว',
    owner: 'เจ้าของบอร์ด', refresh: 'โหลดข้อมูลล่าสุด', request: 'ขอเข้าร่วมบอร์ด', requested: 'รอเจ้าของอนุมัติ',
    signIn: 'เข้าสู่ระบบเพื่อเปิดบอร์ด', signinButton: 'เข้าสู่ระบบ', personal: 'ประวัติของฉัน', readOnly: 'อ่านอย่างเดียว',
    emptyHistory: 'ยังไม่มีรายการที่เกี่ยวกับคุณ', approve: 'อนุมัติ', decline: 'ปฏิเสธ', requests: 'คำขอเข้าร่วม',
    end: 'จบทริป', hard: 'ปิดบอร์ดเลย', reopen: 'เปิดบอร์ดเดิม', resume: 'เปิดการติดตาม', paused: 'พักการแจ้งเตือน',
    closePrompt: 'ปิดบอร์ดเลยและพักการแจ้งเตือนเงินคืนหรือไม่? ยอด ณ เวลาปิดจะอยู่ในประวัติ',
    endPrompt: 'จบทริปและปิดรับค่าใช้จ่ายหรือไม่? คู่คืนเงินยังบันทึกเงินที่โอนได้',
    removeMemberPrompt: 'นำสมาชิกออกจากบอร์ดหรือไม่? เจ้าตัวยังเปิดดูยอดและประวัติของตัวเองได้',
    leavePrompt: 'ออกจากบอร์ดหรือไม่? คุณจะเปิดดูประวัติที่เกี่ยวกับตัวเองได้',
    leave: 'ออกจากบอร์ด', manage: 'จัดการบอร์ด', transfer: 'ส่งต่อเจ้าของ', recipient: 'สมาชิกที่จะรับช่วง',
    transferPending: 'ส่งคำขอโอนแล้ว รอผู้รับกดรับ', takeOver: 'รับสิทธิ์เจ้าของบอร์ด', help: 'ขอให้ Admin ช่วยส่งต่อ',
    helpReason: 'ทำไมจึงติดต่อเจ้าของบอร์ดไม่ได้', submitHelp: 'ส่งคำขอ', helpPending: 'ส่งคำขอให้ Admin ตรวจแล้ว',
    pin: 'เพิ่มตัวละครของฉันในบอร์ด', activity: 'ประวัติบอร์ด', closure: 'ยอด ณ เวลาปิด',
    relatedAmount: 'ส่วนของฉัน', paidAmount: 'ฉันจ่าย', outstanding: 'ยอดค้าง', repayments: 'รายการคืนเงิน',
    edit: 'แก้รายการ', cancel: 'ยกเลิก', saveEdit: 'บันทึกการแก้', reviewTitle: 'ตรวจยอดก่อนบันทึก',
    owe: 'ต้องคืน', receive: 'รอรับ', confirm: 'ยืนยัน', repayAmount: 'ยอดที่คืนจริง', record: 'บันทึกเงินคืน',
    confirmRepayment: 'ยืนยันเงินคืน', editRepayment: 'แก้ยอดคืนเงิน', correction: 'รอยืนยันยอดที่แก้',
    awaiting: 'รอยืนยันเงินคืน', successful: 'บันทึกแล้ว', personLeft: 'ออกจากบอร์ดแล้ว',
    wrongBoard: 'เปิดบอร์ดนี้ไม่ได้', back: 'กลับหน้า Party Ledger', noBalances: 'ยอดค้างเป็นศูนย์'
  },
  en: {
    open: 'Open for expenses', ended: 'Trip ended · Repayments due', settled: 'Settled', 'hard-closed': 'Board closed',
    owner: 'Board owner', refresh: 'Refresh board', request: 'Request to join', requested: 'Waiting for owner approval',
    signIn: 'Sign in to open this board', signinButton: 'Sign in', personal: 'My history', readOnly: 'Read only',
    emptyHistory: 'There are no entries involving you', approve: 'Approve', decline: 'Decline', requests: 'Join requests',
    end: 'End trip', hard: 'Close board now', reopen: 'Reopen board', resume: 'Resume tracking', paused: 'Reminders paused',
    closePrompt: 'Close this board and pause repayment reminders? Outstanding balances will be kept in the history.',
    endPrompt: 'End the trip and stop new expenses? The parties can still record repayments they make.',
    removeMemberPrompt: 'Remove this member? They can still view their personal balances and history.',
    leavePrompt: 'Leave this board? You can still view your personal history.',
    leave: 'Leave board', manage: 'Manage board', transfer: 'Transfer ownership', recipient: 'Member taking over',
    transferPending: 'Transfer offered. Waiting for the recipient.', takeOver: 'Accept board ownership', help: 'Ask Admin for help transferring',
    helpReason: 'Why the board owner cannot be reached', submitHelp: 'Send request', helpPending: 'Admin help requested',
    pin: 'Add my character to this board', activity: 'Board history', closure: 'Balances at closure',
    relatedAmount: 'My share', paidAmount: 'I paid', outstanding: 'Outstanding', repayments: 'Repayment history',
    edit: 'Edit expense', cancel: 'Cancel', saveEdit: 'Save changes', reviewTitle: 'Review balances before saving',
    owe: 'Owes', receive: 'To receive', confirm: 'Confirm', repayAmount: 'Actual repayment', record: 'Record repayment',
    confirmRepayment: 'Confirm repayment', editRepayment: 'Correct repayment', correction: 'Correction awaiting confirmation',
    awaiting: 'Repayment awaiting confirmation', successful: 'Saved', personLeft: 'Former member',
    wrongBoard: 'This board is unavailable', back: 'Back to Party Ledger', noBalances: 'No outstanding balances'
  }
};

function ledgerText(key) { return ledgerCopy[LANG === 'en' ? 'en' : 'th'][key] || key; }
function ledgerCanView() { return TEST_MODE || ['owner', 'member'].includes(ledgerView?.role); }
function ledgerCanEdit() { return TEST_MODE || ledgerCanView() && ledgerView.status === 'open'; }
function ledgerCanRepay() { return TEST_MODE || ledgerCanView() && ['open', 'ended'].includes(ledgerView.status); }
function ledgerActiveParticipants() {
  return TEST_MODE ? S.participants : S.participants.filter(name => !ledgerView.roster.some(row => row.name === name && row.leftAt));
}
function ledgerCall(action, data = {}, boardId = tripId) {
  return window.PointyFirebase.partyLedger(action, { boardId, ...data });
}

function ledgerMessage(code) {
  const copy = {
    'auth-required': ['กรุณาเข้าสู่ระบบก่อน', 'Sign in first.'],
    'character-required': ['สร้างตัวละครในบัญชีก่อนทำรายการ', 'Create your character before continuing.'],
    'board-closed': ['ให้เจ้าของเปิดบอร์ดเดิมก่อนแก้รายการ', 'Ask the owner to reopen the board before editing.'],
    'member-has-balance': ['เคลียร์ยอดที่เกี่ยวกับคุณและรายการรอยืนยันก่อนออก', 'Clear your balances and pending repayments before leaving.'],
    'expense-payer-only': ['สมาชิกแก้ได้เฉพาะรายการที่ตัวเองจ่าย', 'Members can only change expenses they paid.'],
    'expense-outside-membership': ['วันที่ต้องอยู่ในช่วงที่คนที่ออกแล้วยังเป็นสมาชิก', 'Use a date when the former member was still in the party.'],
    'confirmation-party-only': ['ให้คู่คืนเงินที่มีสิทธิ์กดยืนยัน', 'An eligible participant must confirm this repayment.'],
    'stale-board': ['บอร์ดเปลี่ยนแล้ว โหลดข้อมูลล่าสุดและลองอีกครั้ง', 'The board changed. Refresh and try again.'],
    'pending-repayment': ['คู่นี้มีรายการรอยืนยันอยู่', 'There is already a pending repayment for this pair.'],
    'repayment-amount-changed': ['ตรวจยอดค้างล่าสุดก่อนบันทึกเงินคืน', 'Review the latest outstanding balance before recording this payment.'],
    'board-unavailable': ['เปิดบอร์ดนี้ไม่ได้', 'This board is unavailable.']
  };
  const generic = ['ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง', 'Could not complete this action. Try again.'];
  return (copy[code] || generic)[LANG === 'en' ? 1 : 0];
}

function ledgerDate(ms) {
  return Number(ms) > 0 ? new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'th-TH', {
    dateStyle: 'medium', timeStyle: 'short'
  }).format(new Date(ms)) : '';
}

function ledgerButton(action, title, attrs = '') {
  return `<button type="button" class="btn-ghost xs" data-ledger-command="${action}" ${attrs}>${h(title)}</button>`;
}

function ledgerBalanceRows(rows) {
  if (!rows?.length) return `<p>${ledgerText('noBalances')}</p>`;
  return rows.map(row => `<div class="ledger-row"><span>${h(row.from)} → ${h(row.to)}</span><strong>${money2(row.amount)}</strong></div>`).join('');
}

function ledgerPersonal(view) {
  return `<h2>${ledgerText('personal')}</h2><p>${ledgerText('readOnly')}</p>${view.personal?.length ? view.personal.map(group => `<div class="ledger-history-group">
    <h3>${h(group.title)}</h3>
    ${group.expenses.map(e => `<div class="ledger-row"><span>${h(e.desc)}${e.date ? ` · ${h(e.date)}` : ''}</span>
      <span>${ledgerText('relatedAmount')} ${money2(e.share)}${e.paid ? ` · ${ledgerText('paidAmount')} ${money2(e.paid)}` : ''}</span></div>`).join('')}
    ${group.repayments.length ? `<h4>${ledgerText('repayments')}</h4>${group.repayments.map(r => `<div class="ledger-row">
      <span>${h(r.from)} → ${h(r.to)} <small>${h([r.confirmedBy, ledgerDate(r.confirmedAt || r.at)].filter(Boolean).join(' · '))}</small></span><strong>${money2(r.amount)}</strong></div>`).join('')}` : ''}
    <h4>${ledgerText('outstanding')}</h4>${ledgerBalanceRows(group.balances)}
  </div>`).join('') : `<p>${ledgerText('emptyHistory')}</p>`}`;
}

function ledgerActivity(view, expanded) {
  const names = LANG === 'en' ? {
    'expense-added': 'Expense added', 'expense-edited': 'Expense edited', 'expense-removed': 'Expense removed',
    'repayment-confirmed': 'Repayment confirmed', 'repayment-corrected': 'Repayment corrected',
    'transfer-accepted': 'Ownership transferred', 'hard-close': 'Board closed', end: 'Trip ended', reopen: 'Board reopened'
  } : {
    'expense-added': 'เพิ่มค่าใช้จ่าย', 'expense-edited': 'แก้ค่าใช้จ่าย', 'expense-removed': 'ลบค่าใช้จ่าย',
    'repayment-confirmed': 'ยืนยันเงินคืน', 'repayment-corrected': 'แก้ยอดคืนเงิน',
    'transfer-accepted': 'โอนเจ้าของบอร์ด', 'hard-close': 'ปิดบอร์ดเลย', end: 'จบทริป', reopen: 'เปิดบอร์ดกลับ'
  };
  const rows = (view.history || []).filter(row => Object.hasOwn(names, row.kind));
  if (!rows.length && !view.closure) return '';
  const value = val => typeof val === 'number' ? String(val) : typeof val === 'string' ? val : JSON.stringify(val ?? '—');
  return `<details class="ledger-details" data-ledger-panel="history" ${expanded ? 'open' : ''}><summary>${ledgerText('activity')}</summary>
    ${rows.map(row => {
      const before = row.before || {}, after = row.after || {};
      const keys = row.kind === 'expense-edited' ? Object.keys({ ...before, ...after }).filter(k => JSON.stringify(before[k]) !== JSON.stringify(after[k])) : [];
      const amount = typeof after.amount === 'number' ? (typeof before.amount === 'number' ? `${money2(before.amount)} → ${money2(after.amount)}` : money2(after.amount)) : '';
      const who = row.madeBy && row.madeBy.uid !== row.actor?.uid ? `${row.madeBy.name} · ${row.actor?.name || ''}` : row.actor?.name || '';
      return `<div class="ledger-history-group">
        <div class="ledger-row"><strong>${h(names[row.kind])}${after.desc ? ` · ${h(after.desc)}` : ''}</strong><small>${h(who)} · ${h(ledgerDate(row.at))}</small></div>
        ${amount ? `<p>${h(amount)}</p>` : ''}
        ${keys.filter(k => k !== 'amount').map(k => `<div class="ledger-row"><span>${h(k)}</span><span>${h(value(before[k]))} → ${h(value(after[k]))}</span></div>`).join('')}
        ${row.closure ? `<p>${ledgerText('closure')}</p>${ledgerBalanceRows(row.closure.balances)}` : ''}
      </div>`;
    }).join('')}
  </details>`;
}

function renderLedgerAccess() {
  const node = document.getElementById('ledger-access');
  const manageOpen = node.querySelector('#board-management')?.hidden === false;
  const settingsWasFocused = node.querySelector('.board-status-settings:focus') !== null;
  if (TEST_MODE) {
    node.hidden = false;
    node.innerHTML = `${boardStatusStrip('open', true, manageOpen)}
      <div class="board-management" id="board-management" ${manageOpen ? '' : 'hidden'}>${boardManageShortcuts()}</div>`;
    if (settingsWasFocused) node.querySelector('.board-status-settings')?.focus({ preventScroll: true });
    return;
  }
  const boardPage = node.closest('main');
  const restricted = !ledgerCanView();
  const view = ledgerView || { role: 'signin' };
  const expanded = new Set(Array.from(node.querySelectorAll('[data-ledger-panel][open]'), el => el.dataset.ledgerPanel));
  boardPage.classList.toggle('ledger-restricted', restricted);
  boardPage.classList.toggle('ledger-expenses-closed', !ledgerCanEdit());
  boardPage.classList.toggle('ledger-member', view.role === 'member');
  document.querySelector('.settings-fab')?.classList.toggle('hidden', restricted);
  node.hidden = false;
  if (restricted) {
    document.getElementById('app-overlays').replaceChildren();
    ['party-grid', 'entry-body', 'quest-log', 'settle-body', 'board-metadata', 'board-settle-preview', 'board-log-preview']
      .forEach(key => document.getElementById(key)?.replaceChildren());
    document.getElementById('party-total').textContent = '—';
    document.getElementById('trip-name-display').textContent = '';
    document.getElementById('trip-name-input').value = '';
    document.title = view.title ? `${view.title} — Party Ledger` : 'Party Ledger';
    const signedOut = view.role === 'signin', unavailable = view.role === 'error';
    const heading = signedOut ? ledgerText('signIn') : unavailable ? ledgerText('wrongBoard') : view.title;
    node.innerHTML = `<h1>${h(heading)}</h1>
      ${view.owner ? `<p>${ledgerText('owner')} · ${h(view.owner)}</p>` : ''}
      ${view.role === 'former' ? ledgerPersonal(view) : ''}
      <div class="ledger-actions">
        ${signedOut ? ledgerButton('signin', ledgerText('signinButton')) : ''}
        ${view.requestStatus === 'pending' ? `<span role="status">${ledgerText('requested')}</span>` :
          view.canRequest ? ledgerButton('request-join', ledgerText('request')) : ''}
        ${ledgerButton('refresh', ledgerText('refresh'))}
        <a class="btn-ghost xs" href="/trip/">${ledgerText('back')}</a>
      </div>`;
    return;
  }
  const owner = view.role === 'owner';
  document.getElementById('trip-name-display').disabled = !owner || view.status !== 'open';
  const actions = owner ? [
    ...(view.status === 'open' ? [['end', 'end']] : [['reopen', 'reopen']]),
    ...(view.status !== 'hard-closed' ? [['hard-close', 'hard']] : []),
    ...(!view.tracking && view.status !== 'hard-closed' ? [['resume-tracking', 'resume']] : [])
  ] : [];
  const members = view.roster.filter(m => !m.leftAt && m.name && m.name !== view.person);
  const requests = view.requests?.length ? `<section aria-label="${ledgerText('requests')}"><h3>${ledgerText('requests')}</h3>
    ${view.requests.map(row => `<div class="ledger-row">
      <span>${h(row.name)} · ${h(row.characterId)}</span><div class="ledger-actions">
      ${ledgerButton('decide-join', ledgerText('approve'), `data-target="${h(row.uid)}" data-accept="true"`)}
      ${ledgerButton('decide-join', ledgerText('decline'), `data-target="${h(row.uid)}"`)}</div></div>`).join('')}</section>` : '';
  node.innerHTML = `${boardStatusStrip(view.status, view.tracking, manageOpen)}
    ${view.transfer && !owner ? ledgerButton('accept-transfer', ledgerText('takeOver'), `data-transfer="${h(view.transfer.id)}"`) : ''}
    ${requests}
    <div class="ledger-details board-management" id="board-management" ${manageOpen ? '' : 'hidden'}>
      <div class="ledger-actions">
        ${actions.map(([action, key]) => ledgerButton(action, ledgerText(key))).join('')}
        ${owner && !view.person && view.status === 'open' ? ledgerButton('pin-character', ledgerText('pin')) : ''}
        ${!owner ? ledgerButton('leave', ledgerText('leave')) : ''}
      </div>
      ${view.transfer && owner ? `<p role="status">${ledgerText('transferPending')}</p>` : ''}
      ${owner && members.length ? `<form class="ledger-form" data-ledger-form="offer-transfer">
        <label>${ledgerText('recipient')} <select class="field-input" name="target">${members.map(m => `<option value="${h(m.uid)}">${h(m.name)}</option>`).join('')}</select></label>
        <button type="submit" class="btn-ghost xs">${ledgerText('transfer')}</button></form>` : ''}
      ${!owner && !view.transfer && !view.helpStatus ? `<details class="ledger-details" data-ledger-panel="help" ${expanded.has('help') ? 'open' : ''}><summary>${ledgerText('help')}</summary>
        <form class="ledger-form" data-ledger-form="request-admin-help"><label>${ledgerText('helpReason')}
          <input class="field-input" name="reason" required maxlength="400"></label><button type="submit" class="btn-ghost xs">${ledgerText('submitHelp')}</button></form></details>` : ''}
      ${view.helpStatus === 'pending' ? `<p role="status">${ledgerText('helpPending')}</p>` : ''}
      ${boardManageShortcuts()}
    </div>${ledgerActivity(view, expanded.has('history'))}`;
  if (settingsWasFocused) node.querySelector('.board-status-settings')?.focus({ preventScroll: true });
}

async function ledgerAction(action, data = {}, followUp) {
  if (ledgerBusy || TEST_MODE && action !== 'refresh') return;
  ledgerBusy = true;
  const root = document.getElementById('ledger-access');
  root?.setAttribute('aria-busy', 'true');
  try {
    if (_saveTimer && !(await saveNow())) return;
    await tripWriteQueue;
    if (action === 'refresh') {
      await load();
      renderAll(false);
      return true;
    }
    const result = await ledgerCall(action, data);
    if (followUp) await followUp(result);
    await load();
    renderAll(false);
    window.PointyProfileHub?.refresh?.({ toast: false });
    toast(ledgerText('successful'));
    return result;
  } catch (error) {
    toast(ledgerMessage(error.message));
    return null;
  } finally {
    ledgerBusy = false;
    root?.removeAttribute('aria-busy');
  }
}

function bindLedgerAccess() {
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-ledger-command]');
    if (!button || ledgerBusy) return;
    const action = button.dataset.ledgerCommand;
    if (action === 'refresh') { ledgerAction('refresh'); return; }
    if (TEST_MODE) return;
    if (action === 'signin') { window.PointyProfileHub?.showLogin?.(); return; }
    if (action === 'edit-expense') { editLedgerExpense(button.dataset.id); return; }
    if (action === 'cancel-expense-edit') { ledgerExpenseEdit = null; _resetEntryDraft = true; renderEntry(); return; }
    if (action === 'edit-repayment') { editLedgerRepayment(button.dataset.id); return; }
    const prompt = { 'hard-close': 'closePrompt', end: 'endPrompt', leave: 'leavePrompt' }[action];
    if (prompt && !confirm(ledgerText(prompt))) return;
    const data = {
      target: button.dataset.target, accept: action === 'decide-join' ? button.dataset.accept === 'true' : undefined,
      transferId: button.dataset.transfer, draft: button.dataset.draft
    };
    ledgerAction(action, data);
  });
  document.addEventListener('submit', event => {
    const form = event.target.closest('[data-ledger-form]');
    if (!form || TEST_MODE) return;
    event.preventDefault();
    ledgerAction(form.dataset.ledgerForm, Object.fromEntries(new FormData(form)));
  });
}

function ledgerPairRows(rows, member, incoming) {
  const sum = list => list.reduce((total, row) => total + (row[incoming ? 'to' : 'from'] === member ? Math.round(row.amount * 100) : 0), 0) / 100;
  return `${money2(sum(rows[0]))} → ${money2(sum(rows[1]))}`;
}

function reviewLedgerExpense(before, after) {
  const dialog = document.getElementById('ledger-review');
  const amounts = [PointyLogic.pendingSettlements(S), PointyLogic.pendingSettlements({
    ...S, expenses: S.expenses.map(e => e.id === before.id ? after : e)
  })];
  dialog.innerHTML = `<form method="dialog" class="ledger-review-body">
    <h2 id="ledger-review-title">${ledgerText('reviewTitle')}</h2>
    <p>${h(after.desc)} · ${money2(before.amount)} → ${money2(after.amount)}</p>
    <div class="ledger-review-rows">${S.participants.map(name => `<div class="ledger-history-group">
      <strong>${h(name)}</strong>
      <div class="ledger-row"><span>${ledgerText('owe')}</span><span>${ledgerPairRows(amounts, name, false)}</span></div>
      <div class="ledger-row"><span>${ledgerText('receive')}</span><span>${ledgerPairRows(amounts, name, true)}</span></div>
    </div>`).join('')}</div>
    <div class="ledger-actions"><button class="btn-ghost" value="cancel" autofocus>${ledgerText('cancel')}</button>
    <button class="btn-primary" value="confirm">${ledgerText('confirm')}</button></div></form>`;
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true }));
}

function editLedgerExpense(id) {
  const expense = S.expenses.find(item => String(item.id) === id);
  if (!ledgerCanEdit() || !expense) return;
  ledgerExpenseEdit = expense;
  S.settings.entry = 'form';
  _resetEntryDraft = true;
  renderEntry();
  document.getElementById('exp-desc').value = expense.desc;
  document.getElementById('exp-amount').value = fmtInput(expense.amount);
  document.getElementById('exp-date').value = expense.date?.length === 10 ? expense.date + 'T12:00' : expense.date || '';
  document.getElementById('exp-icon-value').value = expense.icon;
  document.getElementById('exp-payer').value = expense.paidBy;
  document.querySelectorAll('.share-cb').forEach(box => { box.checked = expense.sharedBy.includes(box.value); });
  _splitMode = expense.split?.mode || 'equal';
  _payerMode = expense.payers ? 'multi' : 'one';
  _payerAmounts = { ...expense.payers };
  _splitWeights = { ...expense.split?.weights };
  _lootItems = (expense.split?.items || []).map(item => ({ ...item, id: makeId() }));
  _receiptData = expense.receipt || null;
  renderEntry();
  document.getElementById('exp-desc')?.focus();
}

function ledgerCanMakeRepayment(from, to) {
  return ledgerCanRepay() && (TEST_MODE || hasCreatorAdmin() || [from, to].includes(ledgerView.person));
}

function ledgerRepaymentSubmit(action, payload) {
  return ledgerAction(action, { ...payload, id: crypto.randomUUID() }, async result => {
    const draft = result.view?.pending?.find(x => x.id === result.draftId);
    if (draft?.canConfirm) await ledgerCall('repayment-confirm', { draft: draft.id });
  });
}

function ledgerPendingRepayments() {
  if (!ledgerCanView() || TEST_MODE || !ledgerView.pending?.length) return '';
  return `<div class="ledger-history-group">${ledgerView.pending.map(draft => {
    const title = draft.original ? ledgerText('correction') : ledgerText('awaiting');
    const amount = draft.original ? `${money2(draft.before)} → ${money2(draft.amount)}` : money2(draft.amount);
    return `<div class="ledger-row"><div><strong>${h(title)}</strong><br>
      <span>${h(draft.from)} → ${h(draft.to)} · ${amount}</span></div>
      <div class="ledger-actions">
        ${draft.canConfirm && ledgerCanRepay() && (!draft.original || ledgerCanEdit())
          ? ledgerButton('repayment-confirm', ledgerText('confirmRepayment'), `data-draft="${h(draft.id)}"`) : ''}
        ${draft.canCancel && ledgerCanRepay() ? ledgerButton('repayment-cancel', ledgerText('cancel'), `data-draft="${h(draft.id)}"`) : ''}
      </div></div>`;
  }).join('')}</div>`;
}

async function editLedgerRepayment(id) {
  const record = S.settlementRecords.find(item => String(item.id) === id && item.kind === 'repayment');
  if (!ledgerCanEdit() || !record || !ledgerCanMakeRepayment(record.from, record.to)) return;
  const dialog = document.getElementById('ledger-review');
  dialog.innerHTML = `<form method="dialog" class="ledger-review-body">
    <h2 id="ledger-review-title">${ledgerText('editRepayment')}</h2>
    <p>${h(record.from)} → ${h(record.to)}</p>
    <label class="ledger-repay-field">${ledgerText('repayAmount')} <input class="field-input" type="number" inputmode="decimal"
      id="ledger-repayment-correction" value="${h(record.amount)}" required min="0.01" step="0.01" autofocus></label>
    <div class="ledger-actions"><button class="btn-ghost" value="cancel" formnovalidate>${ledgerText('cancel')}</button>
      <button class="btn-primary" value="confirm">${ledgerText('saveEdit')}</button></div></form>`;
  dialog.returnValue = '';
  dialog.showModal();
  dialog.addEventListener('close', () => {
    const amount = Number(document.getElementById('ledger-repayment-correction').value);
    if (dialog.returnValue === 'confirm' && amount !== record.amount) {
      ledgerRepaymentSubmit('repayment-edit', { original: id, amount });
    }
  }, { once: true });
}
