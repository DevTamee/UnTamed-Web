const themeToggle = document.getElementById('themeToggle');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem('untamed-theme');
} catch (error) {
  // Storage blocked: use the device setting
}
applyTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem('untamed-theme', next);
  } catch (error) {
    // Theme still changes, it just is not remembered
  }
});

// Match the page to the picked biome
const biomeCards = document.querySelectorAll('.biome-card');
const biomeObserver = new MutationObserver(() => {
  const selected = document.querySelector('.biome-card.selected');
  if (selected === null) {
    delete document.documentElement.dataset.biome;
  } else {
    document.documentElement.dataset.biome = selected.dataset.biome;
  }
});
biomeCards.forEach((card) => biomeObserver.observe(card, { attributes: true, attributeFilter: ['class'] }));
