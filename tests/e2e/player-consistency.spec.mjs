import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { testDragons } from './helpers/debt-fixture.mjs';

const routes = [
  ['home', '/?test=1', '.home-hero', 'tavern-banner.webp', 'tavern-mobile.webp'],
  ['split-entry', '/trip/?test=1', '.be-hero', 'village-dusk.webp'],
  ['split-board', '/trip/?id=9001&test=1', '.board-banner', 'village-dusk.webp'],
  ['debt', '/debt/?test=1', '.debt-hero', 'valley-dragon.webp'],
  ['treasury', '/treasury/?test=1', '.treasury-hero', 'castle-banner.webp', 'castle-banner-mobile.webp'],
  ['price', '/?view=compare&test=1', '.arena-hero', 'market-banner.webp', 'market-banner-mobile.webp'],
  ['character', '/character/?id=1111&test=1', '.banner', 'forest-valley.webp'],
];
const viewports = [
  { width: 1440, frame: 1192, banner: 260, variants: { 'split-board': 230, treasury: 270, character: 266 } },
  { width: 768, frame: 736, banner: 220, variants: { 'split-board': 194, treasury: 249, price: 228, character: 210 } },
  { width: 390, frame: 366, banner: 234, variants: { 'split-board': 190, treasury: 197 } },
];
const compactGames = new Set(['split-board', 'treasury', 'price']);
async function fixture(page) {
  await page.addInitScript(dragons => {
    if (sessionStorage.getItem('consistency-fixture')) return;
    sessionStorage.setItem('consistency-fixture', '1');
    const hero = { id:'1111', name:'Mali', class:'ranger', gender:'female', xp:1500, ownerUid:'consistency-qa' };
    localStorage.setItem('lang','th'); localStorage.setItem('pointy_theme','tavern');
    localStorage.setItem('pointy_auth_v1',JSON.stringify({uid:'consistency-qa',userId:'1111',username:'design.demo',name:'Mali',character:hero}));
    localStorage.setItem('pointy_character_registry_v1',JSON.stringify({'1111':hero}));
    localStorage.setItem('pointy_profile_v1',JSON.stringify({streak:7,bestStreak:12,tourSeen:true,lastVisit:new Date().toISOString().slice(0,10)}));
    localStorage.setItem('pointy_test_debt_v1', JSON.stringify({ dragons }));
    sessionStorage.setItem('pointy_test_trip_9001',JSON.stringify({tripName:'TEST เชียงใหม่',participants:['Mali'],characterIds:{Mali:'1111'},heroClasses:{Mali:'ranger'},heroGenders:{Mali:'female'},expenses:[],admin:{characterId:'1111',adminName:'Mali'},access:{ownerUids:['consistency-qa'],memberUids:['consistency-qa']}}));
  }, testDragons);
}

