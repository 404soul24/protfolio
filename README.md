# Anass Bafakir — Portfolio

Static portfolio site for **Anass Bafakir** ([@404soul24](https://github.com/404soul24)).
No build step, no dependencies, no framework: just `index.html`, `styles.css`, and `app.js`.
Projects load at runtime from the public GitHub REST API.

## Preview locally

Double-click `index.html`, or serve the folder so the API call runs like it will in production:

```sh
# any one of these, then open the printed URL
python -m http.server 8000
npx serve .
```

Opening the file directly works too (`file://` is fine — the GitHub API sends `Access-Control-Allow-Origin: *`).

## Deploy to GitHub Pages

1. Create a new **public** repository on GitHub, e.g. `404soul24.github.io` (user site) or `portfolio` (project site).
2. Push this folder to it:

   ```sh
   git remote add origin https://github.com/404soul24/<repo>.git
   git push -u origin main
   ```

3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. The site goes live at `https://404soul24.github.io/` (user site) or `https://404soul24.github.io/<repo>/` (project site), usually within a minute.

Nothing needs to be built, so no Actions workflow is required.

## Pin (or feature) specific projects

Edit `PINNED_REPOS` near the top of `app.js`:

```js
const PINNED_REPOS = ["wheres-waldo", "BlogAPI", "Shopping-Cart"];
```

Names are matched case-insensitively and appear first, in the order listed. Any remaining repos follow, most recently updated first, up to `MAX_PROJECTS` (default 12). Leave the array empty to show everything by recency.

## Failure behaviour

If the GitHub API fails or the 60-requests-per-hour unauthenticated rate limit is hit, the Projects section shows a short message and a **View all projects on GitHub** link instead of cards. The link is always present. With JavaScript disabled, a `<noscript>` note points to the GitHub repositories tab.

## Notes

- The GitHub profile exposes no public email, website, or LinkedIn, so none are shown. Add a link to `.hero-links` in `index.html` if that changes.
- Forks are filtered out; repos without a description get a short fallback line rather than being hidden.
