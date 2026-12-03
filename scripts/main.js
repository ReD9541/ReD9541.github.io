/* =========================================================
   Ritesh Dhungel – GitHub portfolio
   Shared site logic (header/footer partials) + projects grid
   ========================================================= */

const GITHUB_USER = 'ReD9541';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 min – keeps us well under GitHub's 60 req/hour limit

const languageIcons = {
  JavaScript: 'fab fa-js',
  TypeScript: 'fas fa-code',
  Python: 'fab fa-python',
  HTML: 'fab fa-html5',
  CSS: 'fab fa-css3-alt',
  Java: 'fab fa-java',
  Ruby: 'fas fa-gem',
  PHP: 'fab fa-php',
  'C++': 'fas fa-code',
  'C#': 'fas fa-code',
};

/* ---------- Small helpers ---------- */

// Escape text before putting it into HTML (repo names/descriptions are user content)
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);
}

// Render Markdown safely: marked does NOT sanitise, so run it through DOMPurify
function renderMarkdown(md) {
  const html = window.marked ? marked.parse(md) : `<pre>${escapeHTML(md)}</pre>`;
  return window.DOMPurify ? DOMPurify.sanitize(html) : escapeHTML(md);
}

// atob() mangles non-ASCII characters; decode base64 as UTF-8 instead
function decodeBase64Utf8(b64) {
  const binary = atob(b64.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder('utf-8').decode(bytes);
}

// sessionStorage cache (wrapped – storage can be disabled or full)
function cacheGet(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { t, v } = JSON.parse(raw);
    return Date.now() - t < CACHE_TTL_MS ? v : null;
  } catch { return null; }
}
function cacheSet(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v: value })); } catch { /* ignore */ }
}

async function fetchGitHubAPI(path) {
  const cached = cacheGet(path);
  if (cached) return cached;

  const res = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    const err = new Error(`GitHub API error ${res.status}`);
    err.status = res.status;
    err.rateLimited = res.status === 403 || res.status === 429
      ? res.headers.get('x-ratelimit-remaining') === '0' || res.status === 429
      : false;
    err.resetAt = Number(res.headers.get('x-ratelimit-reset')) * 1000 || null;
    throw err;
  }
  const data = await res.json();
  cacheSet(path, data);
  return data;
}

/* ---------- Header / footer partials ---------- */

// Scripts inside HTML injected with innerHTML never run, so the behaviour
// that used to live in header.html / footer.html is wired up here instead.
async function loadPartial(url, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load ${url} (${res.status})`);
    container.innerHTML = await res.text();
  } catch (error) {
    console.error(error);
  }
}

function initHeaderAndFooter() {
  const year = document.getElementById('current-year');
  if (year) year.textContent = new Date().getFullYear();

  // Highlight the current page in the nav
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.getAttribute('href') === page) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ---------- Projects grid ---------- */

const readmeCache = new Map();

function fetchReadme(repo) {
  if (!readmeCache.has(repo)) {
    const p = fetchGitHubAPI(`/repos/${GITHUB_USER}/${encodeURIComponent(repo)}/readme`)
      .then((data) => renderMarkdown(decodeBase64Utf8(data.content)))
      .catch((err) => {
        readmeCache.delete(repo); // allow a retry later
        return err.status === 404
          ? '<p><em>No README available.</em></p>'
          : '<p><em>README could not be loaded right now.</em></p>';
      });
    readmeCache.set(repo, p);
  }
  return readmeCache.get(repo);
}

function languageClass(lang) {
  if (!lang) return 'language-Other';
  return `language-${lang.replace(/\+/g, 'Plus').replace(/#/g, 'Sharp').replace(/[^A-Za-z0-9-]/g, '')}`;
}

function createBadge(lang) {
  const icon = languageIcons[lang] || 'fas fa-code';
  return `<span class="language-badge ${languageClass(lang)}"><i class="${icon}" aria-hidden="true"></i> ${escapeHTML(lang || 'Other')}</span>`;
}

function createProjectCard(project) {
  const name = escapeHTML(project.name);
  const url = escapeHTML(project.html_url);
  const desc = escapeHTML(project.description || 'No description available.');
  const updated = new Date(project.pushed_at || project.updated_at).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short',
  });

  return `
    <div class="col-md-6 col-lg-4 fade-in">
      <div class="project-card" tabindex="0" role="button" aria-pressed="false"
           aria-label="${name}: press Enter to show or hide the README" data-repo="${name}">
        <div class="project-card-inner">
          <div class="project-card-front">
            <div>
              ${createBadge(project.language)}
              <h3 class="project-title h5">${name}</h3>
              <p class="project-desc">${desc}</p>
            </div>
            <div>
              <a href="${url}" target="_blank" rel="noopener noreferrer"
                 class="btn btn-success btn-sm" aria-label="View ${name} on GitHub (opens in a new tab)">View Repo</a>
              <div class="project-stats mt-3">
                <span title="Stars"><i class="fas fa-star" aria-hidden="true"></i> ${project.stargazers_count}</span>
                <span title="Forks"><i class="fas fa-code-branch" aria-hidden="true"></i> ${project.forks_count}</span>
                <span title="Last updated"><i class="far fa-clock" aria-hidden="true"></i> ${updated}</span>
              </div>
            </div>
          </div>
          <div class="project-card-back" inert>
            <h3 class="project-title h6">${name} – README</h3>
            <div class="readme-content"><p class="text-muted"><em>Loading README…</em></p></div>
            <a href="${url}#readme" target="_blank" rel="noopener noreferrer" class="small mt-2 d-inline-block">Open full README</a>
          </div>
        </div>
      </div>
    </div>`;
}

