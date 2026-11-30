(function () {
  const root = document.documentElement;
  const testMode = new URLSearchParams(location.search).get('test') === '1';
  const routeKey = 'coinQuestLastGame';
  const fullMinimumMs = 3000;
  const holds = new Set();
  let revision = 0;
  let current;
  let initialMode;
  let initialListeners;

  function gameAt(url) {
    const path = url.pathname.replace(/\/(?:index\.html)?$/, '') || '/';
    if (path === '/' && new URLSearchParams(url.search).get('view') === 'compare') return 'compare';
    if (path === '/trip' || path === '/debt' || path === '/treasury') return path.slice(1);
    return 'site';
  }

  function lastGame() {
    try { return sessionStorage.getItem(routeKey); }
    catch (_) { return null; }
  }

  function rememberGame() {
    try { sessionStorage.setItem(routeKey, gameAt(location)); }
    catch (_) {}
  }

  function transitionMode(from) {
    const to = gameAt(location);
    return from && from !== 'site' && to !== 'site' && from !== to ? 'scene' : 'skeleton';
  }

  function documentMode() {
    const type = performance.getEntriesByType('navigation')[0]?.type;
    // A new tab can inherit sessionStorage from its opener. It still has a new history.
    if (type === 'reload' || history.length <= 1) return 'scene';
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const from = type === 'back_forward' ? lastGame()
      : referrer?.origin === location.origin ? gameAt(referrer) : null;
    return from ? transitionMode(from) : 'scene';
  }

  function guard(mode) {
    root.dataset.firstLoadMode = mode;
    root.classList.add('first-load-boot');
  }

  function watchAssetErrors() {
    const controller = new AbortController();
    document.addEventListener('error', event => {
      if (event.target.matches?.('link[rel="stylesheet"], script[src]')) event.target.dataset.firstLoadFailed = 'true';
    }, { capture: true, signal: controller.signal });
    return controller;
  }

  function open(mode, listeners = watchAssetErrors()) {
    current?.discard();
    guard(mode);
    const overlay = document.createElement('div');
    overlay.className = 'first-load';
    overlay.dataset.firstLoad = '';
    document.body.prepend(overlay);
    mount(overlay, mode, listeners);
  }

  const loading = window.CoinQuestLoading = {
    start() {
      if (!initialMode) return;
      open(initialMode, initialListeners);
      initialMode = null;
      initialListeners = null;
    },
    begin() {
      // Only initial page work holds the gate. Drawers and form actions use local feedback.
      if (!current || current.completed) return () => {};
      let release;
      const pending = new Promise(resolve => { release = resolve; });
      holds.add(pending);
      revision++;
      return () => {
        if (!holds.delete(pending)) return;
        revision++;
        release();
      };
    },
    navigate(render) {
      // Home and Price Arena share a document and always use the internal page skeleton.
      if (!testMode) open('skeleton');
      render();
      if (!testMode) rememberGame();
    },
    skeleton(rows = 3) {
      const label = root.lang === 'en' ? 'Loading' : 'กำลังโหลด';
      return `<div class="cq-skeleton" role="status" aria-label="${label}" aria-busy="true">${Array.from({ length: rows }, () => '<div class="cq-skeleton-row" aria-hidden="true"><i></i><span><b></b><b></b></span></div>').join('')}</div>`;
    }
  };

  if (testMode) return;
  initialMode = documentMode();
  initialListeners = watchAssetErrors();
  guard(initialMode);
  rememberGame();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    open(transitionMode(lastGame()));
    rememberGame();
  });

  function mount(overlay, mode, listeners) {
    const scene = mode === 'scene';
    let english = root.lang === 'en';
    try {
      english = (localStorage.getItem('lang') || root.lang) === 'en';
    } catch (_) {}
    const copy = english ? {
      label: 'Preparing your adventure',
      loading: 'Loading page',
      stages: ['Beginning the quest…', 'Lighting the torches…', 'Preparing your adventure…', 'Almost there…', 'Welcome, Adventurer'],
      slow: 'Taking a little longer…',
      continue: 'Reload page',
      failed: 'The page could not finish loading. Please try again.',
      tip: 'A little wisdom for the journey',
      tips: [
        'Small expenses tell a bigger story. Give each one a place in your ledger.',
        'Settle a shared expense while the memory is fresh.',
        'Before buying, compare the price for the same quantity.',
        'Give each expense a clear name so it is easy to find later.',
        'Check who shared each expense before splitting the bill.',
        'Keep a receipt with your expense to make it easier to check later.',
        'Review recurring expenses each month to spot services you no longer use.',
        'Group expenses by category to see where your money goes.'
      ]
    } : {
      label: 'เตรียมพร้อมออกผจญภัย',
      loading: 'กำลังโหลดหน้า',
      stages: ['เริ่มต้นการเดินทาง…', 'จุดคบเพลิง…', 'เตรียมพร้อมออกผจญภัย…', 'ใกล้พร้อมแล้ว…', 'ยินดีต้อนรับ นักผจญภัย'],
      slow: 'ใช้เวลาอีกสักครู่…',
      continue: 'โหลดหน้าใหม่',
      failed: 'โหลดหน้าไม่สำเร็จ กรุณาลองอีกครั้ง',
      tip: 'เกร็ดการเงินวันนี้',
      tips: [
        'บันทึกรายจ่ายเล็ก ๆ ก็ช่วยให้เห็นภาพใหญ่ได้ชัดขึ้น',
        'แบ่งค่าใช้จ่ายหลังจบทริป จะได้ไม่ลืมว่าใครจ่ายอะไร',
        'เทียบราคาในปริมาณเท่ากัน ก่อนเลือกของที่คุ้มค่า',
        'ตั้งชื่อรายการให้ชัดเจน จะช่วยให้ค้นหาและตรวจสอบย้อนหลังได้ง่าย',
        'เช็กผู้ร่วมจ่ายของแต่ละรายการให้ครบ ก่อนคำนวณส่วนแบ่ง',
        'เก็บใบเสร็จไว้คู่กับรายการจ่าย เพื่อให้ตรวจสอบยอดได้สะดวก',
        'ทบทวนรายจ่ายประจำทุกเดือน เผื่อมีบริการที่ไม่ได้ใช้แล้ว',
        'แยกรายจ่ายเป็นหมวดหมู่ จะช่วยให้เห็นว่าเงินส่วนใหญ่ใช้ไปกับอะไร'
      ]
    };
    function sceneMarkup() {
      // Vary even short visits: waiting longer must never be required to see a new tip.
      const tipKey = 'coinQuestLoadingTip';
      let tip = Math.floor(Math.random() * copy.tips.length);
      try {
        const saved = sessionStorage.getItem(tipKey);
        const previous = saved === null ? NaN : Number(saved);
        if (saved !== '' && Number.isInteger(previous) && previous >= 0 && previous < copy.tips.length) {
          tip = (previous + 1 + Math.floor(Math.random() * (copy.tips.length - 1))) % copy.tips.length;
        }
      } catch (_) {}
      try { sessionStorage.setItem(tipKey, String(tip)); } catch (_) {}
      const feather = '<svg viewBox="0 0 32 40" fill="none" aria-hidden="true"><path d="M27 2C10 3 4 13 7 26c8 3 17-6 20-24Z" fill="currentColor" opacity=".75"/><path d="M3 38 23 8M8 29l11-4M12 21l-2-8M16 16l7-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      return [
        '<img class="first-load-scene" src="/assets/loading-reference/night-quest.webp" alt="" fetchpriority="low">',
        '<div class="first-load-box">',
        ' <div class="first-load-emblem" aria-hidden="true"><span class="first-load-torch left"></span><span class="first-load-eye"><span class="first-load-pupil"></span></span><span class="first-load-torch right"></span></div>',
        ' <div class="first-load-title">COIN QUEST</div>',
        ' <div class="first-load-progress" role="progressbar" aria-label="' + copy.label + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">',
        '  <div class="first-load-track"><div class="first-load-fill"></div></div>',
        '  <div class="first-load-meta"><span data-first-load-status>' + copy.stages[0] + '</span><span class="first-load-percent" data-first-load-percent>0%</span></div>',
        ' </div>',
        ' <span class="first-load-announcement" role="status" aria-live="polite" aria-atomic="true">' + copy.stages[0] + '</span>',
        ' <button class="first-load-continue" type="button" hidden>' + copy.continue + '</button>',
        '</div>',
        '<div class="first-load-quote">' + feather + '<p><span class="first-load-quote-desktop">Small steps today,<br>greater adventures tomorrow.</span><span class="first-load-quote-tablet">Same money.<br>A more epic journey.</span><span class="first-load-quote-mobile">Good habits<br>level up your future.</span></p></div>',
        '<aside class="first-load-tip" aria-label="' + copy.tip + '"><strong>' + copy.tip + '</strong><p data-first-load-tip>' + copy.tips[tip] + '</p></aside>'
      ].join('');
    }

    function skeletonMarkup() {
      return [
        '<div class="first-load-skeleton-header" aria-hidden="true"><i></i><span><i></i><i></i><i></i></span></div>',
        '<div class="first-load-skeleton-page">',
        ' <div class="first-load-skeleton-hero" aria-hidden="true"><i></i><i></i></div>',
        ' <div class="first-load-skeleton-panels" aria-hidden="true">' + loading.skeleton(2) + loading.skeleton(1) + '</div>',
        ' <div class="first-load-skeleton-feedback" hidden><p data-first-load-status></p><button class="first-load-continue" type="button" hidden>' + copy.continue + '</button></div>',
        '</div>',
        '<span class="first-load-announcement" role="status" aria-live="polite" aria-atomic="true">' + copy.loading + '</span>'
      ].join('');
    }

    overlay.classList.toggle('first-load--skeleton', !scene);
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', scene ? copy.label : copy.loading);
    overlay.setAttribute('lang', english ? 'en' : 'th');
    overlay.tabIndex = -1;
    overlay.innerHTML = scene ? sceneMarkup() : skeletonMarkup();

    const status = overlay.querySelector('[data-first-load-status]');
    const percent = overlay.querySelector('[data-first-load-percent]');
    const progress = overlay.querySelector('[role="progressbar"]');
    const announcement = overlay.querySelector('.first-load-announcement');
    const continueButton = overlay.querySelector('.first-load-continue');
    const feedback = overlay.querySelector('.first-load-skeleton-feedback');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let hidden = false;
    let completed = false;
    let value = 0;
    let stage = -1;
    let progressTimer;
    let slowTimer;
    let previousFocus;
    const mutations = new MutationObserver(records => {
      if (records.some(record => record.target !== overlay && !overlay.contains(record.target))) revision++;
    });
    mutations.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset', 'href', 'rel', 'class', 'style', 'hidden'] });
    window.addEventListener('resize', () => { revision++; }, { signal: listeners.signal });
    current = {
      get completed() { return completed; },
      discard: () => hide(true)
    };

    function setStatus(message) {
      status.textContent = message;
      announcement.textContent = message;
    }

    function setProgress(next) {
      if (next <= value) return;
      value = next;
      progress.setAttribute('aria-valuenow', String(value));
      overlay.style.setProperty('--first-load-progress', value + '%');
      percent.textContent = value + '%';
      const nextStage = value === 100 ? 4 : value >= 90 ? 3 : value >= 50 ? 2 : value >= 25 ? 1 : 0;
      if (stage !== nextStage) {
        stage = nextStage;
        if (continueButton.hidden) setStatus(copy.stages[stage]);
      }
    }

    function tickProgress(started) {
      const elapsed = performance.now() - started;
      const opening = Math.min(1, elapsed / fullMinimumMs);
      const waiting = Math.max(0, elapsed - fullMinimumMs) / 3600;
      const next = 82 * (1 - (1 - opening) ** 1.4) + 18 * (1 - Math.exp(-waiting));
      setProgress(Math.min(99, Math.floor(next)));
    }

    function offerReload(message) {
      setStatus(message);
      continueButton.hidden = false;
      if (feedback) feedback.hidden = false;
    }

    function visibleButtons() {
      return Array.from(overlay.querySelectorAll('button')).filter(button => !button.hidden && button.getClientRects().length);
    }

    function keepFocus(event) {
      if (!hidden && !overlay.contains(event.target)) overlay.focus({ preventScroll: true });
    }

    function activate() {
      previousFocus = document.activeElement;
      overlay.classList.add('is-active');
      root.classList.add('first-load-open');
      overlay.focus({ preventScroll: true });
      document.addEventListener('focusin', keepFocus, { signal: listeners.signal });
      overlay.addEventListener('keydown', event => {
        if (event.key !== 'Tab') return;
        const buttons = visibleButtons();
        const current = buttons.indexOf(document.activeElement);
        event.preventDefault();
        if (!buttons.length) overlay.focus({ preventScroll: true });
        else {
          const next = current < 0 ? (event.shiftKey ? buttons.length - 1 : 0) : (current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
          buttons[next].focus({ preventScroll: true });
        }
      }, { signal: listeners.signal });
      // Count the visible interval after paint, including when a new tab was opened in the background.
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!hidden && !overlay.contains(document.activeElement)) overlay.focus({ preventScroll: true });
        resolve(performance.now());
      })));
    }

    function hide(discard = false) {
      if (hidden) return;
      hidden = true;
      current = null;
      window.clearInterval(progressTimer);
      window.clearTimeout(slowTimer);
      mutations.disconnect();
      listeners.abort();
      root.classList.remove('first-load-boot', 'first-load-open');
      delete root.dataset.firstLoadMode;
      const focusWasInside = overlay.contains(document.activeElement);
      overlay.classList.add('is-hidden');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.inert = true;
      if (focusWasInside && !discard) {
        // A login/tour dialog may have appeared while page assets were loading.
        const dialog = Array.from(document.querySelectorAll('[role="dialog"]')).find(el => el !== overlay && !el.inert && el.getClientRects().length);
        const headingId = dialog?.getAttribute('aria-labelledby')?.split(/\s+/)[0];
        const heading = headingId ? document.getElementById(headingId) : dialog?.querySelector('h1[tabindex], h2[tabindex], [role="heading"][tabindex]');
        const target = dialog?.querySelector('[autofocus]') || heading || dialog?.querySelector('input:not(:disabled), button:not(:disabled), [tabindex]') ||
          (previousFocus?.isConnected && previousFocus !== document.body ? previousFocus : null);
        if (target && !target.closest('[inert]')) target.focus({ preventScroll: true });
        else document.activeElement?.blur();
      }
      if (discard || !scene || reducedMotion) overlay.remove();
      else window.setTimeout(() => overlay.remove(), 350);
    }

    function waitForStylesheet(link) {
      if (link.dataset.firstLoadFailed) return Promise.reject(new Error('Stylesheet unavailable'));
      if (link.sheet || link.disabled || (link.media && !matchMedia(link.media).matches)) return Promise.resolve();
      return new Promise((resolve, reject) => {
        link.addEventListener('load', resolve, { once: true, signal: listeners.signal });
        link.addEventListener('error', () => reject(new Error('Stylesheet unavailable')), { once: true, signal: listeners.signal });
      });
    }

    const decodedBackgrounds = new Map();
    async function prepareContent() {
      if (document.querySelector('script[data-first-load-failed]')) throw new Error('Page script unavailable');
      await Promise.all([...document.querySelectorAll('link[rel="stylesheet"]')].map(waitForStylesheet));
      const images = [...document.images].filter(img => !overlay.contains(img) && img.getClientRects().length && (img.currentSrc || img.src));
      // Only images rendered on this page, never hidden drawers or the hero catalog.
      await Promise.all(images.map(async img => {
        img.loading = 'eager';
        const source = img.currentSrc || img.src;
        try { await img.decode(); }
        catch (error) {
          // Re-rendering may replace an image while its previous decode is pending.
          // The mutation pass will wait for the replacement before revealing it.
          if (img.isConnected && img.getClientRects().length && source === (img.currentSrc || img.src)) throw error;
        }
      }));
      const urls = new Set();
      for (const element of [document.body, ...document.body.querySelectorAll('*')]) {
        if (overlay.contains(element) || !element.getClientRects().length) continue;
        for (const pseudo of [null, '::before', '::after']) {
          const style = getComputedStyle(element, pseudo);
          if (pseudo && style.content === 'none') continue;
          for (const source of [style.backgroundImage, style.borderImageSource]) {
            for (const match of source.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(match[1]);
          }
        }
      }
      await Promise.all([...urls].map(url => {
        if (!decodedBackgrounds.has(url)) {
          const img = new Image(); img.src = url;
          decodedBackgrounds.set(url, img.decode());
        }
        return decodedBackgrounds.get(url);
      }));
      // font-display: swap permits window.load before the final font metrics.
      if (document.fonts) await document.fonts.ready;
    }

    async function pageReady() {
      try {
        while (!hidden) {
          await Promise.all([...holds]);
          if (hidden) return;
          const version = revision;
          try {
            await prepareContent();
          } catch (error) {
            // A resize can replace a responsive image while its old decode is pending.
            await new Promise(resolve => requestAnimationFrame(resolve));
            if (hidden) return;
            if (version !== revision) continue;
            throw error;
          }
          if (scene) {
            const started = await firstPaint;
            const remaining = fullMinimumMs - (performance.now() - started);
            if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
          }
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          if (hidden) return;
          if (holds.size || version !== revision) continue;
          completed = true;
          window.clearInterval(progressTimer);
          window.clearTimeout(slowTimer);
          if (scene) {
            continueButton.hidden = true;
            setProgress(100);
            // Paint the last fill and the 100% label before fading out.
            await new Promise(resolve => setTimeout(resolve, 200));
          }
          hide();
        }
      } catch (_) {
        if (hidden) return;
        window.clearInterval(progressTimer);
        window.clearTimeout(slowTimer);
        offerReload(copy.failed);
      }
    }

    continueButton.addEventListener('click', () => location.reload(), { signal: listeners.signal });
    const firstPaint = activate();
    firstPaint.then(started => {
      if (hidden || completed || !continueButton.hidden) return;
      if (scene) progressTimer = window.setInterval(() => tickProgress(started), 100);
      // Recovery must never expose an unstyled or partially initialized page.
      slowTimer = window.setTimeout(() => offerReload(copy.slow), 8000);
    });

    if (document.readyState === 'complete') pageReady();
    else window.addEventListener('load', pageReady, { once: true, signal: listeners.signal });
  }
})();
