# ReD9541.github.io

Personal site of Ritesh Dhungel, hosted on GitHub Pages: <https://red9541.github.io/>, AI created.

- **Projects** (`index.html`) – public GitHub repositories, loaded live from the GitHub API, with a language filter and each repo's README on the back of its card.
- **Blog** (`blog.html`) – blog posts for Digital Images Assessment 1, written in Markdown.

## Writing a blog post

1. Add images to `blog/images/`.
2. Create `blog/posts/<slug>.md` (Markdown).
3. Add an entry to `blog/posts.json`:

   ```json
   {
     "slug": "my-post",
     "title": "My post",
     "date": "2026-12-03",
     "summary": "One-line summary shown on the blog list.",
     "tags": ["Digital Images"],
     "cover": "blog/images/my-cover.jpg",
     "coverAlt": "What the cover image shows",
     "draft": false
   }
   ```

   Set `"draft": true` to hide a post without deleting it.

## Running it locally

The header, footer and blog posts are loaded with `fetch()`, which browsers block on `file://`
URLs. Serve the folder instead:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Structure

```
index.html        Projects page
blog.html         Blog list + single post view (?post=<slug>)
header.html       Shared header (injected by scripts/main.js)
footer.html       Shared footer
404.html          GitHub Pages not-found page
css/style.css     Site styles
scripts/main.js   Header/footer loading, GitHub projects grid
scripts/blog.js   Blog rendering
blog/             posts.json, posts/*.md, images/
```

Notes: the GitHub API allows 60 unauthenticated requests per hour per visitor, so responses are
cached in `sessionStorage` for 30 minutes and READMEs are only fetched when a card is flipped.
Markdown is sanitised with DOMPurify before it is shown.