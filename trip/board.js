/* Presentation and local controls for the live Party Ledger board. No data store. */
const boardStackedLayout = matchMedia('(max-width:1000px)');
const boardCompactEntry = matchMedia('(max-width:767px)');
function placeBoardPanels() {
  const columns = document.querySelector('.board-columns');
  const left = document.querySelector('.board-left');
  const right = document.querySelector('.board-right');
  const log = document.getElementById('board-log-panel');
  const settle = document.getElementById('settle-panel');
  if (!columns || !left || !right || !log || !settle) return;
  const focused = document.activeElement;
  const firstBoard = columns.closest('.board-page').hasAttribute('data-board-onboarding');
  if (firstBoard && !boardStackedLayout.matches) {
    if (log.parentElement !== columns || log.nextElementSibling !== settle || settle.parentElement !== columns) {
      columns.append(log, settle);
    }
  } else {
    if (settle.parentElement !== right) right.append(settle);
    const target = boardStackedLayout.matches ? columns : left;
    if (log.parentElement !== target) target.append(log);
  }
  if (document.activeElement !== focused && (log.contains(focused) || settle.contains(focused))) {
    focused.focus({ preventScroll: true });
  }
}
placeBoardPanels();
boardStackedLayout.addEventListener('change', placeBoardPanels);

