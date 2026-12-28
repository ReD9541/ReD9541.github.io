// Themes, shared by every page
const root = document.documentElement;
const picks = document.querySelectorAll('[data-pick]');
const pageColour = { contract: '#110C1B', haruki: '#FFF5F7', neutral: '#F3F4F6' };

function showTheme(name) {
  root.dataset.theme = name;
  document.querySelector('meta[name=theme-color]').content = pageColour[name];
  picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === name)));
  document.querySelectorAll('[data-shot]').forEach((i) => {
    const src = `/img/${i.dataset.shot}-${name}.webp`;
    if (i.getAttribute('src') !== src) i.src = src;
  });
}

picks.forEach((b) => b.addEventListener('click', () => {
  showTheme(b.dataset.pick);
  try { localStorage.theme = b.dataset.pick; } catch { /* storage is off */ }
}));
showTheme(root.dataset.theme);
document.querySelector('.themes').hidden = false;

// The list in index.html works by itself. GitHub adds the dates and any newer repositories.
const USER = 'ReD9541';
const HIDE = [USER, `${USER}.github.io`];

async function loadRepos() {
  const key = 'repos';
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved && Date.now() - saved.at < 30 * 60 * 1000) return saved.repos;
  } catch { /* nothing usable saved */ }
  const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`);
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const repos = (await res.json()).map(({ name, description, html_url, pushed_at, fork, archived }) =>
    ({ name, description, html_url, pushed_at, fork, archived }));
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), repos })); } catch { /* storage is off */ }
  return repos;
}

async function fillRepos() {
  const list = document.querySelector('.repos');
  if (!list) return;
  const repos = await loadRepos();
  const listed = new Set();
  list.querySelectorAll('[data-repo]').forEach((row) => {
    listed.add(row.dataset.repo);
    const repo = repos.find((r) => r.name === row.dataset.repo);
    if (repo) row.querySelector('.when').textContent = `, updated ${new Date(repo.pushed_at).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}`;
  });

  const others = repos.filter((r) => !listed.has(r.name) && !HIDE.includes(r.name) && !r.fork && !r.archived);
  if (!others.length) return;
  const also = document.querySelector('.also');
  also.querySelector('ul').append(...others.map((r) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = r.html_url;
    link.textContent = r.name;
    item.append(link);
    if (r.description) item.append(`: ${r.description}`);
    return item;
  }));
  also.hidden = false;
}
fillRepos().catch(console.error);
