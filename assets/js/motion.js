(() => {
  'use strict';
  if (typeof window.IntersectionObserver !== 'function' ||
      typeof window.Element?.prototype?.animate !== 'function' ||
      typeof window.matchMedia !== 'function') return;

  let reduced, print;
  try {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    print = window.matchMedia('print');
  } catch {
    return;
  }
  const supportsChanges = query => query && typeof query.addEventListener === 'function' &&
    typeof query.removeEventListener === 'function';
  if (!supportsChanges(reduced) || !supportsChanges(print) || reduced.matches || print.matches) return;

  const pending = new Set(document.querySelectorAll(
    '.section-heading, .about-copy, .timeline-item, #recommendations figure, .hero-visual'
  ));
  if (!pending.size) return;
  const active = new Set();
  let observer;
  let stopped = false;

  function stop() {
    if (stopped) return;
    stopped = true;
    observer?.disconnect();
    pending.clear();
    for (const animation of active) animation.cancel();
    active.clear();
    reduced.removeEventListener('change', preferencesChanged);
    print.removeEventListener('change', preferencesChanged);
    window.removeEventListener('beforeprint', stop);
    window.removeEventListener('pagehide', stop);
  }

  function finishIfIdle() {
    if (!pending.size && !active.size) stop();
  }

  function preferencesChanged() {
    if (reduced.matches || print.matches) stop();
  }

  function reveal(target) {
    if (typeof target.animate !== 'function') return;
    try {
      const animation = target.animate([
        { opacity: 0.86, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 420, easing: 'ease-out' });
      if (typeof animation?.finished?.then !== 'function') {
        animation?.cancel?.();
        return;
      }
      active.add(animation);
      const complete = () => { active.delete(animation); finishIfIdle(); };
      animation.finished.then(complete, complete);
    } catch {
      // A rejected optional effect must not interrupt other content or scripts.
      return;
    }
  }

  function intersect(entries) {
    if (stopped) return;
    if (reduced.matches || print.matches) { stop(); return; }
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !pending.delete(target)) continue;
      observer.unobserve(target);
      reveal(target);
    }
    if (!pending.size) observer.disconnect();
    finishIfIdle();
  }

  try {
    observer = new window.IntersectionObserver(intersect, { threshold: 0.12 });
    reduced.addEventListener('change', preferencesChanged);
    print.addEventListener('change', preferencesChanged);
    window.addEventListener('beforeprint', stop);
    window.addEventListener('pagehide', stop);
    for (const target of pending) observer.observe(target);
  } catch {
    stop();
  }
})();
