/* Blog: lists posts from blog/posts.json and renders a single post from Markdown.
   Depends on escapeHTML() and renderMarkdown() from main.js (load main.js first). */

const POSTS_INDEX = 'blog/posts.json';

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return isNaN(d) ? escapeHTML(iso) : d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

async function getPosts() {
  const res = await fetch(POSTS_INDEX, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load ${POSTS_INDEX} (${res.status})`);
  const posts = await res.json();
  return posts.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}

function renderList(root, posts) {
  document.title = 'Blog | Ritesh Dhungel';
  if (!posts.length) {
    root.innerHTML = '<p class="text-center text-muted">No posts yet.</p>';
    return;
  }
  root.innerHTML = `
    <h1 class="h2 fw-semibold text-center mb-4">Blog</h1>
    <div class="row g-4">
      ${posts.map((p) => `
        <div class="col-md-6">
          <article class="card h-100 shadow-sm blog-card">
            ${p.cover ? `<img src="${escapeHTML(p.cover)}" class="card-img-top" alt="${escapeHTML(p.coverAlt || '')}" loading="lazy">` : ''}
            <div class="card-body d-flex flex-column">
              <p class="text-muted small mb-1"><time datetime="${escapeHTML(p.date)}">${formatDate(p.date)}</time></p>
              <h2 class="h5 card-title">
                <a class="stretched-link text-decoration-none" href="blog.html?post=${encodeURIComponent(p.slug)}">${escapeHTML(p.title)}</a>
              </h2>
              <p class="card-text">${escapeHTML(p.summary || '')}</p>
              ${(p.tags || []).length ? `<div class="mt-auto">${p.tags.map((t) => `<span class="badge text-bg-light border me-1">${escapeHTML(t)}</span>`).join('')}</div>` : ''}
            </div>
          </article>
        </div>`).join('')}
    </div>`;
}

async function renderPost(root, posts, slug) {
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) {
    root.innerHTML = '<p class="text-center">Post not found. <a href="blog.html">Back to all posts</a></p>';
    return;
  }
  const post = posts[index];
  const res = await fetch(`blog/posts/${encodeURIComponent(post.slug)}.md`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load the post (${res.status})`);
  const body = renderMarkdown(await res.text());
  document.title = `${post.title} | Ritesh Dhungel`;

  const newer = posts[index - 1];
  const older = posts[index + 1];
  root.innerHTML = `
    <article class="blog-post mx-auto">
      <p class="mb-3"><a href="blog.html">&larr; All posts</a></p>
      <header class="mb-4">
        <h1 class="fw-bold">${escapeHTML(post.title)}</h1>
        <p class="text-muted"><time datetime="${escapeHTML(post.date)}">${formatDate(post.date)}</time></p>
      </header>
      <div class="post-body">${body}</div>
      <nav class="d-flex justify-content-between border-top pt-3 mt-5" aria-label="More posts">
        <span>${older ? `<a href="blog.html?post=${encodeURIComponent(older.slug)}">&larr; ${escapeHTML(older.title)}</a>` : ''}</span>
        <span>${newer ? `<a href="blog.html?post=${encodeURIComponent(newer.slug)}">${escapeHTML(newer.title)} &rarr;</a>` : ''}</span>
      </nav>
    </article>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('blog-root');
  try {
    const posts = await getPosts();
    const slug = new URLSearchParams(location.search).get('post');
    if (slug) await renderPost(root, posts, slug);
    else renderList(root, posts);
  } catch (e) {
    console.error(e);
    root.innerHTML = `<p class="text-center text-danger">${escapeHTML(e.message)}</p>`;
  }
});