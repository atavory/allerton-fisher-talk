# Allerton talk

Static Reveal.js slides for **Fisher Simplicity in KANs and MLPs**.

## Preview locally

Use a local HTTP server rather than opening `index.html` directly:

```bash
cd allerton-talk
python3 -m http.server 8080
```

Open <http://localhost:8080>. Use left/right arrows to move between sections
and up/down arrows to move within a section. Press `S` for speaker view and `F`
for fullscreen.

## Put it on the web

The directory has no build step. Any static host works:

- **GitHub Pages:** make this directory the root of a repository, push it, then
  enable Pages from the `main` branch and `/ (root)`.
- **Netlify Drop:** drag the directory into <https://app.netlify.com/drop>.
- **Cloudflare Pages:** connect a repository, leave the build command empty,
  and set the output directory to `/`.

Reveal.js, MathJax, and the web fonts are pinned CDN dependencies. All charts
and diagrams are native HTML/SVG; the deck contains no embedded paper pages or
PDF figures.

## Structure

Each top-level `<section>` in `index.html` is a horizontal chapter. Nested
`<section>` elements are the vertical slides within it. Speaker notes live in
`<aside class="notes">` blocks.
