// Runs before the first paint, so a dark page never flashes white.
// A file of its own, because the security rules of the server allow no scripts inside the page.
try {
  if (localStorage.getItem('tripmate-theme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
    document.querySelector('meta[name=theme-color]').content = '#0b161a';
  }
} catch {}
