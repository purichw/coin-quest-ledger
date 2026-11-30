import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

const qa = path.resolve(process.env.POINTY_QA_DIR || 'docs/loading-readiness-2026-10-14/qa');
const origin = 'http://127.0.0.1:4569';
const routes = ['/', '/?view=compare', '/trip/', '/trip/?id=9900', '/debt/', '/treasury/', '/character/', '/admin/', '/about/', '/privacy/', '/terms/'];
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>';

// A real browser load event is held by a network response. Production code and
// styles run unchanged: no fake percentage API, forced classes, or Firebase.
async function fixture(page, { english = true, blockedStorage = false, missingArt = false, externalFonts = true } = {}) {
  await page.addInitScript(({ english, blockedStorage }) => {
    localStorage.setItem('lang', english ? 'en' : 'th');
    if (blockedStorage) Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('Storage unavailable'); } });
  }, { english, blockedStorage });
  let pending;
  await page.route('**/__loading-hold.svg', route => new Promise(resolve => { pending = { route, resolve }; }));
  if (missingArt) await page.route('**/assets/loading-reference/night-quest.webp', route => route.abort());
  await page.route('**/__loading-fixture', async route => {
    await route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="${english ? 'en' : 'th'}"><head>
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
      <script src="/shared/first-load.js"></script>
      ${externalFonts ? '<link href="https://fonts.googleapis.com/css2?family=Mitr:wght@400;500;600;700&family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Chakra+Petch:wght@500;600;700&display=swap" rel="stylesheet">' : ''}
      <link rel="stylesheet" href="/shared/first-load.css"></head><body>
      <script>CoinQuestLoading.start()</script>
      <main><h1>Loading fixture</h1><button id="ready-button">Ready to play</button><output></output>
      <img src="/assets/home-reference/crest.webp" width="20" height="20" alt="">
      <img src="/__loading-hold.svg" alt="" width="1" height="1"></main>
      <script>document.querySelector('#ready-button').onclick = () => document.querySelector('output').textContent = 'Playable';</script>
      </body></html>` });
  });
  await page.goto('/__loading-fixture', { waitUntil: 'domcontentloaded' });
  return async (fail = false) => {
    await expect.poll(() => Boolean(pending)).toBe(true);
    const { route, resolve } = pending;
    pending = undefined;
    if (fail) await route.abort();
    else await route.fulfill({ contentType: 'image/svg+xml', body: svg });
    resolve();
  };
}

function progressValue(page) {
  return page.getByRole('progressbar').getAttribute('aria-valuenow').then(Number);
}

function recordTiming(context) {
  return context.addInitScript(() => {
    const timing = window.qaLoadingTiming = {};
    new MutationObserver(() => {
      const bar = document.querySelector('[data-first-load] [role="progressbar"]');
      if (!bar) return;
      timing.started ??= performance.now();
      if (bar.getAttribute('aria-valuenow') === '100') timing.finished ??= performance.now();
    }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-valuenow'] });
  });
}

async function expectFullDuration(page) {
  await expect(page.getByRole('progressbar')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.qaLoadingTiming.finished ?? 0)).toBeGreaterThan(0);
  const timing = await page.evaluate(() => window.qaLoadingTiming);
  expect(timing.finished - timing.started).toBeGreaterThanOrEqual(3000);
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
}

async function capture(page, testInfo, name) {
  const output = testInfo.outputPath(name);
  await page.screenshot({ path: output, animations: 'disabled' });
  await fs.mkdir(qa, { recursive: true });
  await fs.copyFile(output, path.join(qa, name));
}

for (const width of [1440, 768, 390]) test(`loading scene and progress at ${width}px`, async ({ page }, testInfo) => {
  await page.setViewportSize({ width, height: width === 768 ? 1024 : width === 390 ? 844 : 900 });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const release = await fixture(page);
  const overlay = page.locator('[data-first-load]');
  await expect(overlay).toBeVisible();
  await expect.poll(() => progressValue(page)).toBeGreaterThan(30);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.locator('.first-load-scene').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.locator('.first-load-tip')).toBeVisible({ visible: width >= 1024 });
  expect(await overlay.evaluate(el => el.scrollWidth <= innerWidth && el.scrollHeight <= innerHeight)).toBe(true);
  const filled = await page.locator('.first-load-track').evaluate(el => {
    const track = el.clientWidth - 2 * parseFloat(getComputedStyle(el).paddingLeft);
    return Math.round(el.firstElementChild.getBoundingClientRect().width / track * 100);
  });
  expect(filled).toBeGreaterThan(0);
  expect(filled).toBeLessThan(100);
  await capture(page, testInfo, `loading-${width}.png`);
  await expect(page.locator('.first-load-tip button')).toHaveCount(0);
  await overlay.press('Shift+Tab');
  await expect(overlay).toBeFocused();
  await overlay.press('Tab');
  expect(await overlay.evaluate(el => el.contains(document.activeElement))).toBe(true);
  // Progress must not reach 100% just because time passed while an image is pending.
  expect(await progressValue(page)).toBeLessThan(100);
  await release();
  await expect(overlay).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/first-load-(boot|open)/);
  await page.getByRole('button', { name: 'Ready to play' }).click();
  await expect(page.locator('output')).toHaveText('Playable');
  expect(errors).toEqual([]);
});

test('page entries randomize tips without immediate repeats', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const release = await fixture(page, { externalFonts: false });
  const tips = [];
  for (let visit = 0; visit < 3; visit++) {
    if (visit) await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-first-load-tip]')).toBeVisible();
    tips.push(await page.locator('[data-first-load-tip]').textContent());
    await release();
    await expect(page.locator('[data-first-load]')).toHaveCount(0);
  }
  for (let visit = 1; visit < tips.length; visit++) expect(tips[visit]).not.toBe(tips[visit - 1]);
});

for (const english of [true, false]) test(`one random tip tolerates unavailable storage (${english ? 'English' : 'Thai'})`, async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // Exercise the end of the random range as well as the longer localized copy.
  await page.addInitScript(() => { Math.random = () => 0.99; });
  const release = await fixture(page, { english, blockedStorage: true });
  const tip = page.locator('[data-first-load-tip]');
  await expect(tip).toHaveCount(1);
  await expect(tip).toContainText(english ? 'Group expenses by category' : 'แยกรายจ่ายเป็นหมวดหมู่');
  await expect(page.locator('.first-load-tip button')).toHaveCount(0);
  expect(await tip.evaluate(el => {
    const text = el.getBoundingClientRect(), card = el.parentElement.getBoundingClientRect();
    return text.left >= card.left && text.right <= card.right && text.bottom <= card.bottom;
  })).toBe(true);
  await capture(page, testInfo, `loading-tips-${english ? 'en' : 'th'}-1440.png`);
  await release();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
});

test('slow loading offers reload without exposing incomplete content', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const release = await fixture(page, { english: false });
  await expect(page.getByRole('button', { name: 'โหลดหน้าใหม่' })).toBeVisible({ timeout: 10_000 });
  expect(await progressValue(page)).toBeGreaterThan(90);
  expect(await progressValue(page)).toBeLessThan(100);
  expect(await page.locator('.first-load-eye').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  await capture(page, testInfo, 'loading-390-slow-th.png');
  await page.locator('[data-first-load]').press('Tab');
  await expect(page.getByRole('button', { name: 'โหลดหน้าใหม่' })).toBeFocused();
  await expect(page.locator('main')).toHaveCSS('opacity', '0');
  await release();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Ready to play' }).click();
  await expect(page.locator('output')).toHaveText('Playable');
});

test('optional loading art has a fallback but failed content stays shielded', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 450 });
  const release = await fixture(page, { blockedStorage: true, missingArt: true });
  await expect(page.locator('[data-first-load]')).toBeVisible();
  expect(await page.locator('.first-load-box').evaluate(el => {
    const r = el.getBoundingClientRect(); return r.x >= 0 && r.right <= innerWidth && r.y >= 0 && r.bottom <= innerHeight;
  })).toBe(true);
  await capture(page, testInfo, 'loading-320-fallback.png');
  await release(true);
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await expect(page.locator('[data-first-load-status]')).toContainText('could not finish');
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await expect(page.locator('main')).toHaveCSS('opacity', '0');
});

test('the estimate grows past 90% while slow resources are still pending', async ({ page, context }) => {
  await recordTiming(context);
  const release = await fixture(page, { externalFonts: false });
  await expect.poll(() => progressValue(page)).toBeGreaterThan(25);
  await expect.poll(() => progressValue(page)).toBeGreaterThan(80);
  expect(await progressValue(page)).toBeLessThan(90);
  await expect.poll(() => progressValue(page), { timeout: 6000, intervals: [100, 250] }).toBeGreaterThan(93);
  expect(await progressValue(page)).toBeLessThan(100);
  expect(await page.evaluate(() => window.qaLoadingTiming.finished)).toBeUndefined();
  await release();
  await expect.poll(() => page.evaluate(() => window.qaLoadingTiming.finished ?? 0), { timeout: 2000 }).toBeGreaterThan(0);
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
});

for (const externalFonts of [true, false]) test(`completion releases focus to a dialog that appeared beneath the loader (${externalFonts ? 'web fonts' : 'fast styles'})`, async ({ page }) => {
  const release = await fixture(page, { externalFonts });
  await expect(page.locator('[data-first-load]')).toBeFocused();
  await page.evaluate(() => {
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    dialog.innerHTML = '<h2 tabindex="-1">Welcome back</h2><button>Log in</button>';
    document.body.append(dialog);
    dialog.querySelector('h2').focus();
  });
  await expect(page.locator('[data-first-load]')).toBeFocused();
  await release();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeFocused();
});

async function stubPageData(context) {
  // No Firebase requests or credentials: keep each real route's header, loader,
  // styles and DOM, stopping only app scripts after the loader for this smoke.
  await context.route('**/*', async route => {
    const request = route.request();
    if (request.isNavigationRequest() && request.url().startsWith(origin)) {
      const response = await route.fetch();
      const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, match => {
        return match.includes('/shared/first-load.js') || match.includes('CoinQuestLoading?.start') ? match : '';
      });
      const hold = new URL(request.url()).searchParams.has('hold');
      const links = '<a data-loader-link="compare" href="/?view=compare">Fixture Price Arena</a>' +
        '<a data-loader-link="board" href="/trip/?id=9901&hold">Fixture board</a>';
      const release = hold ? '<script>window.releaseData = CoinQuestLoading.begin()</script>' : '';
      await route.fulfill({ response, body: html.replace('</body>', links + release + '</body>') });
    } else if (request.url().startsWith('https://fonts.googleapis.com/')) await route.fulfill({ contentType: 'text/css', body: '' });
    else if (!request.url().startsWith(origin)) await route.abort();
    else await route.continue();
  });
}

test('direct entry and hard reload on a deep link always wait at least three seconds', async ({ page, context }) => {
  await recordTiming(context);
  await stubPageData(context);
  await page.goto('/trip/?id=9900');
  await expectFullDuration(page);
  const client = await context.newCDPSession(page);
  await Promise.all([page.waitForEvent('load'), client.send('Page.reload', { ignoreCache: true })]);
  await expectFullDuration(page);
});

test('switching games and going back between games both use the three-second scene', async ({ page, context }) => {
  await recordTiming(context);
  await stubPageData(context);
  await page.goto('/debt/');
  await expectFullDuration(page);
  await page.locator('[data-loader-link="compare"]').click();
  await expect(page).toHaveURL(/view=compare/);
  await expectFullDuration(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/debt\//);
  await expectFullDuration(page);
});

test('board-to-board navigation uses a skeleton and reveals the page as soon as data is ready', async ({ page, context }) => {
  await stubPageData(context);
  await page.goto('/trip/?id=9900');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await page.locator('[data-loader-link="board"]').click();
  await expect(page.locator('[data-first-load] .cq-skeleton').first()).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await page.evaluate(() => window.releaseData());
  await expect(page.locator('[data-first-load]')).toHaveCount(0, { timeout: 2000 });
});

test('a tab opened from the same site gets its own first-entry scene', async ({ page, context }) => {
  await stubPageData(context);
  await page.goto('/about/');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  const newTab = context.waitForEvent('page');
  await page.evaluate(() => { window.open('/privacy/', '_blank'); });
  const tab = await newTab;
  await tab.bringToFront();
  await expect(tab).toHaveURL(/\/privacy\//);
  await expect(tab.getByRole('progressbar')).toBeVisible();
  await expect(tab.locator('[data-first-load]')).toHaveCount(0);
});

test('every real page consumes the shared loader and test mode still bypasses it', async ({ page, context }) => {
  await stubPageData(context);
  for (const route of routes) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('progressbar')).toBeVisible();
    await page.goto(route + (route.includes('?') ? '&' : '?') + 'test=1', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-first-load]')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/first-load-(boot|open)/);
  }
});
