# Chiranjeev Deka — Portfolio

Personal portfolio of Chiranjeev Deka, UI/UX designer. A static website: plain HTML, CSS and JavaScript, no build step and no frameworks.

## Pages

| File | Page |
|------|------|
| `index.html` | Home: intro, tools, projects |
| `projects.html` | All projects |
| `velix.html` | Velix banking app case study |

## Folder structure

```
css/
  tokens.css   design tokens: colours, font, radius (edit these to re-theme the site)
  base.css     shared by every page: reset, header, footer, buttons, animations
  home.css     index.html + projects.html
  velix.css    velix.html
js/
  intro.js     decides whether to show the "Welcome" intro (index.html only)
  main.js      scroll reveal + "Back to top" (every page)
assets/        images (WebP), icons (SVG), favicon
```

## Run it locally

Any static server works, for example:

```
npx http-server -p 5173
```

Then open http://localhost:5173.

## How sizing works

The designs are 1920px wide in Figma. `--u` in `base.css` equals one Figma pixel at the
current window width, so `calc(50 * var(--u))` is 50px on a 1920px screen and scales down.
`max(28px, …)` keeps text readable on small screens. Below 1100px and 760px, grids
switch to two columns and one column.

## Adding a project

1. Add a cover image to `assets/` (WebP, 16:9).
2. Copy a `<a class="project-card">` block in `index.html` and `projects.html`.
3. For a case study, copy `velix.html` and replace the content.

## Deploying

Upload the whole folder to any static host (GitHub Pages, Netlify, Vercel). No build needed.

## Before going live

- `404.html` is served by most static hosts (GitHub Pages, Netlify) for unknown URLs. It uses root paths (`/css/...`), so host the site at a domain root.
- Social previews need full URLs: once you have a domain, change each page's `og:image` to `https://your-domain/assets/velix-cover.webp`.
