const TR_KEY = 'pointy_treasury_v1';
const TREASURY_TEST_MODE = new URLSearchParams(location.search).get('test') === '1';
const THEME_KEY = 'pointy_theme';
const UI_KEY = 'coin_quest_ui_v1';

const TR_STR = {
  th: {
    trNav: 'คลังหลวง',
    trTitle: 'คลังหลวง',
    trSub: 'วางแผนงบประมาณ ติดตามรายจ่าย และดูแลเงินคงเหลือในแต่ละเดือน',
    trIncome: 'รายรับ',
    trSpent: 'ใช้ไป',
    trRemaining: 'คงเหลือ',
    trDaysLeft: 'เหลือ',
    trDays: 'วัน',
    trVault: 'คลังทอง',
    trVaultSafe: 'คลังมั่นคง',
    trVaultLow: 'ทองร่อยหรอ',
    trVaultBreached: 'คลังถูกปล้น!',
    trWards: 'ด่านป้องกัน',
    trBudget: 'งบ',
    trOver: 'เกินงบ',
    trLeft: 'เหลือ',
    trMonster: 'สัตว์ร้าย',
    trAddExpense: 'บันทึกรายจ่าย',
    trAmount: 'จำนวนเงิน',
    trCategory: 'หมวด',
    trNote: 'รายละเอียด',
    trNotePh: 'เช่น ข้าวมันไก่',
    trLogExpense: 'ลงบันทึก',
    trLogged: 'บันทึกแล้ว!',
    trBills: 'บิลรายเดือน',
    trBillsSub: 'ติดตามรายการและวันครบกำหนดชำระในแต่ละเดือน',
    trAddBill: 'เพิ่มบิล',
    trBillName: 'ชื่อบิล',
    trDueDay: 'ครบกำหนดวันที่',
    trDueSuffix: 'ของเดือน',
    trPayBill: 'บันทึกการชำระ',
    trPaid: 'ชำระแล้ว',
    trDueIn: 'อีก {n} วัน',
    trDueToday: 'ครบกำหนดวันนี้',
    trOverdue: 'เกินกำหนดชำระ',
    trUnpaid: 'ยังไม่ชำระ',
    trForecast: 'พยากรณ์สิ้นเดือน',
    trOnTrack: 'คุมงบได้ดี',
    trOverspend: 'รายจ่ายสูงกว่าแผน',
    trProjected: 'คาดสิ้นเดือน',
    trSurplus: 'เหลือเก็บ',
    trDeficit: 'ขาดดุล',
    trDailyLeft: 'ใช้ได้/วัน',
    trMonthsWon: 'เดือนที่คุมงบ',
    trHistory: 'ย้อนหลัง',
    trThisMonth: 'เดือนนี้',
    trCloseMonth: 'บันทึกสรุปเดือน',
    trCloseConfirm: 'บันทึกสรุปเดือนนี้พร้อมรายละเอียด? รายจ่ายยังแก้ไขได้ และเริ่มรอบใหม่เมื่อถึงเดือนถัดไป',
    trWon: 'คุมงบสำเร็จ!',
    trLost: 'ใช้จ่ายเกินงบ',
    trReset: 'ล้างคลัง',
    trResetConfirm: 'ล้างหมวด บิล และรายจ่ายทั้งหมด เริ่มใหม่?',
    trSetIncome: 'ตั้งรายรับของเดือน',
    trEditCat: 'แก้ไขหมวดหมู่',
    trAddCat: 'เพิ่มหมวด',
    trCatName: 'ชื่อหมวด',
    trNoExpenses: 'ยังไม่มีรายจ่ายในหมวดนี้',
    trNoBills: 'ยังไม่มีบิลรายเดือน',
    trSpentLab: 'ใช้ไป',
    trOf: 'จาก',
    trAllocated: 'จัดงบแล้ว',
    trUnalloc: 'ยังไม่จัดงบ',
    trDelete: 'ลบ',
    trSave: 'บันทึก',
    trCancel: 'ยกเลิก'
  },
  en: {
    trNav: 'Personal Treasury',
    trTitle: 'Personal Treasury',
    trSub: "Defend this month's vault — set a budget and keep the monsters that raid your gold in check",
    trIncome: 'Income',
    trSpent: 'Spent',
    trRemaining: 'Remaining',
    trDaysLeft: 'Left',
    trDays: 'days',
    trVault: 'The Vault',
    trVaultSafe: 'Vault secure',
    trVaultLow: 'Running low',
    trVaultBreached: 'Vault breached!',
    trWards: 'The Wards',
    trBudget: 'Budget',
    trOver: 'over',
    trLeft: 'left',
    trMonster: 'Monster',
    trAddExpense: 'Log an expense',
    trAmount: 'Amount',
    trCategory: 'Category',
    trNote: 'Note',
    trNotePh: 'e.g. Chicken rice',
    trLogExpense: 'Log it',
    trLogged: 'Logged!',
    trBills: 'Monthly bills',
    trBillsSub: 'Monsters that raid every month',
    trAddBill: 'Add bill',
    trBillName: 'Bill name',
    trDueDay: 'Due day',
    trDueSuffix: 'of mo',
    trPayBill: 'Record payment',
    trPaid: 'Paid',
    trDueIn: 'in {n}d',
    trDueToday: 'due today',
    trOverdue: 'Overdue!',
    trUnpaid: 'Unpaid',
    trForecast: 'Month forecast',
    trOnTrack: 'On track',
    trOverspend: 'Overspending',
    trProjected: 'Projected',
    trSurplus: 'Surplus saved',
    trDeficit: 'Over budget',
    trDailyLeft: 'safe / day',
    trMonthsWon: 'Months won',
    trHistory: 'History',
    trThisMonth: 'This month',
    trCloseMonth: 'Save month summary',
    trCloseConfirm: 'Save a summary with expense details? Entries remain editable until the next calendar month.',
    trWon: 'Under budget!',
    trLost: 'Over budget',
    trReset: 'Clear vault',
    trResetConfirm: 'Clear all categories, bills and expenses? This starts the vault over.',
    trSetIncome: 'Set monthly income',
    trEditCat: 'Edit category',
    trAddCat: 'Add category',
    trCatName: 'Category name',
    trNoExpenses: 'No expenses in this ward yet',
    trNoBills: 'No monthly bills yet',
    trSpentLab: 'Spent',
    trOf: 'of',
    trAllocated: 'Budgeted',
    trUnalloc: 'Unbudgeted',
    trDelete: 'Delete',
    trSave: 'Save',
    trCancel: 'Cancel'
  }
};


let S = loadTreasury();
let modal = null;
let toastTimer = null;
let modalReturnFocus = null;

function readJsonSetting(key, fallback = {}) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}
function writeJsonSetting(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}
function normalizeThemeValue(theme) {
  return theme === 'dungeon' ? 'dungeon' : 'tavern';
}
function currentGlobalTheme(fallback = 'tavern') {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dungeon' || saved === 'tavern') return saved;
  } catch (_) {}
  const uiTheme = readJsonSetting(UI_KEY, {}).theme;
  if (uiTheme === 'dungeon' || uiTheme === 'tavern') return uiTheme;
  const domTheme = document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme');
  if (domTheme === 'dungeon' || domTheme === 'tavern') return domTheme;
  return normalizeThemeValue(fallback);
}
function setTheme(theme) {
  const next = normalizeThemeValue(theme);
  try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  writeJsonSetting(UI_KEY, { ...readJsonSetting(UI_KEY, {}), theme: next });
  document.documentElement.setAttribute('data-theme', next);
  document.body.setAttribute('data-theme', next);
}

