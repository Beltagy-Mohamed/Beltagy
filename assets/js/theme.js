(() => {
  'use strict';

  const root = document.documentElement;
  const valid = (value) => value === 'light' || value === 'dark';
  const bootstrapped = valid(root.dataset.theme);
  let preference = valid(root.dataset.themePreference) ? root.dataset.themePreference : null;
  if (!bootstrapped) {
    try {
      const saved = window.localStorage.getItem('beltagy-theme');
      if (valid(saved)) preference = saved;
    } catch {
      // A blocked storage API must not block this page's theme control.
    }
  }
  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const button = document.querySelector('[data-theme-toggle]');
  const label = button?.querySelector('[data-theme-label]');
  const icon = button?.querySelector('[data-theme-icon]');
  const egyptian = root.lang.toLowerCase().startsWith('ar');
  const name = egyptian ? 'الوضع الداكن' : 'Dark theme';

  function apply(theme) {
    if (root.dataset.theme !== theme) root.dataset.theme = theme;
    if (!button) return;
    const dark = theme === 'dark';
    button.setAttribute('aria-label', name);
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('title', egyptian
      ? (dark ? 'حوّل للوضع الفاتح' : 'حوّل للوضع الداكن')
      : (dark ? 'Switch to light theme' : 'Switch to dark theme'));
    if (label) label.textContent = name;
    if (icon) {
      icon.textContent = dark ? '☀' : '☾';
      icon.setAttribute('aria-hidden', 'true');
    }
  }

  apply(bootstrapped ? root.dataset.theme : preference || (media?.matches ? 'dark' : 'light'));
  root.dataset.themePreference = preference || 'system';
  if (button) {
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.themePreference = preference;
      apply(preference);
      try {
        window.localStorage.setItem('beltagy-theme', preference);
      } catch {
        // Keep the explicit choice in memory when persistence is unavailable.
      }
    });
    button.hidden = false;
  }
  function followSystem(event) {
    if (!preference) apply(event.matches ? 'dark' : 'light');
  }
  if (media?.addEventListener) media.addEventListener('change', followSystem);
  else if (media?.addListener) media.addListener(followSystem);
})();
