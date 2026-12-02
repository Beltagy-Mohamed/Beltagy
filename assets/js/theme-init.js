(() => {
  'use strict';

  const root = document.documentElement;
  let preference = null;
  try {
    const saved = window.localStorage.getItem('beltagy-theme');
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {
    // Storage is optional; a first visit still follows the system theme.
  }
  const dark = !preference && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = preference || (dark ? 'dark' : 'light');
  root.dataset.themePreference = preference || 'system';
})();
