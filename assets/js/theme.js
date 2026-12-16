// Small synchronous initializer prevents a theme flash before the stylesheet loads.
try {
  const saved = localStorage.getItem('meet-theme');
  document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  document.documentElement.dataset.motion = localStorage.getItem('meet-motion') === 'paused' ? 'paused' : 'auto';
} catch { document.documentElement.dataset.theme = 'dark'; }
