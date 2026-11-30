import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const evidence = process.env.POINTY_QA_DIR || 'docs/debt-dragon-redesign-2026-10-13/qa';
const dragons = [
  { id: 'd1', name: 'บัตรเครดิตทดสอบ', type: 'card', original: 72000, balance: 58000, apr: 22, payment: 3000, interestMode: 'compound', payMode: 'monthly' },
  { id: 'd2', name: 'สินเชื่อรถยนต์ทดสอบ', type: 'autoloan', original: 540000, balance: 312000, apr: 3.5, payment: 9600, interestMode: 'simple', payMode: 'monthly' },
  { id: 'd3', name: 'เงินกู้เรียนทดสอบ', type: 'student', original: 180000, balance: 124000, apr: 1, payment: 2000, interestMode: 'compound', payMode: 'monthly' },
  { id: 'd4', name: 'ยืมเพื่อนทดสอบ', type: 'other', original: 8000, balance: 8000, apr: 0, payment: 0, interestMode: 'compound', payMode: 'adhoc' }
];
async function fixture(page, { empty = false } = {}) {
  await page.clock.setFixedTime(new Date('2026-06-14T12:00:00+07:00'));
  await page.addInitScript(dragons => {
    if (sessionStorage.getItem('debt-design-fixture')) return;
    sessionStorage.setItem('debt-design-fixture', '1');
    localStorage.setItem('lang', 'th');
    localStorage.setItem('pointy_theme', 'tavern');
    localStorage.setItem('pointy_debt_settings_v1', JSON.stringify({ theme: 'tavern', sound: false, animations: false, battlefx: 'minimal', strategy: 'avalanche' }));
    localStorage.setItem('pointy_profile_v1', JSON.stringify({ tourSeen: true }));
    localStorage.setItem('pointy_test_debt_v1', JSON.stringify({ dragons }));
  }, empty ? [] : dragons);
  await page.goto('/debt/?test=1');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('.dragon-card[data-dragon-id]')).toHaveCount(empty ? 0 : 4);
  await page.evaluate(() => document.fonts.ready);
}
async function noOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
}

for (const width of [1440, 390]) test(`new transparent dragon set covers all seven debt types at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await fixture(page);
  await page.locator('.add-dragon').click();
  const types = ['card', 'autoloan', 'student', 'mortgage', 'medical', 'tax', 'other'];
  await expect(page.locator('.df-type')).toHaveCount(types.length);
  for (const type of types) {
    const option = page.locator(`.df-type[data-dragon-type="${type}"]`);
    const image = option.locator('.dragon-png');
    await expect(image).toHaveAttribute('src', `/assets/debt-dragons/${type}.webp`);
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth === 1254 && img.naturalHeight === 1254)).toBe(true);
    await option.click();
    await expect(option).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#new-type')).toHaveValue(type);
  }
  await expect(page.locator('.dragon-png[src$=".png"]')).toHaveCount(0);
  await noOverflow(page);
  fs.mkdirSync(evidence, { recursive: true });
  await page.screenshot({ path: `${evidence}/dragon-types-${width}.png`, fullPage: true });
});

for (const width of [1440, 768, 390]) {
  test(`Debt visual ${width}`, async ({ page }) => {
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await fixture(page); await noOverflow(page);
    expect(await page.locator('#app img').evaluateAll(imgs => imgs.every(img => img.complete && img.naturalWidth > 0))).toBeTruthy();
    fs.mkdirSync(evidence, { recursive: true });
    await page.screenshot({ path: `${evidence}/${process.env.DEBT_CAPTURE_BEFORE ? 'before' : 'after'}-${width}.png`, fullPage: true });
    if (!process.env.DEBT_CAPTURE_BEFORE && width === 390) {
      await page.screenshot({ path: `${evidence}/mobile-top.png` });
      await page.locator('.cq-footer').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${evidence}/mobile-bottom.png` });
      await page.evaluate(() => scrollTo(0, 0));
    }
    if (!process.env.DEBT_CAPTURE_BEFORE) {
      if (width === 390) expect(await page.locator('#debt-finance').getAttribute('open')).toBeNull();
      const appWidth = await page.locator('#app').evaluate(el => el.getBoundingClientRect().width);
      expect(appWidth).toBeLessThanOrEqual(1240);
      await page.locator('[data-profile-hub="theme"]').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dungeon');
      await page.locator(width === 390 ? '.cq-lang-compact' : '.lang-btn[data-lang="en"]').click();
      await expect(page.locator('.lair-panel h2')).toContainText('My dragons');
      await noOverflow(page);
      await page.screenshot({ path: `${evidence}/dark-en-${width}.png`, fullPage: true });
    }
    expect(errors).toEqual([]);
  });
}

