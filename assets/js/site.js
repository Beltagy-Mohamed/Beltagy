(() => {
  'use strict';

  const egyptian = document.documentElement.lang.toLowerCase().startsWith('ar');
  const modes = egyptian ? {
    vision: 'صورة ← model ← مراجعة بشرية',
    models: 'تدريب ← اختبار ← مقارنة قبل تفسير النتيجة',
    data: 'سؤال ← تحليل ← قرار',
  } : {
    vision: 'Image → model → human review',
    models: 'Train → test → compare before interpreting',
    data: 'Question → analysis → decision',
  };

  const toggle = document.getElementById('nav-toggle');
  const navigation = document.getElementById('primary-nav');
  const year = document.querySelector('[data-current-year]');
  if (year) year.textContent = String(new Date().getFullYear());
  initializeProjectFilters();
  initializeApproachExplorer();
  if (!toggle || !navigation) return;

  function initializeProjectFilters() {
    const controls = document.querySelector('[data-project-filters]');
    const projects = [...document.querySelectorAll('[data-project-category]')];
    if (!controls || projects.length === 0) return;
    const buttons = [...controls.querySelectorAll('button[data-filter]')];
    const status = document.querySelector('[data-filter-status]');
    controls.hidden = false;

    function applyFilter(button) {
      const category = button.dataset.filter;
      let visible = 0;
      for (const project of projects) {
        project.hidden = category !== 'all' && project.dataset.projectCategory !== category;
        if (!project.hidden) visible += 1;
      }
      for (const control of buttons) control.setAttribute('aria-pressed', String(control === button));
      if (status) status.textContent = egyptian
        ? (visible === 2 ? 'مشروعين تقدر تستكشفهم' : `${visible} ${visible === 1 ? 'مشروع تقدر تستكشفه' : 'مشاريع تقدر تستكشفها'}`)
        : `${visible} ${visible === 1 ? 'project' : 'projects'} to explore`;
    }
    function revealProject(fragment) {
      let id;
      try { id = decodeURIComponent(fragment.replace(/^#/, '')); } catch { return; }
      const target = document.getElementById(id);
      const project = target && projects.find(item => item === target || item.contains(target));
      if (!project?.hidden) return;
      const all = buttons.find(button => button.dataset.filter === 'all');
      if (!all) return;
      applyFilter(all);
      target.scrollIntoView({ block:'start' });
    }
    controls.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-filter]');
      if (buttons.includes(button)) applyFilter(button);
    });
    window.addEventListener('hashchange', () => revealProject(location.hash));
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (link) revealProject(link.getAttribute('href'));
    });
    revealProject(location.hash);
  }

  function initializeApproachExplorer() {
    const explorer = document.querySelector('[data-approach-explorer]');
    const controls = explorer?.querySelector('[data-approach-controls]');
    const status = explorer?.querySelector('[data-approach-status]');
    if (!explorer || !controls || !status) return;
    const buttons = [...controls.querySelectorAll('button[data-approach-mode]')];
    if (buttons.length !== Object.keys(modes).length || buttons.some((button) => !modes[button.dataset.approachMode])) return;
    controls.hidden = false;
    controls.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-approach-mode]');
      if (!buttons.includes(button)) return;
      const mode = button.dataset.approachMode;
      explorer.dataset.mode = mode;
      status.textContent = modes[mode];
      for (const control of buttons) control.setAttribute('aria-pressed', String(control === button));
    });
  }

  const compactViewport = window.matchMedia('(max-width: 47.99rem)');
  const label = toggle.querySelector('[data-nav-label]');

  function setExpanded(expanded, restoreFocus = false) {
    toggle.setAttribute('aria-expanded', String(expanded));
    navigation.hidden = compactViewport.matches && !expanded;
    if (label) label.textContent = egyptian ? (expanded ? 'اقفل القائمة' : 'القائمة') : (expanded ? 'Close' : 'Menu');
    if (restoreFocus) toggle.focus();
  }

  function updateViewport() {
    const focusWasInNavigation = navigation.contains(document.activeElement);
    const focusWasOnToggle = document.activeElement === toggle;
    toggle.hidden = !compactViewport.matches;
    setExpanded(false);
    if (compactViewport.matches && focusWasInNavigation) toggle.focus();
    if (!compactViewport.matches && focusWasOnToggle) navigation.querySelector('a')?.focus();
  }

  toggle.addEventListener('click', () => {
    setExpanded(toggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && compactViewport.matches && toggle.getAttribute('aria-expanded') === 'true') {
      setExpanded(false, true);
    }
  });

  navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !compactViewport.matches) return;
    setExpanded(false);
    const destination = document.getElementById(link.hash.slice(1));
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!navigation.contains(event.target) && !toggle.contains(event.target)) setExpanded(false);
  });

  document.addEventListener('focusin', (event) => {
    if (!navigation.contains(event.target) && !toggle.contains(event.target)) setExpanded(false);
  });

  compactViewport.addEventListener('change', updateViewport);
  updateViewport();
})();
