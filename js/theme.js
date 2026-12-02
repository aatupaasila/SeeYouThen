// SCRUM-27: let the customer choose between light and dark mode.
// The first visit follows the device's own setting; after that the
// customer's choice is remembered in localStorage.

const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
}

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  applyTheme(next);
});

applyTheme(document.documentElement.dataset.theme);
