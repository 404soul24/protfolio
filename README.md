# Anass Bafakir — Portfolio

Static portfolio site for **Anass Bafakir** ([@404soul24](https://github.com/404soul24)), live at
<https://404soul24.github.io/protfolio/>.

No build step, no dependencies: `index.html`, `styles.css`, and `app.js`. The layout follows a
minimal shape (short hero, then a project list), inspired by [Nexvyn/atelier](https://github.com/Nexvyn/atelier)
(MIT) — no template code or assets were copied. Projects are 404soul24's public GitHub repos,
pulled live from the GitHub REST API, each row showing a monogram mark, the repo name, stars, a
one-line description, and a link to the repo.

## Preview locally

```sh
python -m http.server 8000
```

Open <http://localhost:8000/>. Double-clicking `index.html` also works (`file://` is fine — the
GitHub API sends `Access-Control-Allow-Origin: *`).

## Deploy

GitHub Pages is configured to serve the `main` branch at `/ (root)`:

```sh
git push origin main
```

Pages rebuilds on its own; the site is live at <https://404soul24.github.io/protfolio/> within a
minute or two. Nothing needs to be built.

## Customize

- **Hero wording** (`index.html`): the eyebrow and intro paragraph are placeholders until the
  owner supplies final copy. There is no role, location, or stack claim anywhere on the page.
- **Featured projects** (`app.js`): add repo names to `PINNED_REPOS` to show them first
  (case-insensitive, in listed order). `MAX_PROJECTS` caps how many rows render (default 12).
- **Forks** are filtered out; archived repos are included.

## Failure behaviour

If the GitHub API fails or the 60-requests-per-hour unauthenticated rate limit is hit, the
Projects section shows a short message instead of rows, and the "All repositories on GitHub"
link is always available. With JavaScript disabled, a `<noscript>` note points to the GitHub
repositories tab.
