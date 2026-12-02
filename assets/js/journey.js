(() => {
  'use strict';

  const journey = document.querySelector('[data-journey]');
  if (!journey || !window.requestAnimationFrame || !window.matchMedia) return;
  const root = document.documentElement;
  const controls = journey.querySelector('[data-journey-controls]');
  const fallback = journey.querySelector('[data-journey-fallback]') || journey.querySelector('.journey-layout');
  const chapters = [...journey.querySelectorAll('[data-journey-chapter]')];
  const steps = [...journey.querySelectorAll('[data-journey-step]')];
  const previous = journey.querySelector('[data-journey-prev]');
  const next = journey.querySelector('[data-journey-next]');
  const status = journey.querySelector('[data-journey-status]');
  if (!controls || !fallback || !previous || !next || !status || !chapters.length ||
      chapters.length !== steps.length || new Set(chapters.map(chapter => chapter.id)).size !== chapters.length ||
      steps.some((step, index) => !chapters[index].id || step.getAttribute('data-journey-step') !== String(index) ||
        step.getAttribute('aria-controls') !== chapters[index].id || document.getElementById(chapters[index].id) !== chapters[index])) return;

  const scene = journey.querySelector('[data-t3d]');
  const stage = scene?.querySelector('[data-t3d-stage]');
  const canvas = scene?.querySelector('canvas');
  const cardGroup = scene?.querySelector('[data-t3d-cards]');
  const cards = cardGroup ? [...cardGroup.querySelectorAll('[data-card]')] : [];
  const jumps = scene ? [...scene.querySelectorAll('[data-jump]')] : [];
  const loading = scene?.querySelector('[data-t3d-loading]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const print = window.matchMedia('print');
  const arabic = root.lang.toLowerCase().startsWith('ar');
  const disposers = [];
  let api = null;
  let candidate = null;
  let reveal = null;
  let current = -1;
  let frame = null;
  let generation = 0;
  let pending = false;
  let failed = false;
  let lastFailure = null;
  let retries = 0;
  let runtimeNotice = null;
  let runtimeMessage = null;
  let retryButton = null;
  let noticeKey = '';
  let printing = false;
  let disposed = false;
  let nearby = false;
  let positions = [];
  let layoutNeeded = true;
  let fragment = null;
  let intersection = null;
  let resize = null;

  function listen(target, name, callback, options) {
    target.addEventListener(name, callback, options);
    disposers.push(() => target.removeEventListener(name, callback, options));
  }

  function validIndex(index) {
    return Number.isInteger(index) && index >= 0 && index < chapters.length;
  }

  function fontSize() {
    return parseFloat(getComputedStyle(root).fontSize) || 16;
  }

  function inset() {
    const header = parseFloat(getComputedStyle(journey).getPropertyValue('--journey-header-offset')) || 0;
    return Math.max(0, header) + fontSize() * 2;
  }

  function select(index, activated = false) {
    if (!validIndex(index) || index === current) return;
    current = index;
    steps.forEach((step, position) => step.setAttribute('aria-pressed', String(position === index)));
    jumps.forEach((jump, position) => jump.setAttribute('aria-pressed', String(position === index)));
    previous.disabled = index === 0;
    next.disabled = index === chapters.length - 1;
    status.textContent = arabic ? `الفصل ${index + 1} من ${chapters.length}` : `Chapter ${index + 1} of ${chapters.length}`;
    if (activated && ((document.activeElement === previous && previous.disabled) || (document.activeElement === next && next.disabled))) {
      steps[index].focus({ preventScroll: true });
    }
  }

  function showCard(index) {
    if (!validIndex(index)) return;
    const focusedCard = cards.find(card => card.contains(document.activeElement));
    const active = cards[index];
    // Expose the destination before moving focus; only then make the old card inert.
    active.inert = false;
    active.setAttribute('aria-hidden', 'false');
    active.classList.add('is-active');
    if (focusedCard && focusedCard !== active) active.focus({ preventScroll: true });
    cards.forEach((card, position) => {
      if (position === index) return;
      card.classList.remove('is-active');
      card.setAttribute('aria-hidden', 'true');
      card.inert = true;
    });
    select(index);
  }

  function sourceFocus(index) {
    const focused = document.activeElement;
    const id = focused?.id?.startsWith('3d-') ? focused.id.slice(3) : '';
    const equivalent = id ? document.getElementById(id) : null;
    return equivalent && chapters[index].contains(equivalent) ? equivalent : chapters[index];
  }

  function destroy(instance) {
    // Cleanup itself must not prevent the complete static articles being restored.
    try { instance?.destroy(); } catch { /* An already-lost graphics context may reject cleanup. */ }
  }

  function restoreFallback({ position = false } = {}) {
    const wasReady = Boolean(api);
    const index = Math.max(0, current);
    const focus = scene?.contains(document.activeElement) ? sourceFocus(index) : null;
    generation++;
    pending = false;
    const instance = api || candidate;
    api = null;
    candidate = null;
    if (reveal) {
      window.cancelAnimationFrame(reveal.id);
      reveal.resolve();
      reveal = null;
    }
    root.classList.remove('has-3d');
    scene?.classList.remove('is-preparing');
    if (focus) focus.focus({ preventScroll: true });
    cards.forEach(card => {
      card.classList.remove('is-active');
      card.setAttribute('aria-hidden', 'true');
      card.inert = true;
    });
    if (loading) loading.hidden = true;
    journey.dataset.state = 'fallback';
    layoutNeeded = true;
    destroy(instance);
    if (position && wasReady) navigate(index, true);
    updateRuntimeNotice();
    schedule();
  }

  function navigate(index, instant = false, activated = false) {
    if (!validIndex(index) || disposed) return;
    if (api) { api.scrollTo(index); return; }
    const top = chapters[index].getBoundingClientRect().top + window.scrollY - inset();
    if (!Number.isFinite(top)) return;
    select(index, activated);
    window.scrollTo({ top: Math.max(0, top), behavior: instant || reduced.matches ? 'instant' : 'smooth' });
  }

  function fragmentIndex() {
    let id;
    try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { return null; }
    if (!id) return null;
    const target = document.getElementById(id);
    if (!target) return null;
    const index = chapters.findIndex((chapter, position) => chapter.contains(target) || cards[position]?.contains(target));
    return index < 0 ? null : index;
  }

  function followFragment() {
    fragment = fragmentIndex();
    if (fragment === null) return;
    nearby = true;
    if (api || !canEnhance()) navigate(fragment, true);
    else start();
  }

  function validateScene() {
    if (!scene || !stage || !canvas || canvas.tagName !== 'CANVAS' || !cardGroup || !loading ||
        !stage.contains(canvas) || !stage.contains(cardGroup) || !stage.contains(loading) ||
        cards.length !== chapters.length || jumps.length !== chapters.length ||
        cards.some((card, index) => card.id !== `3d-${chapters[index].id}` || card.getAttribute('data-card') !== String(index)) ||
        jumps.some((jump, index) => jump.tagName !== 'BUTTON' || jump.getAttribute('data-jump') !== String(index))) return null;
    const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
    if (new Set(ids).size !== ids.length) return null;
    let data;
    try { data = JSON.parse(document.getElementById('t3d-data')?.textContent || ''); } catch { return null; }
    const localImage = /^(?:\.\.\/)*assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|avif)$/;
    if (!Array.isArray(data) || data.length !== chapters.length || data.some((item, index) =>
      !item || typeof item !== 'object' || item.id !== chapters[index].id ||
      typeof item.date !== 'string' || !item.date.trim() || typeof item.title !== 'string' || !item.title.trim() ||
      !Number.isFinite(item.aspect) || item.aspect <= 0 || item.aspect > 10 ||
      !(item.img === null || (typeof item.img === 'string' && localImage.test(item.img))))) return null;
    return data;
  }

  const data = validateScene();

  function enhancementBlocker(ignoreFailure = false) {
    const size = fontSize();
    if (disposed) return 'disposed';
    if (!data) return 'invalid-scene';
    if (reduced.matches) return 'reduced-motion';
    if (print.matches || printing) return 'print';
    if (typeof CSS === 'undefined' || !CSS.supports('position', 'sticky')) return 'sticky-unavailable';
    // Desktop cards already scroll internally. Reserve 28rem for their rail and
    // reading area, not the mobile composition's 34rem. Keep the text-relative
    // mobile/enlarged-text safeguards instead of treating every short laptop as zoomed.
    // 34rem (544px at 16px) keeps ordinary phones with browser chrome enhanced:
    // 360x560 and 320x568 used to fall back on the old 36rem gate even though the
    // stage still had usable space. Enlarged text and very short windows still fail.
    const rows = window.innerWidth > size * 64 ? 28 : 34;
    if (window.innerHeight < size * rows || window.innerWidth < size * 18) return 'viewport';
    return failed && !ignoreFailure ? lastFailure.reason : '';
  }

  function canEnhance() {
    return !enhancementBlocker();
  }

  function recordFailure(reason, detail = '') {
    failed = true;
    lastFailure = { reason, detail: String(detail).slice(0, 160) };
  }

  function updateRuntimeNotice() {
    const reason = api || pending ? '' : enhancementBlocker();
    const key = `${reason}:${failed}:${retries}`;
    if (key === noticeKey) return;
    noticeKey = key;
    if (!runtimeNotice && reason && reason !== 'disposed' && typeof document.createElement === 'function' &&
        typeof fallback.insertAdjacentElement === 'function') {
      runtimeNotice = document.createElement('div');
      runtimeNotice.setAttribute('data-journey-runtime', '');
      runtimeNotice.classList.add('container');
      runtimeMessage = document.createElement('p');
      runtimeMessage.setAttribute('role', 'status');
      retryButton = document.createElement('button');
      retryButton.setAttribute('type', 'button');
      retryButton.textContent = arabic ? 'جرّب العرض ثلاثي الأبعاد مرة كمان' : 'Retry 3D once';
      runtimeNotice.append(runtimeMessage, retryButton);
      fallback.insertAdjacentElement('beforebegin', runtimeNotice);
      listen(retryButton, 'click', () => {
        if (!failed || retries >= 1 || enhancementBlocker(true)) return;
        retries++;
        failed = false;
        // Do not leave focus on a button that is about to disappear.
        if (document.activeElement === retryButton) chapters[Math.max(0, current)].focus({ preventScroll: true });
        nearby = true;
        start();
      });
    }
    if (!runtimeNotice) return;
    runtimeNotice.hidden = !reason || reason === 'disposed';
    const messages = arabic ? {
      'invalid-scene': 'العرض ثلاثي الأبعاد مش متاح بسبب مشكلة في بيانات الرحلة. الفصول كاملة موجودة هنا.',
      'reduced-motion': 'الرحلة معروضة من غير حركة احترامًا لإعداد تقليل الحركة عندك. الفصول كلها موجودة.',
      print: 'النسخة الثابتة من الرحلة جاهزة للطباعة، بكل الفصول.',
      'sticky-unavailable': 'المتصفح مش بيدعم طريقة تثبيت العرض ثلاثي الأبعاد. تقدر تقرأ كل الفصول هنا.',
      viewport: 'المساحة المتاحة مع حجم الخط الحالي أنسب للنسخة المقروءة. كل الفصول موجودة هنا.',
      'import-failed': 'ملف العرض ثلاثي الأبعاد مقدرش يتحمّل. تقدر تقرأ كل الفصول هنا.',
      'initialization-failed': 'العرض ثلاثي الأبعاد مقدرش يكمّل التجهيز. تقدر تقرأ كل الفصول هنا.',
      'webgl-unavailable': 'المتصفح مقدرش يبدأ الرسوميات المطلوبة للعرض ثلاثي الأبعاد. كل الفصول موجودة هنا.',
      'context-lost': 'المتصفح فقد اتصال الرسوميات للعرض ثلاثي الأبعاد. كل الفصول موجودة هنا.',
    } : {
      'invalid-scene': '3D is unavailable because the journey data could not be read. All chapters remain below.',
      'reduced-motion': 'Showing the complete journey without motion to respect your reduced-motion setting.',
      print: 'Showing the complete static journey for printing.',
      'sticky-unavailable': 'This browser cannot position the 3D view. All chapters remain available below.',
      viewport: 'The available space at this text size is better suited to the readable view. All chapters remain below.',
      'import-failed': 'The 3D module could not be loaded. All chapters remain available below.',
      'initialization-failed': 'The 3D view could not finish initializing. All chapters remain available below.',
      'webgl-unavailable': 'The browser could not start the graphics required for 3D. All chapters remain below.',
      'context-lost': 'The browser lost the graphics context for 3D. All chapters remain below.',
    };
    const graphics = arabic ? 'العرض ثلاثي الأبعاد مقدرش يبدأ أو يكمل بسبب مشكلة في الرسوميات. كل الفصول موجودة هنا.' :
      'The 3D view could not start or continue because graphics were unavailable. All chapters remain below.';
    const exhausted = arabic ? ' المحاولة الإضافية منجحتش؛ تقدر تكمّل القراءة أو تعيد تحميل الصفحة للمحاولة من جديد.' :
      ' The extra attempt did not succeed; keep reading or reload the page to try again.';
    runtimeMessage.textContent = (messages[reason] || graphics) + (failed && retries >= 1 && reason === lastFailure.reason ? exhausted : '');
    retryButton.hidden = !failed || retries >= 1 || Boolean(enhancementBlocker(true));
  }

  async function start() {
    if (!nearby || api || pending || !canEnhance()) return;
    pending = true;
    updateRuntimeNotice();
    const token = ++generation;
    journey.dataset.state = 'pending';
    scene.style.setProperty('--n', String(chapters.length));
    // Give the renderer real viewport dimensions without hiding or moving the readable fallback.
    scene.classList.add('is-preparing');
    loading.hidden = false;
    intersection?.disconnect();
    let phase = 'import-failed';
    try {
      const renderer = await import('./timeline3d.js');
      phase = 'initialization-failed';
      if (document.fonts) await document.fonts.ready;
      if (token !== generation) return;
      if (!canEnhance()) { restoreFallback(); return; }
      const instance = await renderer.initTimeline3D({
        section: scene, canvas, chapters: data,
        onActive(index) { if (token === generation && validIndex(index)) showCard(index); },
        onFailure(reason) {
          if (token !== generation) return;
          if (reason !== 'reduced-motion' && reason !== 'print') {
            recordFailure(typeof reason === 'string' ? reason : 'graphics-failed', reason?.message || reason);
          }
          restoreFallback({ position: true });
        }
      });
      if (token !== generation) { destroy(instance); return; }
      if (!canEnhance()) { destroy(instance); restoreFallback(); return; }
      if (!instance || typeof instance.scrollTo !== 'function' || typeof instance.destroy !== 'function' || typeof instance.diagnostics !== 'function') {
        destroy(instance);
        throw new Error('Incomplete timeline renderer');
      }
      candidate = instance;
      // The async renderer resolves after its first successful render; let its frame settle.
      await new Promise(resolve => { reveal = { id: window.requestAnimationFrame(resolve), resolve }; });
      if (token !== generation) return;
      reveal = null;
      if (!canEnhance()) { restoreFallback(); return; }
      api = instance;
      candidate = null;
      pending = false;
      const focused = fallback.contains(document.activeElement) ? document.activeElement : null;
      root.classList.add('has-3d');
      scene.classList.remove('is-preparing');
      loading.hidden = true;
      journey.dataset.state = 'ready';
      updateRuntimeNotice();
      showCard(Math.max(0, current));
      if (focused) {
        const equivalent = focused.id ? document.getElementById(`3d-${focused.id}`) : null;
        const active = cards[Math.max(0, current)];
        (equivalent && active.contains(equivalent) ? equivalent : active).focus({ preventScroll: true });
      }
      layoutNeeded = true;
      if (fragment !== null) navigate(fragment, true);
    } catch (error) {
      if (token !== generation) return;
      recordFailure(phase, error?.message || error);
      restoreFallback({ position: true });
    }
  }

  function schedule() {
    if (frame === null && !disposed) frame = window.requestAnimationFrame(render);
  }

  function render() {
    frame = null;
    if (!canEnhance() && (api || pending)) restoreFallback({ position: true });
    if (!api) {
      if (!pending && !canEnhance() && journey.dataset.state !== 'fallback') journey.dataset.state = 'fallback';
      if (layoutNeeded) {
        positions = chapters.map(chapter => chapter.getBoundingClientRect().top + window.scrollY);
        layoutNeeded = false;
      }
      const line = window.scrollY + inset() + Math.min(window.innerHeight * .2, 180);
      let index = 0;
      positions.forEach((top, position) => { if (top <= line) index = position; });
      select(index);
    }
    start();
    updateRuntimeNotice();
  }

  function invalidate() {
    layoutNeeded = true;
    schedule();
  }

  function cleanup() {
    disposed = true;
    restoreFallback();
    if (frame !== null) window.cancelAnimationFrame(frame);
    frame = null;
    intersection?.disconnect();
    resize?.disconnect();
    disposers.forEach(dispose => dispose());
    controls.hidden = true;
    journey.classList.remove('is-enhanced');
  }

  Object.defineProperty(journey, 'timelineDiagnostics', { value: () => api?.diagnostics() ?? null, writable: false });
  Object.defineProperty(journey, 'runtimeDiagnostics', { value: () => ({
    state: journey.dataset.state, reason: enhancementBlocker(), retries,
    lastFailure: lastFailure ? { ...lastFailure } : null,
    viewport: { width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() },
  }), writable: false });
  steps.forEach((step, index) => listen(step, 'click', () => navigate(index, false, true)));
  listen(previous, 'click', () => navigate(current - 1, false, true));
  listen(next, 'click', () => navigate(current + 1, false, true));
  jumps.forEach((jump, index) => listen(jump, 'click', () => navigate(index)));
  if (data) {
    cards.forEach(card => card.setAttribute('tabindex', '-1'));
    if (typeof IntersectionObserver !== 'undefined') {
      intersection = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        nearby = true;
        intersection.disconnect();
        start();
      }, { rootMargin: '800px 0px' });
      intersection.observe(fallback);
    } else nearby = true;
  }
  listen(window, 'scroll', schedule, { passive: true });
  listen(window, 'resize', invalidate, { passive: true });
  listen(window, 'hashchange', followFragment);
  listen(window, 'pagehide', event => { if (!event.persisted) cleanup(); });
  listen(window, 'beforeprint', () => { printing = true; restoreFallback(); });
  listen(window, 'afterprint', () => { printing = false; invalidate(); });
  listen(reduced, 'change', invalidate);
  listen(print, 'change', invalidate);
  if (typeof ResizeObserver !== 'undefined') {
    resize = new ResizeObserver(invalidate);
    [root, fallback, ...chapters].forEach(element => resize.observe(element));
  }
  if (document.fonts) {
    document.fonts.ready.then(invalidate);
    listen(document.fonts, 'loadingdone', invalidate);
  }
  journey.dataset.state = canEnhance() ? 'pending' : 'fallback';
  journey.classList.add('is-enhanced');
  controls.hidden = false;
  followFragment();
  schedule();
})();
