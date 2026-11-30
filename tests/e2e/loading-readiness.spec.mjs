import { test, expect } from '@playwright/test';

const pixel = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="green"/></svg>';

async function hold(page, url) {
  let requested = false;
  let unblock;
  const response = new Promise(resolve => { unblock = resolve; });
  await page.route(url, async route => {
    requested = true;
    const { body, contentType } = await response;
    if (body === null) await route.abort();
    else await route.fulfill({ contentType, body });
  });
  return async (body = pixel, contentType = 'image/svg+xml') => {
    await expect.poll(() => requested).toBe(true);
    unblock({ body, contentType });
  };
}

async function fixture(page, { internal = false, afterLoad = '', image = '<img src="/__held.svg" alt="" width="20" height="20">' } = {}) {
  await page.addInitScript(() => {
    localStorage.setItem('lang', 'en');
  });
  await page.route('**/__readiness', route => route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <script src="/shared/first-load.js"></script>
    <link rel="stylesheet" href="/shared/first-load.css"></head><body>
    <script>CoinQuestLoading.start()</script><main><h1>Ready content</h1><button>Play</button>${image}</main>
    <script>window.addEventListener('load', () => {${afterLoad}});</script></body></html>` }));
  if (internal) {
    await page.route('**/__readiness-source', route => route.fulfill({
      contentType: 'text/html', body: '<a href="/__readiness">Readiness</a>'
    }));
    await page.goto('/__readiness-source');
    await Promise.all([page.waitForURL('**/__readiness', { waitUntil: 'domcontentloaded' }), page.getByRole('link').click()]);
  } else await page.goto('/__readiness', { waitUntil: 'domcontentloaded' });
}

test('internal navigation shields the page with a skeleton while resources are pending', async ({ page }) => {
  const release = await hold(page, '**/__held.svg');
  await fixture(page, { internal: true });
  // Read immediately so Playwright's retry cannot mask a flash.
  expect(await page.locator('[data-first-load]').evaluate(el => getComputedStyle(el).visibility)).toBe('visible');
  await expect(page.locator('[data-first-load] .cq-skeleton').first()).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await release();
  await expect(page.locator('[data-first-load]')).toHaveCount(0, { timeout: 2000 });
});

test('late page data, CSS artwork and font loading all settle before revealing content', async ({ page }) => {
  const releaseImage = await hold(page, '**/__held.svg');
  const releaseArt = await hold(page, '**/__late-art.svg');
  const releaseFont = await hold(page, '**/__late-font.woff2');
  await fixture(page, { afterLoad: `
    window.releaseData = CoinQuestLoading.begin();
    document.body.style.backgroundImage = 'url(/__late-art.svg)';
    const font = new FontFace('Delayed font', 'url(/__late-font.woff2)');
    document.fonts.add(font); font.load().catch(() => {});
  ` });
  await releaseImage();
  await page.waitForTimeout(3200);
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await page.evaluate(() => window.releaseData());
  await releaseArt();
  await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loading');
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await releaseFont(null); // A settled font failure uses the browser's ready fallback.
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loaded');
  await page.evaluate(() => { window.releaseDrawer = CoinQuestLoading.begin(); });
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCSS('opacity', '1');
});

test('late parchment border artwork finishes before revealing the page', async ({ page }) => {
  const releaseImage = await hold(page, '**/__held.svg');
  const releaseBorder = await hold(page, '**/__late-border.svg');
  await fixture(page, { afterLoad: `
    const main = document.querySelector('main');
    main.style.border = '12px solid transparent';
    main.style.borderImage = 'url(/__late-border.svg) 1 fill / 12px';
  ` });
  await releaseImage();
  await page.waitForTimeout(3200);
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await expect(page.locator('main')).toHaveCSS('opacity', '0');
  await releaseBorder();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCSS('opacity', '1');
});

test('resizing during image readiness verifies the new viewport before revealing the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = function () {
      if (!this.closest('main') || window.rejectPriorDecode) return decode.call(this);
      return new Promise((_, reject) => {
        window.rejectPriorDecode = () => reject(new DOMException('Responsive image changed', 'EncodingError'));
      });
    };
  });
  const releaseWide = await hold(page, '**/__held.svg');
  const releaseNarrow = await hold(page, '**/__narrow.svg');
  await fixture(page, {
    image: '<picture><source media="(max-width: 600px)" srcset="/__narrow.svg"><img src="/__held.svg" width="20" height="20" alt=""></picture>'
  });
  await releaseWide();
  await expect.poll(() => page.evaluate(() => typeof window.rejectPriorDecode)).toBe('function');
  const narrowRequested = page.waitForRequest('**/__narrow.svg');
  await page.setViewportSize({ width: 390, height: 844 });
  await narrowRequested;
  await page.evaluate(() => window.rejectPriorDecode());
  await expect(page.locator('main')).toHaveCSS('opacity', '0');
  await releaseNarrow();
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('main img')).toHaveJSProperty('currentSrc', new URL('/__narrow.svg', page.url()).href);
  await expect(page.locator('main')).toHaveCSS('opacity', '1');
});

test('failed CSS retains the skeleton and reload recovers instead of bypassing the gate', async ({ page }) => {
  const releaseImage = await hold(page, '**/__held.svg');
  const releaseCSS = await hold(page, '**/__late.css');
  await fixture(page, { internal: true, afterLoad: `const css = document.createElement('link'); css.rel='stylesheet'; css.href='/__late.css'; document.head.append(css);` });
  await releaseImage(); await releaseCSS(null);
  await expect(page.locator('[data-first-load-status]')).toContainText('could not finish loading');
  await expect(page.locator('[data-first-load] .cq-skeleton').first()).toBeVisible();
  await expect(page.locator('main')).toHaveCSS('opacity', '0');
  await page.unroute('**/__held.svg');
  await page.route('**/__held.svg', route => route.fulfill({ contentType: 'image/svg+xml', body: pixel }));
  await page.unroute('**/__late.css');
  await page.route('**/__late.css', route => route.fulfill({ contentType: 'text/css', body: 'main { color: rgb(0, 128, 0); }' }));
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Reload page', exact: true }).click()]);
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCSS('color', 'rgb(0, 128, 0)');
});

test('styles inserted by page initialization keep the loader until they finish', async ({ page }) => {
  const releaseImage = await hold(page, '**/__held.svg');
  const releaseCSS = await hold(page, '**/__late.css');
  await fixture(page, { afterLoad: `const css = document.createElement('link'); css.rel='stylesheet'; css.href='/__late.css'; document.head.append(css);` });
  await releaseImage();
  await page.waitForTimeout(3200); // Pass the minimum-duration gate while CSS is deliberately held.
  await expect(page.locator('[data-first-load]')).toBeVisible();
  await releaseCSS('main { color: rgb(0, 128, 0); }', 'text/css');
  await expect(page.locator('[data-first-load]')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCSS('color', 'rgb(0, 128, 0)');
});
