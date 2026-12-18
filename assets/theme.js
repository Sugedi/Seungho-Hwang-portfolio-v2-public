const themeMedia = matchMedia('(prefers-color-scheme: dark)');
function readPortfolioTheme() {
  try {
    const value = localStorage.getItem('portfolio-theme');
    if (['light', 'dark', 'classic'].includes(value)) return value;
  } catch {}
  return 'system';
}
function applyPortfolioTheme(preference) {
  document.documentElement.dataset.theme = preference === 'system' ? (themeMedia.matches ? 'dark' : 'light') : preference;
}
applyPortfolioTheme(readPortfolioTheme());