for (const { width, frame, banner, variants } of viewports) test(`Shared player shell and module families at ${width}px`, async ({page}) => {
  test.setTimeout(90_000);
  await fixture(page);
  await page.setViewportSize({width,height:width===390?844:1000});
  const before = process.env.CQ_CONSISTENCY_BEFORE === '1';
  const dir = path.resolve(process.env.POINTY_QA_DIR || 'docs/player-design-system-2026-10-13/qa');
  await fs.mkdir(dir,{recursive:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const metrics=[];
  for (const [name,url,hero,art,mobileArt] of routes) {
    await page.goto(url);
    await expect(page.locator(hero)).toBeVisible();
    await expect(page.locator('[data-first-load]')).toHaveCount(0);
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow').toBeTruthy();
    if (!before) {
      await expect(page.locator('cq-player-header .cq-brand')).toHaveText('Coin Quest Ledger');
      await expect(page.locator('.cq-nav a')).toHaveCount(5);
      await expect(page.locator('cq-footer:visible .cq-footer strong')).toHaveText('Coin Quest Ledger');
      const scenic = page.locator(name === 'split-board' ? '.board-banner-art' : hero);
      const background = await scenic.evaluate(el => getComputedStyle(el).backgroundImage);
      expect(background, name + ' artwork').toContain(width === 390 && mobileArt ? mobileArt : art);
      const header = await page.locator('.topbar').boundingBox();
      expect(header.y,name+' header starts at viewport top').toBe(0);
      const bounds = await scenic.boundingBox();
      const fullBleed = width === 390 && compactGames.has(name);
      expect(Math.abs(bounds.width - (fullBleed ? width : frame)), name + ' scenic width').toBeLessThanOrEqual(2);
      expect(Math.abs(bounds.x + bounds.width / 2 - width / 2), name + ' scenic center').toBeLessThanOrEqual(1);
      const minimum = variants[name] ?? banner;
      expect(bounds.height, name + ' scenic height').toBeGreaterThanOrEqual(minimum - 1);
      expect(bounds.height, name + ' scenic height').toBeLessThanOrEqual(minimum + 36);

      const compactMenu = width === 390 || (width === 768 && compactGames.has(name));
      metrics.push({ name, headerHeight: header.height, compactMenu, hero: bounds });
      if (compactMenu) {
        await expect(page.locator('.cq-nav')).toBeHidden();
        await page.locator('.tb-burger').click();
        await expect(page.getByRole('dialog',{name:'Coin Quest Ledger'})).toBeVisible();
        await expect(page.locator('[data-mm-tab]')).toHaveCount(5);
        await page.keyboard.press('Escape');
        await expect(page.locator('.tb-burger')).toBeFocused();
      } else {
        await expect(page.locator('.cq-nav')).toBeVisible();
        await expect(page.locator('.tb-burger')).toBeHidden();
      }
    }
    await page.screenshot({path:path.join(dir,`${before?'before':'after'}-${name}-${width}.png`),fullPage:true});
  }
  if (!before) {
    await fs.writeFile(path.join(dir,`metrics-${width}.json`),JSON.stringify(metrics,null,2));
    for (const compactMenu of [true, false]) {
      const heights = metrics.filter(m => m.compactMenu === compactMenu).map(m => m.headerHeight);
      expect(new Set(heights).size, 'shared header height for the same navigation layout').toBeLessThanOrEqual(1);
    }
    if (width === 768) {
      const compact = metrics.find(m => m.compactMenu);
      const standard = metrics.find(m => !m.compactMenu);
      expect(compact.headerHeight, 'single-row tablet header').toBeLessThan(standard.headerHeight);
    }
  }
  expect(errors).toEqual([]);
});

test('Public profile uses shared menu without borrowing account actions', async ({page}) => {
  await fixture(page); await page.setViewportSize({width:390,height:844});
  await page.goto('/character/?id=1111&test=1');
  await expect(page.locator('.banner-name')).toHaveText('Mali');
  await expect(page.locator('.cq-nav [aria-current]')).toHaveCount(0);
  await page.locator('.tb-burger').click();
  await expect(page.locator('[data-mm-action]')).toHaveCount(0);
  await page.locator('[data-mm-theme="dungeon"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dungeon');
  await page.locator('[data-mm-lang="en"]').click();
  await expect(page.locator('#account')).toContainText('Account information');
  await expect(page.locator('.cq-footer')).toContainText('Every expense');
  await expect(page.locator('[data-mm-lang="en"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.tb-burger')).toBeFocused();
  await page.locator('.tb-burger').click();
  await page.locator('[data-mm-tab="compare"]').click();
  await expect(page).toHaveURL(/view=compare&test=1/);
  await expect(page.locator('#compare-view')).toBeVisible();
  await expect(page.locator('.mtabbar [aria-current="page"]')).toHaveAttribute('data-mtab','compare');
  await page.goto('/character/?test=1');
  await expect(page.locator('.search-card')).toBeVisible();
  await expect(page.locator('cq-footer')).toBeVisible();
  await expect(page.locator('.cq-nav a')).toHaveCount(5);
});
