(() => {
  'use strict';
  const meter = document.querySelector('[data-reading-progress]');
  const value = meter?.querySelector('[data-reading-value]');
  if (!meter || !value || !window.requestAnimationFrame) return;
  let pending = false;
  let previous = -1;
  function paint() {
    pending = false;
    const available = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const progress = available ? Math.max(0, Math.min(1, scrollY / available)) : 0;
    value.style.transform = `scaleX(${progress})`;
    const percent = Math.round(progress * 100);
    if (percent !== previous) { meter.setAttribute('aria-valuenow', String(percent)); previous = percent; }
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(paint); } }
  window.addEventListener('scroll', schedule, { passive:true });
  window.addEventListener('resize', schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
  meter.hidden = false;
  schedule();
})();
