# red9541.github.io

The page at <https://red9541.github.io/>: a list of my public code, and a small blog. My main site is <https://riteshd.site/>.

It's plain HTML, CSS and JavaScript, with nothing to build. The projects are written in `index.html`, and each has its own page in a folder named after its repository, such as `JellyTV/`. Pictures are in `img/`. When the page loads, it asks GitHub for the dates and adds any newer repositories under "Also on my GitHub".

## Write a post

1. Put the pictures in `blog/images/`.
2. Write the post in `blog/posts/<slug>.md`. `digital-images-blog-1.md` is a template to copy.
3. Add it to `blog/posts.json`:

   ```json
   {
     "slug": "my-post",
     "title": "My post",
     "date": "2026-12-28",
     "summary": "One line for the list.",
     "cover": "blog/images/my-cover.jpg",
     "coverAlt": "What the picture shows",
     "draft": false
   }
   ```

`"draft": true` keeps a post off the list.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Credits

The fonts are Cinzel and Rajdhani, under the [SIL Open Font License](fonts/OFL.txt). Posts are drawn with [marked](https://github.com/markedjs/marked) and [DOMPurify](https://github.com/cure53/DOMPurify).
