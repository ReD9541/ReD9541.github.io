// Lists the posts in blog/posts.json, or shows one of them (blog.html?post=<slug>)
const blog = document.getElementById('blog-root');

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const day = (iso) => el('p', { className: 'meta' }, el('time', { dateTime: iso },
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })));
const linkTo = (post, text = post.title) => el('a', { href: `/blog.html?post=${encodeURIComponent(post.slug)}` }, text);

async function get(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return res;
}

function showList(posts) {
  blog.replaceChildren(el('h1', {}, 'Blog'));
  if (!posts.length) {
    blog.append(el('p', { className: 'lead' }, 'Nothing here yet.'));
    return;
  }
  blog.append(el('ul', { className: 'posts' }, ...posts.map((p) => el('li', {},
    ...(p.cover ? [el('img', { src: `/${p.cover}`, alt: p.coverAlt || '', loading: 'lazy' })] : []),
    el('h2', {}, linkTo(p)), day(p.date), el('p', {}, p.summary || '')))));
}

async function showPost(posts, slug) {
  const i = posts.findIndex((p) => p.slug === slug);
  if (i < 0) {
    blog.replaceChildren(el('h1', {}, 'That post doesn’t exist'), el('p', {}, el('a', { href: '/blog.html' }, 'See all posts')));
    return;
  }
  const post = posts[i];
  const text = await (await get(`/blog/posts/${encodeURIComponent(slug)}.md`)).text();
  const body = el('div', { className: 'post' });
  body.innerHTML = DOMPurify.sanitize(marked.parse(text));
  document.title = `${post.title}: Ritesh (ReD)`;

  const more = el('nav', { className: 'more', ariaLabel: 'More posts' }, el('a', { href: '/blog.html' }, 'All posts'));
  if (posts[i + 1]) more.append(linkTo(posts[i + 1], `Older: ${posts[i + 1].title}`));
  if (posts[i - 1]) more.append(linkTo(posts[i - 1], `Newer: ${posts[i - 1].title}`));
  blog.replaceChildren(el('h1', {}, post.title), day(post.date), body, more);
}

(async () => {
  try {
    const posts = (await (await get('/blog/posts.json')).json())
      .filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
    const slug = new URLSearchParams(location.search).get('post');
    if (slug) await showPost(posts, slug);
    else showList(posts);
  } catch (e) {
    console.error(e);
    blog.replaceChildren(el('h1', {}, 'Blog'), el('p', {}, 'The posts didn’t load. Reload the page to try again.'));
  }
})();