for (const width of [1440, 390]) {
  test(`Debt create, validate, edit, pay and reload at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 }); await fixture(page);
    await page.locator('.add-dragon').click();
    await expect(page.locator('#new-name')).toBeFocused();
    await page.locator('.df-actions .btn-primary').click();
    await expect(page.locator('#new-balance')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#new-balance').fill('1000');
    await page.locator('#new-original').fill('1000');
    await page.locator('.df-actions .btn-primary').click();
    await expect(page.locator('#new-name')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#new-name').fill('TEST ค่าเรียนมังกร');
    await page.locator('#new-apr').fill('0');
    await page.locator('#new-payment').fill('200');
    await page.locator('#new-dueDay').fill('32');
    await page.locator('.df-actions .btn-primary').click();
    await expect(page.locator('#new-dueDay')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#new-dueDay').fill('20');
    // A rerender must not discard a draft.
    await page.locator(width === 390 ? '.cq-lang-compact' : '.lang-btn[data-lang="en"]').click();
    await expect(page.locator('#new-name')).toHaveValue('TEST ค่าเรียนมังกร');
    await expect(page.locator('#new-balance')).toHaveValue('1,000');
    await page.locator(width === 390 ? '.cq-lang-compact' : '.lang-btn[data-lang="th"]').click();
    await page.locator('.df-actions .btn-primary').click();
    await expect(page.locator('.dragon-card')).toHaveCount(5);
    const card = page.locator('.dragon-card').filter({ has: page.locator('.dc-name', { hasText: 'TEST ค่าเรียนมังกร' }) });
    await card.locator('.dc-summary').click();
    await card.locator('.dc-edit').click();
    await card.locator('[id$="-name"]').fill('TEST ค่าเรียนใหม่');
    await card.locator('.df-actions .btn-primary').click();
    const edited = page.locator('.dragon-card').filter({ has: page.locator('.dc-name', { hasText: 'TEST ค่าเรียนใหม่' }) });
    await edited.getByRole('button', { name: 'บันทึกการจ่าย', exact: true }).filter({ visible: true }).click();
    const amount = edited.locator('[id^="strike-amt-"]');
    await amount.fill('0');
    await edited.locator('.dc-strike-form .btn-danger').click();
    await expect(amount).toHaveAttribute('aria-invalid', 'true');
    await amount.fill('250');
    await edited.locator('[id^="strike-date-"]').fill('2026-06-15');
    await edited.locator('.dc-strike-form .btn-danger').click();
    await expect(edited.locator('[id^="strike-date-"]')).toHaveAttribute('aria-invalid', 'true');
    await edited.locator('[id^="strike-date-"]').fill('2026-06-14');
    await noOverflow(page);
    await edited.screenshot({ path: `${evidence}/payment-${width}.png` });
    await edited.locator('.dc-strike-form .btn-danger').click();
    await expect(edited.locator('.dc-bal')).toHaveText('฿750');
    await expect(edited.locator('.dc-log-row')).toContainText('250');
    await page.reload();
    await expect(page.locator('.dc-name', { hasText: 'TEST ค่าเรียนใหม่' })).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pointy_test_debt_v1')));
    const debt = saved.dragons.find(d => String(d.name).includes('TEST'));
    expect(debt.balance).toBe(750); expect(debt.log[0].amount).toBe(250);
    await noOverflow(page);
  });
}

test('Debt filters, completed debt, search, sorting and keyboard disclosure', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await fixture(page);
  const friend = page.locator('[data-dragon-id="d4"]');
  await friend.locator('.dc-summary').focus(); await page.keyboard.press('Enter');
  await expect(friend.locator('.dc-detail')).toBeVisible();
  await friend.locator('.dc-mobile-pay').click();
  await friend.locator('[id^="strike-amt-"]').fill('8000');
  await friend.locator('.dc-strike-form .btn-danger').click();
  await expect(friend).toHaveClass(/slain/);
  await expect(friend.locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow', '100');
  await page.locator('.debt-filter-tools > summary').click();
  await page.locator('[data-debt-filter="paid"]').click();
  await expect(page.locator('.dragon-card:visible')).toHaveCount(1);
  await page.locator('[data-debt-filter="active"]').click();
  await expect(page.locator('.dragon-card:visible')).toHaveCount(3);
  await page.locator('#debt-query').fill('หาไม่เจอ');
  await expect(page.locator('.debt-no-results')).toBeVisible();
  await page.locator('.debt-no-results button').click();
  await expect(page.locator('.dragon-card:visible')).toHaveCount(4);
  await page.locator('#debt-sort').selectOption('balance');
  await expect(page.locator('.dragon-card:visible').first()).toHaveAttribute('data-dragon-id', 'd2');
  // Battle-effect cleanup refreshes the page after payment. Keep the user's tools open.
  await page.evaluate(() => renderAll(false));
  await expect(page.locator('.debt-filter-tools')).toHaveAttribute('open', '');
  await page.locator('#debt-sort').selectOption('apr');
  await expect(page.locator('.dragon-card:visible').first()).toHaveAttribute('data-dragon-id', 'd1');
  await page.locator('.debt-filter-tools > summary').click();
  await friend.locator('.dc-summary').click();
  await page.screenshot({ path: `${evidence}/paid-mobile.png`, fullPage: true });
  await page.reload();
  await expect(friend).toHaveClass(/slain/);
  await expect(page.locator('.hoard-stat').nth(1).locator('.hs-val')).toHaveText('3');
});

test('Debt narrow layout, archived restore, settings keyboard and empty state', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 }); await fixture(page);
  await page.evaluate(() => {
    const value = JSON.parse(localStorage.getItem('pointy_test_debt_v1'));
    value.dragons[0].archived = true;
    value.dragons[1].name = 'TEST ชื่อหนี้ที่ยาวมากเพื่อทดสอบการตัดบรรทัดและปุ่มบนหน้าจอเล็ก';
    localStorage.setItem('pointy_test_debt_v1', JSON.stringify(value));
  });
  await page.reload(); await noOverflow(page);
  await page.locator('.debt-filter-tools > summary').click();
  await page.locator('[data-debt-filter="archived"]').click();
  const archived = page.locator('[data-dragon-id="d1"]');
  await archived.locator('.dc-summary').click();
  await archived.locator('.dc-mobile-restore').click();
  await expect(archived).toBeHidden();
  await page.locator('.debt-view-all').click();
  await expect(archived).toBeVisible();
  await page.getByRole('button', { name: 'ตั้งค่าเกม', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('.picker-close')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('.picker .settings-row').last().getByRole('button').last()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.debt-settings')).toBeFocused();
  await page.locator('#debt-manage > summary').click();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#debt-manage .dc-remove').click();
  await expect(page.locator('.dragon-card')).toHaveCount(0);
  await expect(page.locator('.debt-empty')).toBeVisible();
  await expect(page.locator('.debt-filter-tools, .hoard-bar')).toHaveCount(0);
  await expect(page.locator('.add-dragon')).toBeFocused();
  await noOverflow(page);
  await page.locator('.add-dragon').click();
  await expect(page.locator('#new-name')).toBeFocused();
});

test('First debt switches to the dashboard after saving and keeps the draft on retry', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await fixture(page, { empty: true });
  const firstDebt = page.getByRole('button', { name: 'บันทึกหนี้ก้อนแรก' });
  await expect(firstDebt).toBeVisible();
  expect((await firstDebt.boundingBox()).height).toBeGreaterThanOrEqual(48);
  await expect(page.locator('.debt-guide li')).toHaveCount(3);
  await expect(page.locator('#debt-slayer').getByRole('progressbar')).toHaveAttribute('aria-valuemax', '300');
  await page.locator('#debt-slayer > summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#debt-slayer')).not.toHaveAttribute('open');

  const menu = page.getByRole('button', { name: 'เมนู', exact: true });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-mm-tab="debt"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-mm-action="profile"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();

  await firstDebt.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#new-name')).toBeFocused();
  await page.locator('.debt-add-panel .df-actions .btn-ghost').click();
  await expect(firstDebt).toBeFocused();
  await firstDebt.press('Enter');

  const save = page.locator('.debt-add-panel .df-actions .btn-primary');
  await save.click();
  await expect(page.locator('#new-balance')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('.df-type[data-dragon-type="other"]').click();
  await page.locator('#new-name').fill('TEST หนี้ก้อนแรก');
  await page.locator('#new-balance').fill('1500');
  await page.evaluate(() => {
    const set = Storage.prototype.setItem;
    let failFirstSave = true;
    Storage.prototype.setItem = function (key, value) {
      if (failFirstSave && key === 'pointy_test_debt_v1') {
        failFirstSave = false;
        throw new DOMException('Simulated storage quota', 'QuotaExceededError');
      }
      return set.call(this, key, value);
    };
  });
  await save.click();
  await expect(page.locator('#toast')).toContainText('ยังบันทึกไม่ได้');
  await expect(page.locator('#new-name')).toHaveValue('TEST หนี้ก้อนแรก');
  await expect(page.locator('#new-balance')).toHaveValue('1,500');
  await expect(page.locator('.hoard-bar')).toHaveCount(0);
  await expect(save).toBeFocused();
  await save.press('Enter');
  await expect(page.locator('#debt-lair-title')).toBeFocused();
  await expect(page.locator('.debt-empty, .debt-add-panel')).toHaveCount(0);
  await expect(page.locator('.dragon-card .dc-name')).toHaveText('TEST หนี้ก้อนแรก');
  await page.reload();
  await expect(page.locator('.dragon-card .dc-name')).toHaveText('TEST หนี้ก้อนแรก');

  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('pointy_test_debt_v1'));
    saved.dragons[0].archived = true;
    localStorage.setItem('pointy_test_debt_v1', JSON.stringify(saved));
  });
  await page.reload();
  await expect(page.locator('.debt-empty')).toHaveCount(0);
  await expect(page.locator('.hoard-bar, .debt-no-results')).toHaveCount(2);
  await expect(page.locator('.debt-no-results')).toBeVisible();
});
