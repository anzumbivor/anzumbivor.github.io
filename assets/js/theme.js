// Apply the saved choice before the browser paints any content.
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem('theme'); } catch {}
  function refresh() {
    document.documentElement.dataset.theme = preference || (system.matches ? 'dark' : 'light');
  }
  refresh();
  system.addEventListener('change', refresh);
  window.toggleTheme = () => {
    preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', preference); } catch {}
    refresh();
  };
})();