function setFlipped(card, flipped) {
  card.classList.toggle('is-flipped', flipped);
  card.setAttribute('aria-pressed', String(flipped));
  card.querySelector('.project-card-front').inert = flipped;
  card.querySelector('.project-card-back').inert = !flipped;

  if (flipped && !card.dataset.readmeLoaded) {
    card.dataset.readmeLoaded = 'true';
    fetchReadme(card.dataset.repo).then((html) => {
      card.querySelector('.readme-content').innerHTML = html;
    });
  }
}

function initProjectGrid() {
  const container = document.getElementById('project-cards');
  const filterSelect = document.getElementById('filter-language');
  const status = document.getElementById('project-status');
  if (!container) return;

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let allProjects = [];

  const setStatus = (html) => { status.innerHTML = html; };

  function render(projects) {
    container.innerHTML = projects.map(createProjectCard).join('');
    if (!projects.length) setStatus('<p class="text-center text-muted">No projects match this filter.</p>');
    else setStatus(`<p class="visually-hidden">Showing ${projects.length} project${projects.length === 1 ? '' : 's'}.</p>`);
  }

  function populateFilter(projects) {
    const langs = [...new Set(projects.map((p) => p.language).filter(Boolean))].sort();
    filterSelect.innerHTML = '<option value="all">All languages</option>';
    langs.forEach((lang) => filterSelect.add(new Option(lang, lang)));
    filterSelect.disabled = langs.length === 0;
  }

  // Event delegation – works for cards re-rendered by the filter
  if (canHover) {
    container.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.project-card');
      if (card && !card.contains(e.relatedTarget)) setFlipped(card, true);
    });
    container.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.project-card');
      if (card && !card.contains(e.relatedTarget)) setFlipped(card, false);
    });
  } else {
    container.addEventListener('click', (e) => {
      if (e.target.closest('a')) return; // let links work normally
      const card = e.target.closest('.project-card');
      if (card) setFlipped(card, !card.classList.contains('is-flipped'));
    });
  }
  container.addEventListener('keydown', (e) => {
    const card = e.target.closest('.project-card');
    if (!card || e.target !== card) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setFlipped(card, !card.classList.contains('is-flipped'));
    } else if (e.key === 'Escape') {
      setFlipped(card, false);
    }
  });

  filterSelect.addEventListener('change', () => {
    const lang = filterSelect.value;
    render(lang === 'all' ? allProjects : allProjects.filter((p) => p.language === lang));
  });

  (async () => {
    setStatus('<div class="text-center text-muted py-4"><div class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>Loading projects…</div>');
    try {
      const repos = await fetchGitHubAPI(`/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`);
      allProjects = repos
        .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== `${GITHUB_USER.toLowerCase()}.github.io`)
        .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at));
      populateFilter(allProjects);
      if (!allProjects.length) {
        setStatus('<p class="text-center text-muted">No public projects yet – check back soon.</p>');
        return;
      }
      render(allProjects);
    } catch (e) {
      const when = e.resetAt ? ` Try again after ${new Date(e.resetAt).toLocaleTimeString()}.` : '';
      setStatus(e.rateLimited
        ? `<p class="text-center text-warning">GitHub's hourly request limit has been reached.${escapeHTML(when)} You can still browse the projects <a href="https://github.com/${GITHUB_USER}?tab=repositories" target="_blank" rel="noopener noreferrer">on GitHub</a>.</p>`
        : `<p class="text-center text-danger">Projects could not be loaded (${escapeHTML(e.message)}). <a href="https://github.com/${GITHUB_USER}?tab=repositories" target="_blank" rel="noopener noreferrer">View them on GitHub</a>.</p>`);
    }
  })();
}

/* ---------- Boot ---------- */

document.addEventListener('DOMContentLoaded', async () => {
  initProjectGrid();
  await Promise.all([
    loadPartial('header.html', 'header-placeholder'),
    loadPartial('footer.html', 'footer-placeholder'),
  ]);
  initHeaderAndFooter();
});