function truid() { return 't' + Math.random().toString(36).slice(2, 9); }
function lang() { return window.LANG === 'en' ? 'en' : 'th'; }
function st() { return TR_STR[lang()] || TR_STR.th; }
function h(v) { return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function money(n) { return '฿' + (Number(n) || 0).toLocaleString(lang() === 'th' ? 'th-TH' : 'en-US', { maximumFractionDigits: 2 }); }
const fmtInput = value => PointyLogic.formatNumberInput(value);
const numInput = value => PointyLogic.parseNumberInput(value);
function monthKey(d) { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); }
function daysInMonth(d) { const x = new Date(d); return new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); }
function isoDay(mk, day) { const [y, m] = mk.split('-').map(Number); const dim = new Date(y, m, 0).getDate(); return `${mk}-${String(Math.min(day, dim)).padStart(2, '0')}`; }
function monthLabel(mk) {
  const [y, m] = String(mk).split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  const mon = lang() === 'en' ? d.toLocaleString('en-US', { month: 'short' }) : ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][(m || 1) - 1];
  return `${mon} ${lang() === 'en' ? y : (y + 543) % 100}`;
}
function blankTreasury(mk = monthKey(new Date())) {
  return { keeper: {}, income: 0, categories: [], bills: [], expenses: [], history: [], stats: { monthsWon: 0, logged: 0, onTime: 0 }, month: mk };
}
function normalizeTreasury(data) {
  const fresh = { keeper: {}, income: 0, categories: [], bills: [], expenses: [], history: [], stats: { monthsWon: 0, logged: 0, onTime: 0 }, month: monthKey(new Date()) };
  const next = { ...fresh, ...(data || {}) };
  next.keeper = { ...fresh.keeper, ...(next.keeper || {}) };
  next.categories = Array.isArray(next.categories) ? next.categories : fresh.categories;
  next.bills = Array.isArray(next.bills) ? next.bills : fresh.bills;
  next.expenses = Array.isArray(next.expenses) ? next.expenses : [];
  next.history = Array.isArray(next.history) ? next.history : [];
  next.stats = { ...fresh.stats, ...(next.stats || {}) };
  next.month = next.month || monthKey(new Date());
  next.stats.monthsWon = Math.max(Number(next.stats.monthsWon) || 0, wonMonthCount(next));
  return next;
}
function loadTreasury() {
  return TREASURY_TEST_MODE ? normalizeTreasury(PointyScope.getJSON(TR_KEY, null)) : blankTreasury();
}
function catSpent(tr, catId) { return PointyLogic.treasurySpent({ expenses: (tr.expenses || []).filter(e => e.catId === catId) }); }
function totalSpent(tr) { return PointyLogic.treasurySpent(tr); }
function totalBudget(tr) { return (tr.categories || []).reduce((a, c) => a + (Number(c.budget) || 0), 0); }
function wonMonthCount(tr = S) {
  return Math.max(Number(tr.stats?.monthsWon) || 0, new Set((tr.history || []).filter(row => row.won && row.month).map(row => row.month)).size);
}
function billPaidThisMonth(tr, billId, mk = tr.month) { return PointyLogic.treasuryBillPaid({ ...tr, month: mk }, billId); }
function billDueStatus(bill, tr = S, today = new Date()) {
  const mk = tr.month || monthKey(today);
  if (monthKey(today) !== mk) return null;
  const paid = billPaidThisMonth(tr, bill.id, mk);
  const dueThis = Math.min(Number(bill.dueDay) || 1, daysInMonth(today));
  if (paid) return { paid: true, overdue: false, days: dueThis - today.getDate() };
  if (today.getDate() > dueThis) return { paid: false, overdue: true, days: today.getDate() - dueThis };
  return { paid: false, overdue: false, days: dueThis - today.getDate() };
}
function treasuryXp(tr = S) {
  return PointyLogic.treasuryXp(tr);
}
function projectMonth(tr = S, today = new Date()) {
  return PointyLogic.treasuryProjection(tr, today);
}
function toast(msg) {
  if (modal) {
    let feedback = modal.querySelector('.modal-feedback');
    if (!feedback) {
      feedback = document.createElement('p');
      feedback.className = 'modal-feedback';
      feedback.setAttribute('role','alert');
      modal.querySelector('.modal-head').after(feedback);
    }
    feedback.textContent = msg;
  }
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}
function closeModal() {
  if (modal) { modal.close(); modal.remove(); }
  modal = null;
  const previous = modalReturnFocus;
  requestAnimationFrame(() => {
    if (previous?.element?.isConnected) {
      previous.element.focus();
    } else if (previous?.action) {
      [...document.querySelectorAll('[data-action]')].find(el =>
        el.dataset.action === previous.action && (el.dataset.id || '') === previous.id
        && (!previous.starter || el.dataset.starter === previous.starter)
      )?.focus();
    }
  });
}
function mountModal(title, body) {
  if (modal) { modal.close(); modal.remove(); }
  const active = document.activeElement;
  modalReturnFocus = {element:active,action:active?.dataset?.action,id:active?.dataset?.id||'',starter:active?.dataset?.starter};
  modal = document.createElement('dialog');
  modal.className = 'modal-cover';
  modal.setAttribute('aria-labelledby','treasury-dialog-title');
  modal.innerHTML = `<div class="modal"><div class="modal-head"><h2 class="modal-title" id="treasury-dialog-title">${h(title)}</h2><button class="x" type="button" data-close aria-label="${h(trText('ปิด','Close'))}">×</button></div>${body}</div>`;
  document.body.appendChild(modal);
  modal.showModal();
  modal.addEventListener('input',()=>modal?.querySelector('.modal-feedback')?.remove());
  modal.addEventListener('change',()=>modal?.querySelector('.modal-feedback')?.remove());
  (modal.querySelector('input, select') || modal.querySelector('[data-close]')).focus();
  modal.addEventListener('cancel', e=>{e.preventDefault();closeModal();});
  modal.addEventListener('keydown', e=>{
    if (e.key === 'Enter' && e.target.matches('input')) {
      e.preventDefault(); modal.querySelector('.btn-primary')?.click();
    }
    if (e.key !== 'Tab') return;
    const items = [...modal.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]')].filter(el=>el.getClientRects().length);
    const first = items[0], last = items[items.length - 1];
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault();first?.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault();last?.focus(); }
  });
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
}
function statusTextForBill(bill) {
  const due = billDueStatus(bill);
  if (!due) return '';
  if (due.paid) return st().trPaid;
  if (due.overdue) return st().trOverdue;
  if (due.days === 0) return st().trDueToday;
  return st().trDueIn.replace('{n}', due.days);
}
function rolloverIfNeeded() {
  const cur = monthKey(new Date());
  if (S.month >= cur) return;
  // Derive the current month's view from the account and include it with the next save.
  S = PointyLogic.treasuryClose(S, cur);
  if (TREASURY_TEST_MODE) PointyScope.setJSON(TR_KEY, S);
}
function renderAll() { render(); }
// View-only controls never change the active month's financial state.
let viewedMonth = null;
let categoryFilter = 'all';
const sectionState = new Map();
const categoryState = new Set();
const trText = (th, en) => lang() === 'th' ? th : en;
const catName = cat => cat?.name?.[lang()] || cat?.name?.en || cat?.name || '';
const art = (name, extra = '') => '<img class="tr-art ' + extra + '" src="/assets/treasury-reference/' + name + '.webp" alt="" width="48" height="48">';
const BUDGET_STARTERS = [
  { key: 'essentials', glyph: '🧪', art: 'potion', th: 'ค่าของใช้', en: 'Essentials' },
  { key: 'food', glyph: '🥩', art: 'ingredients', th: 'ค่าอาหาร', en: 'Food' },
  { key: 'equipment', glyph: '💎', art: 'materials', th: 'อุปกรณ์', en: 'Equipment' },
  { key: 'activities', glyph: '📜', art: 'recipes', th: 'กิจกรรม', en: 'Activities' },
  { key: 'reserve', glyph: '💰', art: 'supplies', th: 'เงินสำรอง', en: 'Reserve' },
];
const EMPTY_HELPERS = {
  forecast: { icon: 'growth', title: ['ยังไม่มีข้อมูลให้พยากรณ์', 'No forecast yet'], copy: ['บันทึกรายรับ รายจ่าย หรือบิลเพื่อดูยอดคาดการณ์สิ้นเดือน', 'Log income, expenses, or bills to see your projected month-end balance.'], brief: ['บันทึกรายรับหรือรายจ่ายเพื่อดูพยากรณ์', 'Log income or expenses to see your forecast.'] },
  bills: { art: 'bills-empty-pouch', title: ['ยังไม่มีบิลหรือรายการที่ต้องจ่าย', 'No bills or payments yet'], copy: ['เพิ่มบิลเพื่อไม่ให้พลาดค่าใช้จ่ายสำคัญ', 'Add a bill to keep track of important payments.'] },
  history: { icon: 'history', title: ['ยังไม่มีข้อมูลประวัติ', 'No monthly history yet'], copy: ['ดูสรุปย้อนหลังได้ที่นี่เมื่อมีข้อมูลของเดือนที่ผ่านมา', 'Your monthly summaries will appear here as you build a history.'], brief: ['สรุปของเดือนที่ผ่านมาจะแสดงที่นี่', 'Previous months will appear here.'] },
};
const glyphArt = glyph => ({'🏠':'home','🍜':'food','🛵':'transport','🎮':'fun','🛍️':'shop','💊':'health'})[glyph];
function starterIcon(glyph) {
  const starter = BUDGET_STARTERS.find(item => item.glyph === glyph);
  const src = starter && window.CoinQuestStarterArt?.[starter.art];
  return src ? `<img class="tr-art tr-starter-art" src="${src}" alt="" width="48" height="48">` : '';
}
function categoryIcon(cat) {
  const legacyArt = glyphArt(cat.glyph);
  return starterIcon(cat.glyph) || (legacyArt ? art(legacyArt) : `<span class="tr-glyph" aria-hidden="true">${h(cat.glyph || '📦')}</span>`);
}
function categoryStatus(cat) {
  const spent = catSpent(S,cat.id), budget = Number(cat.budget) || 0;
  return spent > budget ? 'over' : budget > 0 && spent / budget >= .8 ? 'near' : 'normal';
}
function isSectionOpen(id) {
  if (sectionState.has(id)) return sectionState.get(id);
  if (!S.categories.length) return id === 'wards' || innerWidth >= 1024;
  return id === 'wards' ? innerWidth >= 600 : id === 'forecast' && innerWidth >= 1100;
}
function section(id, icon, title, body, { count = '', brief = '' } = {}) {
  const crest = id === 'history' ? art(icon, 'tr-history-book') + CoinQuestIcons('history', 'tr-history-mark') : art(icon);
  return `<details class="treasury-section panel section-${id}" id="section-${id}" ${isSectionOpen(id) ? 'open' : ''}>
    <summary>${crest}<h2>${h(title)}</h2>
      ${brief ? `<span class="section-brief" aria-hidden="true">${h(brief)}</span>` : ''}
      ${count !== '' ? `<span class="section-count">${h(count)}</span>` : ''}
      ${CoinQuestIcons('chevron', 'section-chevron')}
    </summary>
    <div class="section-body">${body}</div>
  </details>`;
}
function renderBudgetStart() {
  return `<div class="empty-state budget-empty">
    <img class="budget-empty-art" src="/assets/treasury-reference/first-budget.webp" width="1040" height="566" alt="">
    <h3>${h(trText('ยังไม่มีหมวดงบในคลังหลวง', 'Your Treasury has no budget categories yet'))}</h3>
    <p>${h(trText('สร้างหมวดงบเพื่อเริ่มจัดการรายรับ–รายจ่าย', 'Create a category to start managing income and expenses.'))}
      <span>${h(trText('ตั้งงบรายเดือน และติดตามความคืบหน้าของคลังได้ทันที', 'Set a monthly budget and track your progress.'))}</span>
    </p>
    <div class="budget-empty-actions">
      <button class="btn-primary budget-first" type="button" data-action="category">${CoinQuestIcons('plus')}${h(trText('เพิ่มหมวดงบแรก','Add your first category'))}</button>
      <button class="btn-ghost" type="button" data-action="guide">${CoinQuestIcons('book')}${h(trText('ดูวิธีใช้งาน','How to use'))}</button>
    </div>
  </div>
  <section class="budget-starters" aria-labelledby="budget-starter-title">
    <h3 id="budget-starter-title">${CoinQuestIcons('sparkles')}${h(trText('ตัวอย่างหมวดงบยอดนิยม','Popular budget categories'))}</h3>
    <div class="budget-starter-grid">
      ${BUDGET_STARTERS.map(item => `<button class="budget-starter" type="button" data-action="category" data-starter="${item.key}">
        ${starterIcon(item.glyph)}<span>${h(trText(item.th, item.en))}</span>
      </button>`).join('')}
    </div>
  </section>`;
}
function renderBudgets() {
  const labels = { all: trText('ทั้งหมด','All'), normal: trText('ปกติ','On track'), near: trText('ใกล้เกินงบ','Near limit'), over: st().trOver };
  const groups = { normal: [], near: [], over: [] };
  for (const category of S.categories) groups[categoryStatus(category)].push(category);
  const filters = `<div class="category-tools"><div class="category-filters" role="group" aria-label="${h(trText('กรองหมวดหมู่','Filter categories'))}">
    ${Object.entries(labels).map(([key,label]) => {
      const count = key === 'all' ? S.categories.length : groups[key]?.length || 0;
      return `<button type="button" data-filter="${key}" aria-pressed="${categoryFilter === key}">${h(label)} <span>(${count})</span></button>`;
    }).join('')}
  </div></div>`;
  if (!S.categories.length) return filters + renderBudgetStart();
  const filtered = categoryFilter === 'all' ? S.categories : groups[categoryFilter] || [];
  const contents = filtered.length ? filtered.map(renderWard).join('') : `<div class="empty-state category-no-results">
    ${art('chest')}<p>${h(trText('ไม่มีหมวดในกลุ่มนี้','No categories in this group'))}</p>
    <button class="btn-ghost" type="button" data-filter="all">${h(trText('แสดงทุกหมวด','Show all categories'))}</button>
  </div>`;
  return filters + `<div class="ward-grid">${contents}</div>
    <button type="button" class="btn-ghost category-add" data-action="category">${CoinQuestIcons('plus')}${h(st().trAddCat)}</button>`;
}
function renderHelperEmpty(id) {
  const message = EMPTY_HELPERS[id];
  return `<div class="treasury-helper-empty">
    ${message.art ? art(message.art) : CoinQuestIcons(message.icon)}
    <p><strong>${h(trText(...message.title))}</strong><span>${h(trText(...message.copy))}</span></p>
  </div>`;
}
function renderForecast(forecast, income, budget, hasForecastData) {
  const L = st();
  const readings = hasForecastData ? `<div class="forecast-stats">
    <div class="forecast-row">${art('forecast')}<div><span class="row-sub">${h(trText('คาดใช้จ่ายสิ้นเดือน','Projected spending'))}</span><strong>${money(forecast.projected)}</strong></div>
      <span class="status-pill ${forecast.onTrack ? 'safe' : 'over'}">${h(forecast.onTrack ? L.trOnTrack : L.trOverspend)}</span></div>
    <div class="forecast-row">${art('coins')}<div><span class="row-sub">${h(trText('ใช้ได้เฉลี่ยต่อวัน','Daily allowance'))}</span><strong>${money(forecast.dailyLeft)} <small>/ ${h(L.trDays)}</small></strong></div></div>
    <div class="forecast-row forecast-surplus"><span class="row-sub">${h(forecast.surplus >= 0 ? L.trSurplus : L.trDeficit)}</span>
      <strong class="${forecast.surplus >= 0 ? 'positive' : 'negative'}">${money(Math.abs(forecast.surplus))}</strong></div>
  </div>` : renderHelperEmpty('forecast');
  if (!S.categories.length && !hasForecastData) return readings;
  return readings + `<div class="forecast-categories">${S.categories.map(cat => `<button type="button" class="forecast-category" data-action="category" data-id="${h(cat.id)}">
      ${categoryIcon(cat)}<span>${h(catName(cat))}<small>${money(catSpent(S, cat.id))} / ${money(cat.budget)}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>
    <div class="allocation"><span>${h(L.trAllocated)}<strong>${money(budget)}</strong></span>
      <span>${h(budget > income ? trText('จัดเกินรายรับ','Over-allocated') : L.trUnalloc)}<strong class="${budget > income ? 'negative' : ''}">${money(Math.abs(income - budget))}</strong></span></div>`;
}
function renderBills(activeBills) {
  const rows = activeBills.length ? `<p class="section-help">${h(trText('ติดตามบิลประจำและบันทึกเมื่อชำระแล้ว','Track recurring bills and record payments.'))}</p>
    <div class="bill-list">${activeBills.map(renderBill).join('')}</div>` : renderHelperEmpty('bills');
  const archived = S.bills.filter(bill => bill.archived);
  const restore = archived.length ? `<div class="bill-list">${archived.map(bill => `<button type="button" class="btn-ghost" data-restore-bill="${h(bill.id)}">${h(trText('นำบิลกลับมา','Restore bill'))} · ${h(catName(bill))}</button>`).join('')}</div>` : '';
  return rows + restore + `<button type="button" class="btn-ghost category-add" data-action="bill">${CoinQuestIcons('plus')}${h(st().trAddBill)}</button>`;
}
function renderHistory(hasVaultData) {
  const L = st();
  const rows = S.history.length ? `<div class="history-list">${S.history.slice().sort((a,b) => b.month.localeCompare(a.month)).map(row => `
    <button type="button" class="history-row" data-month="${h(row.month)}"><span aria-hidden="true">${row.won ? '✓' : '!'}</span>
      <span><strong>${h(monthLabel(row.month))}</strong><small>${money(row.spent)} / ${money(row.income)}</small></span>
      <span class="${row.won ? 'positive' : 'negative'}">${h(row.won ? L.trWon : L.trLost)} ›</span></button>`).join('')}</div>` : renderHelperEmpty('history');
  if (!hasVaultData) return rows;
  return rows + `<div class="history-xp">${h(trText('ชื่อเสียง','Reputation'))} ${treasuryXp(S)} · ${h(L.trMonthsWon)} ${wonMonthCount()}</div>
    <div class="ward-actions"><button type="button" class="btn-gold" data-action="close-month">${h(L.trCloseMonth)}</button>
      <button type="button" class="btn-danger" data-action="reset">${h(L.trReset)}</button></div>`;
}
function openBudgetGuide() {
  const steps = [
    ['home', trText('สร้างหมวดงบ','Create a budget category'), trText('ตั้งชื่อหมวดและกำหนดวงเงินของเดือนนั้น หรือเลือกตัวอย่างเพื่อเริ่มต้น','Name a category and set its monthly budget. You can start from an example.')],
    ['coins', trText('บันทึกรายรับและรายจ่าย','Log income and expenses'), trText('กดการ์ดรายรับเพื่อใส่รายรับเดือนนี้ แล้วบันทึกรายจ่ายตามหมวดที่ใช้','Select the income card to set monthly income, then log expenses in a category.')],
    ['forecast', trText('ติดตามยอดและสรุปเดือน','Review the month'), trText('ดูยอดคงเหลือและพยากรณ์สิ้นเดือน หรือเปิดประวัติเพื่อดูสรุปย้อนหลัง','Check the balance and month-end forecast, or open History to review earlier months.')],
  ];
  mountModal(trText('วิธีใช้งานคลังหลวง','How to use the Treasury'), `<ol class="budget-guide-steps">
    ${steps.map(([icon,title,copy]) => `<li>${art(icon)}<div><strong>${h(title)}</strong><p>${h(copy)}</p></div></li>`).join('')}
    </ol><button type="button" class="btn-primary budget-guide-done" data-close>${h(trText('เข้าใจแล้ว','Got it'))}</button>`);
  modal.classList.add('treasury-paper', 'budget-guide');
  modal.querySelector('.x').innerHTML = CoinQuestIcons('close');
}
function availableMonths() { return [...new Set([S.month, ...S.history.map(row=>row.month)])].filter(Boolean).sort(); }
function showMonth(mk) {
  if (!availableMonths().includes(mk)) return;
  viewedMonth = mk === S.month ? null : mk;
  render();
  document.getElementById('treasury-month')?.focus();
}
function stepMonth(step) {
  const months = availableMonths(), index = months.indexOf(viewedMonth || S.month);
  showMonth(months[index + step]);
}
function render() {
  rolloverIfNeeded();
  const L = st(), past = viewedMonth && S.history.find(row => row.month === viewedMonth && row.month !== S.month);
  if (!past) viewedMonth = null;
  const activeMonth = past?.month || S.month, months = availableMonths(), index = months.indexOf(activeMonth);
  document.title = 'Coin Quest Ledger — ' + L.trTitle;
  translatePage();
  const income = Number(past?.income ?? S.income) || 0;
  const spent = past ? Number(past.spent) || 0 : totalSpent(S), remaining = income - spent;
  const vaultPct = Math.max(0, Math.min(100, Math.round(remaining / Math.max(1,income) * 100)));
  const forecast = projectMonth(S), budget = totalBudget(S);
  const summaryMoney = n => '<span class="amount-full">' + money(n) + '</span><span class="amount-compact">' + (Math.abs(n) >= 10000 ? '฿' + (n / 1000).toLocaleString(lang() === 'th' ? 'th-TH' : 'en-US',{maximumFractionDigits:1}) + 'K' : money(n)) + '</span>';
  const activeBills = S.bills.filter(bill => !bill.archived);
  const pendingBills = activeBills.filter(bill => !billPaidThisMonth(S, bill.id));
  const hasForecastData = income > 0 || forecast.spent > 0 || forecast.unpaidBills > 0;
  const hasVaultData = hasForecastData || S.categories.length || S.expenses.length || S.bills.length || S.history.length || treasuryXp(S);
  const stat = (icon, key, value, label, editable = false) => '<' + (editable ? 'button type="button" data-action="income" aria-label="' + h(L.trSetIncome) + '"' : 'div') + ' class="hoard-stat stat-' + key + '">' + art(icon) + '<span class="stat-copy"><span class="hs-val">' + value + '</span><span class="hs-lab">' + h(label) + (editable ? ' <span aria-hidden="true">✎</span>' : '') + '</span></span></' + (editable ? 'button' : 'div') + '>';
  const banner = `<div class="treasury-hero cq-game-banner cq-game-banner--with-summary">
    <div class="cq-game-banner-title"><span class="cq-game-banner-icon" aria-hidden="true">${art('chest')}</span><h1>${h(L.trTitle)}</h1></div>
    <p class="cq-game-banner-description">
      <span>${h(trText('ปกป้องคลังประจำเดือน — ตั้งงบ คุมค่าใช้จ่าย', 'Protect your monthly vault.'))}</span>
      <span>${h(trText('และเก็บเป้าหมายการผจญภัย', 'Plan, spend wisely, and save for your next quest.'))}</span>
    </p>
    <div class="cq-game-banner-actions">
      <div class="month-picker">
        <button type="button" data-month-step="-1" aria-label="${h(trText('เดือนก่อนหน้า', 'Previous month'))}" ${index <= 0 ? 'disabled' : ''}>${CoinQuestIcons('chevron')}</button>
        <select id="treasury-month" aria-label="${h(trText('เลือกเดือน', 'Choose month'))}">
          ${months.map(m => `<option value="${h(m)}" ${m === activeMonth ? 'selected' : ''}>${h(monthLabel(m))}</option>`).join('')}
        </select>
        <button type="button" data-month-step="1" aria-label="${h(trText('เดือนถัดไป', 'Next month'))}" ${index >= months.length - 1 ? 'disabled' : ''}>${CoinQuestIcons('chevron')}</button>
      </div>
      <button type="button" class="btn-primary hero-add" data-action="${past ? 'current' : 'expense'}">${CoinQuestIcons(past ? 'arrow' : 'plus', past ? 'tr-return' : '')}${h(past ? trText('กลับเดือนนี้', 'Back to this month') : L.trAddExpense)}</button>
    </div>
  </div>`;
  const overview = `<section class="treasury-overview">
    ${banner}
    <div class="overview-content cq-game-banner-summary">
      <div class="hoard-bar">
        ${stat('coins','income',summaryMoney(income),trText('รายรับทั้งหมด','Income'),!past)}
        ${stat('swords','spent',summaryMoney(spent),L.trSpent)}
        ${stat('chest','remaining',summaryMoney(remaining),L.trRemaining)}
        ${stat('hourglass','days',past ? '—' : forecast.daysLeft,trText('วันคงเหลือ','Days left'))}
      </div>
      <div class="vault ${remaining < 0 ? 'breached' : ''}">
        ${art('chest')}<span class="vault-label">${h(trText('สถานะคลัง','Vault status'))}</span>
        <div class="vault-track" role="meter" aria-label="${h(L.trRemaining)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${vaultPct}"><div class="vault-fill" style="width:${vaultPct}%"></div></div>
        <span class="vault-percent"><strong>${vaultPct}%</strong> ${h(trText('ของรายรับเดือนนี้','of monthly income'))}</span>
        ${remaining < 0 ? `<strong class="negative">${h(L.trOver)}</strong>` : ''}
      </div>
    </div>
  </section>`;
  const current = () => `<div class="main-grid ${!S.categories.length ? 'treasury-start' : ''}">
    ${section('wards','home',trText('หมวดงบของฉัน','My budgets'),renderBudgets(),{ count: S.categories.length || '' })}
    <aside>
      ${section('forecast','forecast',L.trForecast,renderForecast(forecast,income,budget,hasForecastData),{ brief: !hasForecastData && trText(...EMPTY_HELPERS.forecast.brief) })}
      ${section('bills','history',trText('บิลและรายการที่ต้องจ่าย','Bills & payments'),renderBills(activeBills),{ count: pendingBills.length || '', brief: !activeBills.length && trText(...EMPTY_HELPERS.bills.title) })}
      ${section('history','history',trText('ประวัติเดือน','Monthly history'),renderHistory(hasVaultData),{ brief: !S.history.length && trText(...EMPTY_HELPERS.history.brief) })}
    </aside>
  </div>`;
  document.getElementById('app').innerHTML = overview + (past ? renderHistoricalMonth(past) : current()) + '<cq-footer></cq-footer>';
  document.querySelectorAll('.treasury-section').forEach(el=>el.querySelector('summary').addEventListener('click',()=>sectionState.set(el.id.replace('section-',''),!el.open)));
  document.querySelectorAll('.ward-card').forEach(el=>el.querySelector('summary').addEventListener('click',()=>!el.open?categoryState.add(el.dataset.categoryId):categoryState.delete(el.dataset.categoryId)));
}
function renderHistoricalMonth(row) {
  const expenses = Array.isArray(row.expenses) ? row.expenses : null;
  return '<section class="panel historical-month"><div class="historical-heading">' + art('history') + '<div><h2>' + h(trText('สรุปเดือน','Monthly summary')) + ' · ' + h(monthLabel(row.month)) + '</h2><p class="' + (row.won?'positive':'negative') + '">' + h(row.won?st().trWon:st().trLost) + ' · ' + money(Math.abs(row.surplus)) + ' ' + h(row.surplus>=0?st().trLeft:st().trOver) + '</p></div><button type="button" class="btn-ghost" data-action="current">' + h(trText('กลับเดือนนี้','This month')) + '</button></div><div class="log-list">' + (expenses ? expenses.map(renderExpenseRow).join('') || '<p class="row-sub">' + h(trText('ไม่มีรายจ่ายในเดือนนี้','No expenses this month')) + '</p>' : '<p class="row-sub">' + h(trText('เดือนนี้มีเฉพาะยอดสรุป ไม่มีรายการรายจ่ายที่บันทึกไว้','Only totals were saved for this month; individual expenses are unavailable.')) + '</p>') + '</div></section>';
}
function renderExpenseRow(e) {
  return '<div class="log-row"><span aria-hidden="true">▤</span><div><div class="row-title">' + h(e.note || st().trAddExpense) + '</div><div class="row-sub">' + h(e.date || '') + '</div></div><span class="row-amt negative">−' + money(e.amount) + '</span></div>';
}
function renderWard(cat) {
  const L=st(), spent=catSpent(S,cat.id), budget=Number(cat.budget)||0;
  const ratio=budget>0?Math.round(spent/budget*100):spent>0?100:0, pct=Math.min(100,ratio);
  const over=spent>budget, recent=S.expenses.filter(e=>e.catId===cat.id).slice(-2).reverse();
  return '<details class="ward-card ' + (over?'breached':'') + '" data-category-id="' + h(cat.id) + '" ' + (innerWidth>=1100||categoryState.has(cat.id)?'open':'') + '><summary><span class="ward-top">' + categoryIcon(cat) + '<span class="ward-name">' + h(catName(cat)) + '</span><span class="ward-edit-hint" aria-hidden="true">›</span></span><span class="ward-bar-track"><span class="ward-bar-fill" style="width:' + pct + '%"></span></span><span class="ward-mini-percent">' + ratio + '%</span></summary><div class="ward-content"><div class="ward-nums"><span><strong>' + money(spent) + '</strong> / ' + money(budget) + '</span><span>' + ratio + '%</span></div><div class="ward-status ' + (over?'negative':'positive') + '">' + (over?h(L.trOver)+' '+money(spent-budget):money(budget-spent)+' '+h(L.trLeft)) + '</div><div class="log-list">' + (recent.length?recent.map(renderExpenseRow).join(''):'<p class="row-sub">' + h(L.trNoExpenses) + '</p>') + '</div><button type="button" class="btn-primary" data-action="expense" data-id="' + h(cat.id) + '">＋ ' + h(L.trAddExpense) + '</button><button type="button" class="ward-edit btn-ghost" data-action="category" data-id="' + h(cat.id) + '" aria-label="' + h(L.trEditCat+' '+catName(cat)) + '"><span aria-hidden="true">✎</span><span class="edit-caption">' + h(L.trEditCat) + '</span></button></div></details>';
}
function renderBill(bill) {
  const L = st();
  const due = billDueStatus(bill);
  const cat = S.categories.find(c => c.id === bill.catId);
  return `<div class="bill-row ${due?.overdue ? 'overdue' : ''}">
    <span>${h(bill.glyph || '📜')}</span>
    <div><div class="row-title">${h(bill.name?.[lang()] || bill.name?.en || bill.name || '')}</div><div class="row-sub">${h(cat?.name?.[lang()] || '')} · ${h(L.trDueDay)} ${h(bill.dueDay)} · ${h(statusTextForBill(bill))}</div></div>
    <div class="bill-actions"><span class="row-amt">${money(bill.amount)}</span>${due?.paid ? `<span class="row-sub">✓ ${h(L.trPaid)}</span>` : `<button type="button" class="btn-primary sm" data-action="pay" data-id="${h(bill.id)}">${h(L.trPayBill)}</button>`}<button type="button" class="btn-ghost sm" data-action="bill" data-id="${h(bill.id)}" aria-label="${h(trText('แก้ไขบิล','Edit bill')+' '+catName(bill))}">✎</button></div>
  </div>`;
}
function localToday() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function editIncome() {
  const L = st();
  mountModal(L.trSetIncome, `<p class="income-intro" id="income-description">${h(trText('กำหนดจำนวนเงินรับรวมทั้งหมดในเดือนนี้','Set your total income for this month.'))}<br>${h(trText('เพื่อใช้ในการคำนวณงบประมาณและแผนการใช้จ่าย','Use it to plan your budget and spending.'))}</p>
    <form class="income-form" novalidate>
      <div class="income-field">
        <label for="income-input">${h(trText('รายรับของเดือน','Monthly income'))}</label>
        <div class="tr-input-row">
          <span class="tr-currency" aria-hidden="true">฿</span>
          <input id="income-input" type="text" inputmode="decimal" autocomplete="off" required value="${h(fmtInput(S.income))}" aria-describedby="income-example" aria-invalid="false">
          <button class="tr-input-clear" type="button" aria-label="${h(trText('ล้างจำนวนเงิน','Clear amount'))}">${CoinQuestIcons('close')}</button>
        </div>
        <p class="income-example" id="income-example">${h(trText('ตัวอย่าง: 50,000','Example: 50,000'))}</p>
        <p class="tr-field-error" id="income-error" role="alert" hidden></p>
      </div>
      <div class="income-notice">${CoinQuestIcons('info')}<p>${h(trText('การเปลี่ยนรายรับ จะไม่ลบรายการรายจ่ายที่บันทึกไว้ แต่จะมีผลต่อเงินคงเหลือและแผนการใช้จ่ายของเดือนนี้','Changing income keeps your saved expenses. It updates this month’s remaining balance and spending plan.'))}</p></div>
      <p class="tr-field-error" id="income-save-error" role="alert" hidden></p>
      <div class="income-actions"><button class="btn-ghost" type="button" data-close>${h(L.trCancel)}</button><button class="btn-primary" type="submit">${h(L.trSave)}</button></div>
    </form>`);
  modal.classList.add('income-dialog', 'treasury-paper');
  modal.dataset.month = S.month;
  modal.setAttribute('aria-describedby','income-description');
  modal.querySelector('.modal-head').insertAdjacentHTML('afterbegin', `<span class="income-crest">${art('coins')}</span>`);
  modal.querySelector('.x').innerHTML = CoinQuestIcons('close');
  const input = modal.querySelector('#income-input');
  const clear = modal.querySelector('.tr-input-clear');
  clear.disabled = !input.value;
  input.addEventListener('beforeinput', e => {
    if (e.inputType === 'insertText' && e.data?.length === 1 && /[^\d.,]/.test(e.data)) e.preventDefault();
  });
  input.addEventListener('input', () => {
    PointyLogic.formatNumberInputElement(input);
    clear.disabled = !input.value;
    modal.querySelector('#income-save-error').hidden = true;
    if (input.dataset.validated) validateIncome();
  });
  input.addEventListener('blur', validateIncome);
  clear.addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('input', {bubbles:true}));
    input.focus();
  });
  modal.querySelector('form').addEventListener('submit', e => { e.preventDefault(); saveIncome(); });
}
function validateIncome() {
  const input = document.getElementById('income-input');
  if (!input) return null;
  const error = document.getElementById('income-error');
  input.dataset.validated = 'true';
  try {
    const value = PointyLogic.validateNumber(input.value, {label:trText('รายรับ','Income')});
    input.setCustomValidity('');
    input.setAttribute('aria-invalid','false');
    input.setAttribute('aria-describedby','income-example');
    error.hidden = true;
    error.textContent = '';
    return value;
  } catch (issue) {
    const message = issue.message.split(' / ')[lang() === 'th' ? 0 : 1] || issue.message;
    input.setCustomValidity(message);
    input.setAttribute('aria-invalid','true');
    input.setAttribute('aria-describedby','income-example income-error');
    error.textContent = message;
    error.hidden = false;
    return null;
  }
}
async function saveIncome() {
  const income = validateIncome();
  if (income === null) { document.getElementById('income-input')?.focus(); return; }
  const feedback = document.getElementById('income-save-error');
  if (modal.dataset.month !== S.month) {
    feedback.textContent = trText('เดือนเปลี่ยนแล้ว กรุณาปิดและเปิดฟอร์มอีกครั้ง','The month has changed. Close and reopen this form.');
    feedback.hidden = false;
    return;
  }
  if (!await persistTreasuryEdit({...S, income})) {
    feedback.textContent = trText('บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง ข้อมูลที่กรอกยังอยู่','Could not save. Your draft is still here; please try again.');
    feedback.hidden = false;
    return;
  }
  closeModal(); render(); toast(trText('บันทึกรายรับของเดือนแล้ว','Monthly income saved'));
}
async function persistTreasuryEdit(next) {
  if (TREASURY_TEST_MODE) {
    PointyScope.setJSON(TR_KEY, next);
    if (JSON.stringify(PointyScope.getJSON(TR_KEY, null)) !== JSON.stringify(next)) return false;
  } else if (!await PointyModuleCloud.save(next)) return false;
  S = next;
  window.dispatchEvent(new CustomEvent('pointy-treasury-changed'));
  window.dispatchEvent(new CustomEvent('coin-quest-state-changed'));
  return true;
}
async function saveTreasuryChange(next) {
  if (await persistTreasuryEdit(next)) return true;
  toast(trText('ยังบันทึกไม่ได้ กรุณาตรวจข้อมูลบัญชีแล้วลองอีกครั้ง', 'Could not save. Check your account data and try again.'));
  return false;
}
function openExpenseForm(catId = '') {
  if (!S.categories.length) { toast('เพิ่มหมวดงบประมาณก่อนบันทึกรายจ่าย / Add a category first'); openCategoryForm(); return; }
  const L = st();
  const today = localToday();
  mountModal(L.trAddExpense, `<div class="form-grid">
    <label class="field">${h(L.trCategory)}<select id="expense-cat">${S.categories.map(c => `<option value="${h(c.id)}" ${catId === c.id ? 'selected' : ''}>${h(c.glyph)} ${h(c.name?.[lang()] || c.name?.en || c.name)}</option>`).join('')}</select></label>
    <div class="form-grid two"><label class="field">${h(L.trAmount)}<input id="expense-amount" type="text" inputmode="decimal" placeholder="0" oninput="PointyLogic.formatNumberInputElement(this)"></label><label class="field">${h(trText('วันที่','Date'))}<input id="expense-date" type="date" min="${S.month}-01" max="${isoDay(S.month,31)}" value="${today}"></label></div>
    <label class="field">${h(L.trNote)}<input id="expense-note" maxlength="120" placeholder="${h(L.trNotePh)}"></label>
    <button class="btn-primary" onclick="saveExpense()">${h(L.trLogExpense)}</button>
  </div>`);
}
async function saveExpense(extra = {}) {
  const L = st();
  let amount, date, note;
  const catId = document.getElementById('expense-cat')?.value;
  try {
    if (!S.categories.some(c => c.id === catId)) throw new Error('เลือกหมวดรายจ่ายก่อน / Choose a category');
    amount = PointyLogic.readField('expense-amount', { label: 'รายจ่าย', min: .01 });
    date = PointyLogic.readField('expense-date', { type: 'date', month: S.month });
    note = PointyLogic.readField('expense-note', { type: 'text', label: 'รายละเอียด', max: 120, optional: true }) || L.trAddExpense;
  } catch (error) { toast(error.message); return; }
  const expenses = [...S.expenses, { id: truid(), catId, amount, note, date, ...extra }];
  const stats = { ...S.stats, logged: (S.stats?.logged || 0) + 1, onTime: (S.stats?.onTime || 0) + (extra.onTime ? 1 : 0) };
  if (!await saveTreasuryChange({ ...S, expenses, stats })) return;
  sectionState.set('wards',true);
  categoryState.add(catId);
  categoryFilter = 'all';
  closeModal(); toast(L.trLogged); render();
}
const CATEGORY_GLYPHS = [
  ['🍜','food','อาหาร','Food'], ['🏠','home','บ้าน','Home'], ['🛵','car','เดินทาง','Transport'],
  ['🎮','gamepad','บันเทิง','Entertainment'], ['💊','heart','สุขภาพ','Health'], ['🎓','cap','การศึกษา','Education'],
  ['🛍️','bag','ช้อปปิ้ง','Shopping'], ['🌴','palm','พักผ่อน','Holiday'], ['🐾','paw','สัตว์เลี้ยง','Pets'],
  ['✈️','plane','ท่องเที่ยว','Travel'], ['🎁','gift','ของขวัญ','Gifts'], ['💡','bulb','ค่าสาธารณูปโภค','Utilities'], ['📦','box','อื่น ๆ','Other'],
  ...BUDGET_STARTERS.map(item => [item.glyph, '', item.th, item.en]),
];
const categoryText = value => typeof value === 'string' ? value : value?.[lang()] || value?.en || value?.th || '';
function openCategoryForm(id = '', starterKey = '') {
  const L = st(), cat = S.categories.find(c => c.id === id);
  if (id && !cat) { toast(trText('ไม่พบหมวดนี้แล้ว','This category is no longer available')); return; }
  const starter = BUDGET_STARTERS.find(item => item.key === starterKey);
  const glyph = cat?.glyph || starter?.glyph || '🍜';
  const name = cat ? categoryText(cat.name) : categoryText(starter);
  const known = CATEGORY_GLYPHS.find(option => option[0] === glyph);
  const glyphs = !known || BUDGET_STARTERS.some(item => item.glyph === glyph)
    ? [known || [glyph,'','ไอคอนเดิม','Current icon'], ...CATEGORY_GLYPHS.filter(option => option[0] !== glyph)]
    : CATEGORY_GLYPHS;
  const monster = categoryText(cat?.monster);
  const slime = !cat || cat.monster?.en === 'Slime' || monster === 'Slime' || monster === 'สไลม์';
  const clear = (target, label) => `<button class="tr-input-clear" type="button" data-cat-clear="${target}" aria-label="${h(label)}">${CoinQuestIcons('close')}</button>`;
  mountModal(cat ? L.trEditCat : L.trAddCat, `<form class="category-form" novalidate>
    <div class="cat-fields">
      <fieldset class="cat-icon-field"><legend>${h(trText('ไอคอนหมวด','Category icon'))}</legend><input id="cat-glyph" type="hidden" value="${h(glyph)}">
        <div class="cat-icons" id="cat-icons">${glyphs.map(([value, icon, th, en]) => `<label class="cat-icon" title="${h(trText(th,en))}"><input type="radio" name="category-glyph" value="${h(value)}" aria-label="${h(trText(th,en))}" ${value === glyph ? 'checked' : ''}><span>${starterIcon(value) || (icon === 'food' ? art('food') : icon ? CoinQuestIcons(icon) : h(value))}</span></label>`).join('')}
        <button type="button" class="cat-more" aria-expanded="false" aria-controls="cat-icons" aria-label="${h(trText('ไอคอนเพิ่มเติม','More icons'))}">${CoinQuestIcons('more')}</button></div>
      </fieldset>
      <figure class="cat-preview" aria-labelledby="cat-preview-name"><img src="/assets/treasury-reference/slime.webp" alt="" width="112" height="112"><figcaption><strong id="cat-preview-name">Slime</strong><span>${h(trText('มอนสเตอร์ประจำหมวด','Your category companion'))}</span><p>${h(trText('ผู้เฝ้าดูการใช้จ่าย','Watching over your spending'))}<br>${h(trText('คอยเตือนให้ใช้อย่างสมดุล','A reminder to keep your budget balanced'))}</p></figcaption></figure>
      <div class="cat-field cat-name-field"><label for="cat-name">${h(L.trCatName)}</label><div class="tr-input-row"><input id="cat-name" maxlength="80" required autocomplete="off" value="${h(name)}" placeholder="${h(trText('เช่น กินดื่ม','e.g. Food & drinks'))}">${clear('cat-name',trText('ล้างชื่อหมวด','Clear category name'))}</div><p id="cat-name-error" class="tr-field-error" role="alert" hidden></p></div>
      <div class="cat-field cat-monster-field"><label for="cat-monster-type">${h(trText('มอนสเตอร์ประจำหมวด','Category monster'))}</label><div class="cat-monster-select"><img src="/assets/treasury-reference/slime.webp" alt="" width="28" height="28"><select id="cat-monster-type"><option value="slime" ${slime?'selected':''}>${h(trText('Slime (สไลม์)','Slime'))}</option><option value="custom" ${!slime?'selected':''}>${h(trText('กำหนดชื่อเอง','Custom name'))}</option></select>${CoinQuestIcons('chevron')}</div>
        <div class="cat-custom" ${slime?'hidden':''}><label for="cat-monster">${h(trText('ชื่อมอนสเตอร์ของคุณ','Your monster’s name'))}</label><div class="tr-input-row"><input id="cat-monster" maxlength="80" value="${h(monster)}" ${slime?'disabled':''} placeholder="${h(trText('เว้นว่างเพื่อใช้ชื่อหมวด','Leave blank to use the category name'))}"></div><p id="cat-monster-error" class="tr-field-error" role="alert" hidden></p></div>
      </div>
      <div class="cat-field cat-budget-field"><label for="cat-budget">${h(trText('วงเงินของหมวด (บาท)','Category budget (baht)'))}</label><div class="tr-input-row"><span class="tr-currency" aria-hidden="true">฿</span><input id="cat-budget" type="text" inputmode="decimal" required value="${h(fmtInput(cat?.budget ?? 3000))}" aria-describedby="cat-budget-help">${clear('cat-budget',trText('ล้างวงเงิน','Clear budget'))}</div><p class="cat-help" id="cat-budget-help">${h(trText('ตั้งวงเงิน 0 ได้ หากยังไม่จัดสรรงบให้หมวดนี้','Use 0 if you have not allocated a budget yet.'))}</p><p id="cat-budget-error" class="tr-field-error" role="alert" hidden></p></div>
    </div>
    <p class="tr-field-error" id="cat-save-error" role="alert" hidden></p>
    <div class="cat-actions">${cat ? `<button class="btn-danger cat-delete" type="button" ${S.categories.length<=1?'disabled aria-describedby="cat-delete-help"':''}>${CoinQuestIcons('trash')}${h(trText('ลบหมวด','Delete category'))}</button>` : ''}<button class="btn-ghost" type="button" data-close>${h(L.trCancel)}</button><button class="btn-primary" type="submit">${CoinQuestIcons('check')}${h(L.trSave)}</button></div>
    ${cat && S.categories.length<=1?`<p class="cat-help" id="cat-delete-help">${h(trText('ต้องเหลืออย่างน้อย 1 หมวด จึงไม่สามารถลบหมวดสุดท้ายได้','Keep at least one category. The last category cannot be deleted.'))}</p>`:''}
  </form><section class="cat-delete-confirm" hidden aria-labelledby="cat-delete-title"></section>`);
  modal.classList.add('category-dialog','treasury-paper');
  modal.dataset.categoryId = id;
  modal.querySelector('.modal-title').insertAdjacentHTML('beforebegin', CoinQuestIcons('category','cat-heading-icon'));
  modal.querySelector('.x').innerHTML = CoinQuestIcons('close');
  const palette = modal.querySelector('.cat-icons'), more = modal.querySelector('.cat-more');
  const expandIcons = expanded => { palette.classList.toggle('expanded',expanded);more.setAttribute('aria-expanded',String(expanded));more.setAttribute('aria-label',trText(expanded?'ย่อไอคอน':'ไอคอนเพิ่มเติม',expanded?'Fewer icons':'More icons')); };
  expandIcons(glyphs.findIndex(g=>g[0]===glyph) >= (matchMedia('(max-width:1023px)').matches?5:9));
  more.addEventListener('click',()=>expandIcons(more.getAttribute('aria-expanded')!=='true'));
  modal.querySelectorAll('[name="category-glyph"]').forEach(radio=>radio.addEventListener('change',()=>{document.getElementById('cat-glyph').value=radio.value;}));
  modal.querySelectorAll('[data-cat-clear]').forEach(button=>{
    const input=document.getElementById(button.dataset.catClear);button.disabled=!input.value;
    button.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();});
    input.addEventListener('input',()=>{button.disabled=!input.value;});
  });
  for(const field of ['cat-name','cat-monster','cat-budget']) {
    const input=document.getElementById(field);
    input.addEventListener('blur',()=>validateCategoryField(field));
    input.addEventListener('input',()=>{
      if(field==='cat-budget') PointyLogic.formatNumberInputElement(input);
      document.getElementById('cat-save-error').hidden=true;
      if(input.dataset.validated) validateCategoryField(field);
      if(field==='cat-monster') updateCategoryMonster();
    });
  }
  document.getElementById('cat-budget').addEventListener('beforeinput',e=>{if(e.inputType==='insertText'&&e.data?.length===1&&/[^\d.,]/.test(e.data))e.preventDefault();});
  document.getElementById('cat-monster-type').addEventListener('change',()=>{updateCategoryMonster();if(document.getElementById('cat-monster-type').value==='custom')document.getElementById('cat-monster').focus();});
  modal.querySelector('form').addEventListener('submit',e=>{e.preventDefault();saveCategory(id, starter);});
  modal.querySelector('.cat-delete')?.addEventListener('click',()=>confirmCategoryDeletion(id));
  updateCategoryMonster();
  document.getElementById('cat-name').focus();
}
function updateCategoryMonster() {
  const slime = document.getElementById('cat-monster-type').value === 'slime';
  const input = document.getElementById('cat-monster');
  input.disabled = slime;
  if (slime) {
    input.setCustomValidity('');input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
    document.getElementById('cat-monster-error').hidden = true;
  }
  modal.querySelector('.cat-custom').hidden = slime;
  modal.querySelector('#cat-preview-name').textContent = slime ? 'Slime' : input.value.trim() || trText('มอนสเตอร์ของคุณ','Your monster');
  const source = `/assets/treasury-reference/${slime?'slime':'forecast'}.webp`;
  modal.querySelectorAll('.cat-preview img, .cat-monster-select img').forEach(img=>{img.src=source;});
}
function validateCategoryField(id) {
  const input = document.getElementById(id), error = document.getElementById(id+'-error');
  if (!input || input.disabled) return '';
  input.dataset.validated = 'true';
  try {
    const value = id==='cat-budget' ? PointyLogic.validateNumber(input.value,{label:trText('วงเงิน','Budget')}) : PointyLogic.validateText(input.value,{label:trText('ชื่อ','Name'),max:80,optional:id==='cat-monster'});
    input.setAttribute('aria-invalid','false');input.setCustomValidity('');error.hidden=true;error.textContent='';
    if(id==='cat-budget')input.setAttribute('aria-describedby','cat-budget-help');else input.removeAttribute('aria-describedby');
    return value;
  } catch(issue) {
    const message=issue.message.split(' / ')[lang()==='th'?0:1]||issue.message;
    error.textContent=message;error.hidden=false;input.setCustomValidity(message);input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',(id==='cat-budget'?'cat-budget-help ':'')+error.id);
    return null;
  }
}
function categorySaveError(message) {
  const feedback=modal.querySelector('.cat-delete-confirm:not([hidden]) .tr-field-error') || document.getElementById('cat-save-error');
  feedback.textContent=message;feedback.hidden=false;
}
async function saveCategory(id = '', starter) {
  const name=validateCategoryField('cat-name'), budget=validateCategoryField('cat-budget'), customMonster=validateCategoryField('cat-monster');
  if([name,budget,customMonster].includes(null)){modal.querySelector('[aria-invalid="true"]')?.focus();return;}
  const cat=S.categories.find(c=>c.id===id);
  if(id&&!cat){categorySaveError(trText('หมวดนี้ถูกลบแล้ว กรุณาปิดและเปิดฟอร์มใหม่','This category was removed. Close and reopen the form.'));return;}
  const glyph=document.getElementById('cat-glyph').value;
  if(!CATEGORY_GLYPHS.some(g=>g[0]===glyph)&&glyph!==cat?.glyph){categorySaveError(trText('กรุณาเลือกไอคอนหมวด','Choose a category icon'));return;}
  const slime=document.getElementById('cat-monster-type').value==='slime';
  const monster=customMonster||name;
  let savedName = {th:name,en:name};
  if (cat && name === categoryText(cat.name)) {
    savedName = cat.name;
  } else if (starter && name === categoryText(starter)) {
    savedName = {th:starter.th,en:starter.en};
  }
  const data={name:savedName,glyph,budget,
    monster:slime?{th:'สไลม์',en:'Slime'}:cat&&customMonster===categoryText(cat.monster)?cat.monster:{th:monster,en:monster}};
  const isFirst = !S.categories.length;
  const savedId = id || truid();
  const next={...S,categories:id?S.categories.map(c=>c.id===id?{...c,...data}:c):[...S.categories,{id:savedId,...data}]};
  if(!await persistTreasuryEdit(next)){categorySaveError(trText('บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง ข้อมูลที่กรอกยังอยู่','Could not save. Your draft is still here; please try again.'));return;}
  if (isFirst) {
    categoryState.add(savedId);
    modalReturnFocus = {action:'expense', id:savedId};
  }
  sectionState.set('wards',true);categoryFilter='all';closeModal();render();toast(st().trLogged);
}
function confirmCategoryDeletion(id) {
  const cat=S.categories.find(c=>c.id===id), fallback=S.categories.find(c=>c.id!==id);
  if(!cat||!fallback)return;
  const expenses=S.expenses.filter(e=>e.catId===id).length,bills=S.bills.filter(b=>b.catId===id).length;
  const confirm=modal.querySelector('.cat-delete-confirm');
  confirm.innerHTML=`${CoinQuestIcons('warning')}<h3 id="cat-delete-title">${h(trText('ลบหมวด','Delete category'))} “${h(catName(cat))}”?</h3><p>${h(trText(`ย้าย ${expenses} รายจ่าย และ ${bills} บิล ไปที่ “${catName(fallback)}” โดยไม่ลบรายการหรือยอดเงิน`,`Move ${expenses} expenses and ${bills} bills to “${catName(fallback)}”. Entries and amounts will be kept.`))}</p><p class="tr-field-error" role="alert" hidden></p><div class="cat-actions"><button type="button" class="btn-ghost" data-keep-category>${h(trText('เก็บหมวดไว้','Keep category'))}</button><button type="button" class="btn-danger" data-confirm-delete>${CoinQuestIcons('trash')}${h(trText('ยืนยันลบหมวด','Confirm deletion'))}</button></div>`;
  modal.dataset.deleteFallback=fallback.id;
  modal.querySelector('.category-form').hidden=true;confirm.hidden=false;
  confirm.querySelector('[data-keep-category]').addEventListener('click',()=>{confirm.hidden=true;modal.querySelector('.category-form').hidden=false;modal.querySelector('.cat-delete').focus();});
  confirm.querySelector('[data-confirm-delete]').addEventListener('click',()=>deleteCategory(id));
  confirm.querySelector('[data-keep-category]').focus();
}
async function deleteCategory(id) {
  if(!modal?.classList.contains('category-dialog')||modal.querySelector('.cat-delete-confirm').hidden)return;
  const fallback=S.categories.find(c=>c.id===modal.dataset.deleteFallback&&c.id!==id);
  if(S.categories.length<=1||!fallback||!S.categories.some(c=>c.id===id)){categorySaveError(trText('หมวดมีการเปลี่ยนแปลง กรุณาปิดและเปิดฟอร์มใหม่','Categories have changed. Close and reopen the form.'));return;}
  const next={...S,categories:S.categories.filter(c=>c.id!==id),expenses:S.expenses.map(e=>e.catId===id?{...e,catId:fallback.id}:e),bills:S.bills.map(b=>b.catId===id?{...b,catId:fallback.id}:b)};
  if(!await persistTreasuryEdit(next)){categorySaveError(trText('ลบหมวดไม่สำเร็จ กรุณาลองอีกครั้ง','Could not delete the category. Please try again.'));return;}
  modalReturnFocus={action:'category',id:''};closeModal();render();toast(trText('ลบหมวดและย้ายรายการแล้ว','Category deleted; entries moved'));
}
function openBillForm(id = '') {
  if (!S.categories.length) { toast(trText('เพิ่มหมวดงบประมาณก่อนสร้างบิล','Add a budget category before creating a bill')); openCategoryForm(); return; }
  const L = st();
  const bill = S.bills.find(b => b.id === id);
  const glyphs = ['📜', '🏠', '⚡', '📶', '📺', '🏋️', '🚗', '💳', '💧'];
  mountModal(bill ? L.trBills : L.trAddBill, `<div class="form-grid">
    <label class="field">Icon<select id="bill-glyph">${glyphs.map(g => `<option value="${h(g)}" ${bill?.glyph === g ? 'selected' : ''}>${h(g)}</option>`).join('')}</select></label>
    <label class="field">${h(L.trBillName)}<input id="bill-name" maxlength="80" value="${h(bill?.name?.[lang()] || bill?.name?.en || '')}"></label>
    <div class="form-grid two"><label class="field">${h(L.trAmount)}<input id="bill-amount" type="text" inputmode="decimal" value="${h(fmtInput(bill?.amount || 0))}" oninput="PointyLogic.formatNumberInputElement(this)"></label><label class="field">${h(L.trDueDay)}<input id="bill-due" type="number" min="1" max="31" value="${h(bill?.dueDay || 1)}"></label></div>
    <label class="field">${h(L.trCategory)}<select id="bill-cat">${S.categories.map(c => `<option value="${h(c.id)}" ${bill?.catId === c.id ? 'selected' : ''}>${h(c.glyph)} ${h(c.name?.[lang()] || c.name?.en || c.name)}</option>`).join('')}</select></label>
    <div class="ward-actions">${bill ? `<button class="btn-danger" onclick="deleteBill('${h(bill.id)}')">${h(L.trDelete)}</button>` : ''}<button class="btn-primary" onclick="saveBill('${h(bill?.id || '')}')">${h(L.trSave)}</button></div>
  </div>`);
}
async function saveBill(id = '') {
  let data;
  try {
    const name = PointyLogic.readField('bill-name', { type: 'text', label: 'ชื่อบิล', max: 80 });
    const catId = document.getElementById('bill-cat').value;
    if (!S.categories.some(c => c.id === catId)) throw new Error('เลือกหมวดของบิล / Choose a category');
    data = { name: { th: name, en: name }, amount: PointyLogic.readField('bill-amount', { label: 'ยอดบิล', min: .01 }), dueDay: PointyLogic.readField('bill-due', { label: 'วันครบกำหนด', min: 1, max: 31, decimals: 0 }), catId, glyph: document.getElementById('bill-glyph').value };
  } catch (error) { toast(error.message); return; }
  const bills = id ? S.bills.map(b => b.id === id ? { ...b, ...data } : b) : [...S.bills, { id: truid(), ...data }];
  if (!await saveTreasuryChange({ ...S, bills })) return;
  sectionState.set('bills',true);
  closeModal(); render();
}
async function deleteBill(id) {
  if (!await saveTreasuryChange({ ...S, bills: S.bills.filter(b => b.id !== id) })) return;
  closeModal(); render();
}
async function payBill(id) {
  const bill = S.bills.find(b => b.id === id);
  if (!bill || bill.archived || billPaidThisMonth(S, id)) return;
  try {
    PointyLogic.validateNumber(bill.amount, { label: 'ยอดบิล', min: .01 });
    PointyLogic.validateNumber(bill.dueDay, { label: 'วันครบกำหนด', min: 1, max: 31, decimals: 0 });
    if (!S.categories.some(c => c.id === bill.catId)) throw new Error('แก้ไขหมวดของบิลก่อน / Edit the bill category first');
  } catch (error) { toast(error.message); return; }
  const due = billDueStatus(bill);
  const onTime = !due?.overdue;
  const expenses = [...S.expenses, { id: truid(), catId: bill.catId, billId: bill.id, amount: bill.amount, note: bill.name?.[lang()] || bill.name?.en || '', date: localToday(), onTime }];
  const stats = { ...S.stats, logged: (S.stats?.logged || 0) + 1, onTime: (S.stats?.onTime || 0) + (onTime ? 1 : 0) };
  if (!await saveTreasuryChange({ ...S, expenses, stats })) return;
  toast(st().trPaid); render();
}
async function closeMonth() {
  if (!confirm(st().trCloseConfirm)) return;
  const spent = totalSpent(S);
  const won = spent <= Number(S.income || 0);
  if (!await saveTreasuryChange(PointyLogic.treasuryClose(S))) return;
  toast(won ? st().trWon : st().trLost); render();
}
async function resetTreasury() {
  if (!confirm(st().trResetConfirm)) return;
  if (!await saveTreasuryChange(blankTreasury())) return;
  viewedMonth = null;
  categoryFilter = 'all';
  render();
}

window.billDueStatus = billDueStatus;
document.getElementById('app').addEventListener('click', async event => {
  const button = event.target.closest('[data-restore-bill]');
  if (!button) return;
  const bills = S.bills.map(b => b.id === button.dataset.restoreBill ? { ...b, archived: false } : b);
  if (await saveTreasuryChange({ ...S, bills })) render();
});
window.treasuryXp = treasuryXp;
document.getElementById('app').addEventListener('change', event => {
  if (event.target.id === 'treasury-month') showMonth(event.target.value);
});
document.getElementById('app').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.monthStep) return stepMonth(Number(button.dataset.monthStep));
  if (button.dataset.month) return showMonth(button.dataset.month);
  if (button.dataset.filter) {
    categoryFilter = button.dataset.filter; render();
    document.querySelector('[data-filter="'+categoryFilter+'"]')?.focus();
    return;
  }
  const id = button.dataset.id || '';
  switch (button.dataset.action) {
    case 'income': editIncome(); break;
    case 'expense': openExpenseForm(id); break;
    case 'category': openCategoryForm(id, button.dataset.starter); break;
    case 'guide': openBudgetGuide(); break;
    case 'bill': openBillForm(id); break;
    case 'pay': payBill(id); break;
    case 'close-month': closeMonth(); break;
    case 'reset': resetTreasury(); break;
    case 'current': showMonth(S.month); break;
  }
});
window.projectMonth = projectMonth;
window.monthKey = monthKey;
window.totalSpent = totalSpent;
window.catSpent = catSpent;
window.setTheme = setTheme;
for (const breakpoint of [600,1024,1100]) matchMedia('(min-width: '+breakpoint+'px)').addEventListener('change',()=>render());

setTheme(currentGlobalTheme('tavern'));
render();
window.PointyModuleCloud?.register({ field: 'treasury', empty: blankTreasury, apply: value => { S = normalizeTreasury(value); render(); } });