function boardText(key) {
  const labels = {
    share: ['แชร์บอร์ด', 'Share board'], settings: ['ตั้งค่า', 'Settings'], history: ['กระดานเควส', 'Quest board'],
    trip: ['บอร์ดทริป', 'Trip board'], tagline: ['เที่ยว กิน ใช้ชีวิตด้วยกัน แบ่งค่าใช้จ่ายให้ลงตัว', 'Shared adventures. Clear expenses. Better memories.'],
    total: ['ยอดรวมบอร์ด', 'Board total'], members: ['สมาชิกปาร์ตี้', 'Party members'],
    log: ['รายการค่าใช้จ่ายล่าสุด', 'Recent expenses'], settlement: ['สรุปการคืนเงิน', 'Settlement'],
    add: ['บันทึกค่าใช้จ่ายใหม่', 'Add expense'], search: ['ค้นหารายการ…', 'Search expenses…'], all: ['ผู้จ่ายทั้งหมด', 'All payers'],
    removeMember: ['นำสมาชิกออก', 'Remove member'], date: ['วันที่', 'Date'], description: ['ชื่อรายการ', 'Expense'],
    amount: ['จำนวนเงิน (฿)', 'Amount (฿)'], payer: ['ผู้จ่าย', 'Paid by'], sharers: ['ผู้ร่วมแชร์', 'Shared with'], method: ['วิธีแบ่ง', 'Split'],
    actions: ['จัดการ', 'Actions'], save: ['บันทึกรายการ', 'Save expense'], reset: ['ล้างข้อมูล', 'Reset form'], quick: ['เพิ่มด่วน', 'Quick add'],
    receipt: ['แนบไฟล์สลิป (ถ้ามี)', 'Attach a receipt (optional)'], imageHelp: ['ไฟล์ภาพขนาดไม่เกิน 10 MB', 'Image files up to 10 MB'],
    noMatches: ['ไม่พบรายการที่ตรงกัน', 'No matching expenses'], repay: ['บันทึกการคืนเงิน', 'Record repayment'],
    created: ['สร้างเมื่อ', 'Created'], remove: ['ลบรายการ', 'Delete expense'], clearFilter: ['ล้างตัวกรอง', 'Clear filters'],
    firstExpense: ['บันทึกค่าใช้จ่ายแรก', 'Log your first expense'], invite: ['เชิญสมาชิกเข้าร่วม', 'Invite party members'],
    inviteShort: ['เชิญสมาชิก', 'Invite members'], addMember: ['เพิ่มสมาชิก', 'Add members'],
    welcome: ['ยังไม่มีรายการค่าใช้จ่าย', 'No expenses yet'],
    welcomeTablet: ['เริ่มบันทึกค่าใช้จ่ายกันเลย!', 'Start logging expenses'],
    welcomeCopy: ['บันทึกค่าใช้จ่ายครั้งแรกของทริป แล้วแบ่งยอดให้สมาชิกในปาร์ตี้', 'Log the first expense for this trip and split it with your party.'],
    inviteTitle: ['เพิ่มสมาชิกปาร์ตี้เลย!', 'Build your party'],
    inviteCopy: ['เชิญเพื่อนเข้าร่วม เพื่อเริ่มบันทึกและแบ่งค่าใช้จ่ายของทริปนี้', 'Invite friends to join and start sharing the costs of this trip.'],
    unposted: ['ยังไม่มีการลงบัญชี', 'Nothing recorded yet'],
    startHint: ['เริ่มบันทึกรายการแรกเลย!', 'Start by logging your first expense.'],
    logHint: ['เพิ่มรายการแรกเพื่อเริ่มติดตามค่าใช้จ่าย', 'Add the first entry to start tracking expenses.'],
    quickForm: ['ฟอร์มด่วน', 'Quick form'], fullForm: ['ฟอร์มเต็ม', 'Full form'],
    showForm: ['เปิดฟอร์มบันทึกค่าใช้จ่าย', 'Expand expense form'], hideForm: ['ย่อฟอร์มบันทึกค่าใช้จ่าย', 'Collapse expense form'],
    guide: ['วิธีใช้งาน', 'How to use'], closeGuide: ['ปิดคู่มือ', 'Close guide'],
    owner: ['เจ้าของ', 'Owner'], memberDetails: ['ยอดและสถานะของสมาชิก', 'Member balance and status'],
    openBoardHelp: ['จัดการบอร์ดและสมาชิกเพื่อเริ่มบันทึกค่าใช้จ่ายด้วยกัน', 'Manage your board and party to start sharing expenses.'],
    boardSettings: ['ตั้งค่าบอร์ด', 'Board settings'], self: ['ตัวคุณ', 'You'],
  };
  return labels[key]?.[LANG === 'en' ? 1 : 0] || key;
}
function boardIcon(name) {
  const paths = {
    write: '<path d="M12 4H4v16h16v-8M8 16l1-5L19 1l4 4L13 15Zm8-12 4 4M8 16l5-1"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    share: '<circle cx="18" cy="4" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="20" r="3"/><path d="m9 10 6-4M9 14l6 4"/>',
    receipt: '<path d="M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8M8 16h8M8 19h5"/>',
    flag: '<path d="M4 22V3m0 2c5-4 9 4 16 0v11c-7 4-11-4-16 0" fill="#edb647" stroke="#774d20"/>',
    refresh: '<path d="M20 9a8 8 0 1 0 1 7M20 3v6h-6"/>',
  };
  return paths[name] ? `<svg class="cq-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>` : window.CoinQuestIcons(name);
}
function boardCanInvite() {
  return ledgerCanEdit() && (TEST_MODE || hasCreatorAdmin());
}
function boardCanAddExpense() {
  return ledgerCanEdit() && (TEST_MODE || ledgerView?.person || hasCreatorAdmin()) && S.participants.length > 0;
}
function boardShortcut(label, icon, attributes, className = '') {
  return `<button type="button" class="btn-ghost board-tool ${className}" ${attributes}>${boardIcon(icon)}<span>${h(boardText(label))}</span></button>`;
}
function boardStatusStrip(status, tracking, expanded) {
  return `<div class="board-status-strip">
    <button type="button" class="board-status-control" data-board-manage aria-controls="board-management" aria-expanded="${expanded}" aria-label="${h(ledgerText(status) + ' · ' + ledgerText('manage'))}">
      <span class="board-status-icon">${boardIcon('flag')}</span><span class="board-status-copy"><strong>${h(ledgerText(status))}</strong>
      <span class="board-status-hint">${boardIcon('chevron')}${h(tracking ? ledgerText('manage') : ledgerText('paused'))}</span>
      ${status === 'open' && tracking ? `<span class="board-status-note">${h(boardText('openBoardHelp'))}</span>` : ''}</span>
    </button>
    <div class="board-status-tools">
      ${boardCanInvite() ? boardShortcut('inviteShort','split','data-board-invite','board-status-invite') : ''}
      ${boardShortcut('boardSettings','settings','data-action="settings"','board-status-settings')}
      ${boardShortcut('guide','book','data-board-guide')}
      <button class="btn-ghost board-tool board-refresh" type="button" data-ledger-command="refresh">${boardIcon('refresh')}<span>${h(ledgerText('refresh'))}</span></button>
    </div>
  </div>`;
}
function boardManageShortcuts() {
  return `<div class="ledger-actions board-manage-shortcuts">
    ${boardShortcut('history','scroll','data-action="quest-board"')}
    ${ledgerButton('refresh',ledgerText('refresh'))}
    ${boardShortcut('guide','book','data-board-guide')}
  </div>`;
}
function renderBoardFirstExpense() {
  if (S.expenses.length || !boardCanAddExpense()) return '';
  const mobileInvite = S.participants.length === 1 && boardCanInvite();
  return `<section class="board-intro${mobileInvite ? ' board-intro-invite' : ''}" aria-labelledby="board-intro-title">
    <img class="board-intro-art" src="/assets/board-reference/first-expense-map.webp" width="1000" height="467" alt="">
    <div class="board-intro-copy">
      <h3 id="board-intro-title">
        <span class="board-intro-expense-copy board-intro-desktop">${h(boardText('welcome'))}</span>
        <span class="board-intro-expense-copy board-intro-tablet">${h(boardText('welcomeTablet'))}</span>
        ${mobileInvite ? `<span class="board-intro-invite-copy">${h(boardText('inviteTitle'))}</span>` : ''}
      </h3>
      <p><span class="board-intro-expense-copy">${h(boardText('welcomeCopy'))}</span>${mobileInvite ? `<span class="board-intro-invite-copy">${h(boardText('inviteCopy'))}</span>` : ''}</p>
      <div class="board-intro-actions">
        <button type="button" class="btn-primary board-first-expense" data-board-first-add>${boardIcon('plus')}<span>${h(boardText('firstExpense'))}</span></button>
        ${boardCanInvite() ? `<button type="button" class="btn-ghost board-first-invite" data-board-invite>
          <span class="board-intro-expense-copy">${boardIcon('split')}${h(boardText('invite'))}</span>
          ${mobileInvite ? `<span class="board-intro-invite-copy">${boardIcon('plus')}${h(boardText('addMember'))}</span>` : ''}</button>` : ''}
      </div>
    </div>
  </section>`;
}
function boardEmptyExpenses(kind) {
  const ornament = boardIcon('sparkles');
  const hint = boardCanAddExpense() ? ' — ' + h(boardText('startHint')) : '';
  const detail = kind === 'log' ? `<div class="board-empty-ledger">
    <img src="/assets/board-reference/empty-expense-scroll.webp" width="460" height="202" alt="">
    <strong>${h(boardText('welcome'))}</strong>
    ${boardCanAddExpense() ? `<p>${h(boardText('logHint'))}</p>` : ''}
  </div>` : '';
  return `<div class="board-empty-state ${kind}">${detail}<div class="board-empty-note">${ornament}<span>${h(boardText('unposted'))}${hint}</span></div></div>`;
}
function setBoardEntryExpanded(open) {
  const section = document.getElementById('entry-section');
  section.toggleAttribute('data-board-entry-expanded', open);
  const button = section.querySelector('[data-board-entry-toggle]');
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', boardText(open ? 'hideForm' : 'showForm'));
}
function openBoardGuide() {
  const dialog = document.getElementById('board-guide');
  const steps = [
    ['split', 'inviteShort', 'inviteCopy'],
    ['write', 'firstExpense', 'welcomeCopy'],
    ['compare', 'settlement', null],
  ];
  const last = LANG === 'en' ? 'Check the board total, recent expenses and outstanding repayments.' : 'เช็กยอดรวม รายการล่าสุด และยอดคืนเงินที่ยังค้าง';
  dialog.innerHTML = `<form method="dialog">
    <div class="board-guide-head"><h2 id="board-guide-title">${h(boardText('guide'))}</h2>
      <button class="btn-ghost" type="submit" autofocus aria-label="${h(boardText('closeGuide'))}">${boardIcon('close')}</button></div>
    <ol>${steps.map(([icon,title,copy])=>`<li>${boardIcon(icon)}<div><strong>${h(boardText(title))}</strong><p>${h(copy ? boardText(copy) : last)}</p></div></li>`).join('')}</ol>
  </form>`;
  dialog.showModal();
}
function refreshBoardPresentation() {
  const root = document.querySelector('.board-page');
  if (!root) return;
  root.querySelectorAll('[data-board-label]').forEach(el => { el.textContent = boardText(el.dataset.boardLabel); });
  root.querySelectorAll('[data-board-icon]').forEach(el => { el.innerHTML = boardIcon(el.dataset.boardIcon); });
  root.querySelectorAll('[data-board-placeholder]').forEach(el => { el.placeholder = boardText(el.dataset.boardPlaceholder); });
  root.querySelectorAll('[data-board-name]').forEach(el => { el.textContent = S.tripName || t('title_split'); });
  root.toggleAttribute('data-board-onboarding', !S.expenses.length && S.participants.length === 1 && boardCanAddExpense());
  placeBoardPanels();
  setBoardEntryExpanded(document.getElementById('entry-section').hasAttribute('data-board-entry-expanded'));
  const guestCount = S.participants.filter(name => S.guestHeroes?.[name]).length;
  const members = S.participants.length - guestCount;
  const memberUnit = LANG === 'en' ? (members === 1 ? 'member' : 'members') : 'คน';
  const guestUnit = LANG === 'en' && guestCount > 1 ? 'Guests' : 'Guest';
  const created = Number(S.admin?.createdAt);
  document.getElementById('board-metadata').innerHTML = `<span>${boardIcon('scroll')} #${h(tripId)}</span>${created > 0 ? `<span>${boardIcon('compass')} <span class="board-meta-prefix">${boardText('created')}</span>${new Date(created).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'th-TH')}</span>` : ''}<span>${boardIcon('split')} ${members} ${memberUnit}${guestCount ? ` + ${guestCount} ${guestUnit}` : ''}</span>`;
  const filter = document.getElementById('board-log-filter');
  const selected = filter.value;
  filter.innerHTML = `<option value="">${boardText('all')}</option>${S.participants.map(name => `<option value="${h(name)}">${h(name)}</option>`).join('')}`;
  filter.value = S.participants.includes(selected) ? selected : '';
  document.querySelector('[data-board-entry-link]').href = TEST_MODE ? '/trip/?test=1' : '/trip/';
  for (const [selector, name] of [['#share-btn', 'share'], ['.board-banner-actions [data-action="settings"]', 'settings'], ['.board-banner-actions [data-action="quest-board"]', 'scroll']]) {
    const el = root.querySelector(selector);
    el.setAttribute('aria-label', boardText(el.dataset.boardLabel));
    el.replaceChildren();
    el.insertAdjacentHTML('afterbegin', boardIcon(name) + `<span>${h(boardText(el.dataset.boardLabel))}</span>`);
  }
  if (!root.dataset.boardReady) {
    root.dataset.boardReady = 'true';
    for (const id of ['board-log-content','board-settle-content']) setBoardDisclosure(id, !S.expenses.length || !matchMedia('(max-width:600px)').matches);
  }
}
function setBoardDisclosure(id, open) {
  document.querySelectorAll(`[data-board-collapse="${id}"]`).forEach(button => { button.setAttribute('aria-expanded', String(open)); button.setAttribute('aria-controls', id); });
  document.getElementById(id).hidden = !open;
}
function refreshBoardPreviews() {
  const last = S.expenses.at(-1);
  document.getElementById('board-log-preview').innerHTML = last ? `<span>${h(last.desc)}</span><strong>${money2(last.amount)}</strong><span aria-hidden="true">›</span>` : `<span>${h(boardText('welcome'))}</span>`;
  const tx = PointyLogic.pendingSettlements(S)[0];
  document.getElementById('board-settle-preview').innerHTML = tx ? `<span class="board-preview-person">${heroAvatar(tx.from,24)}${h(tx.from)}</span><span>→</span><span class="board-preview-person">${heroAvatar(tx.to,24)}${h(tx.to)}</span><strong>${money2(tx.amount)}</strong><span aria-hidden="true">›</span>` : `<span>${S.expenses.length ? t('settled_msg') : h(boardText('unposted'))}</span>`;
}
document.addEventListener('click', event => {
  if (event.target.closest('[data-board-add], [data-board-first-add]')) {
    if (!boardCanAddExpense()) {
      if (!S.participants.length && boardCanInvite()) openAddHero();
      return;
    }
    setBoardEntryExpanded(true);
    document.getElementById('entry-section').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    document.getElementById('exp-desc')?.focus({ preventScroll: true });
  }
  if (event.target.closest('[data-board-invite]') && boardCanInvite()) {
    if (!_addHeroOpen) openAddHero();
    else document.querySelector('#new-hero-id, #new-hero-name')?.focus();
  }
  if (event.target.closest('[data-board-guide]')) openBoardGuide();
  const management = event.target.closest('[data-board-manage]');
  if (management) {
    const panel = document.getElementById('board-management');
    panel.hidden = !panel.hidden;
    management.setAttribute('aria-expanded', String(!panel.hidden));
  }
  const entryToggle = event.target.closest('[data-board-entry-toggle]');
  if (entryToggle) setBoardEntryExpanded(entryToggle.getAttribute('aria-expanded') !== 'true');
  const memberDetails = event.target.closest('[data-board-member-details]');
  if (memberDetails) memberDetails.setAttribute('aria-expanded', String(memberDetails.getAttribute('aria-expanded') !== 'true'));
  if (event.target.closest('[data-settle-view]')) setBoardDisclosure('board-settle-content', true);
  const disclosure = event.target.closest('[data-board-collapse]');
  if (disclosure) {
    const open = disclosure.getAttribute('aria-expanded') !== 'true';
    setBoardDisclosure(disclosure.dataset.boardCollapse, open);
  }
  if (event.target.closest('[data-board-clear-filter]')) {
    document.getElementById('board-log-search').value = '';
    document.getElementById('board-log-filter').value = '';
    renderLog(computeParty());
  }
});
document.addEventListener('focusin', event => {
  if (boardCompactEntry.matches && event.target.matches('#exp-desc, #exp-amount') &&
      event.target.closest('.board-page[data-board-onboarding]')) setBoardEntryExpanded(true);
});
document.addEventListener('input', event => { if (event.target.id === 'board-log-search') renderLog(computeParty()); });
document.addEventListener('change', event => { if (event.target.id === 'board-log-filter') renderLog(computeParty()); });
