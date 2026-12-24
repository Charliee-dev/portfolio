# Chiranjeev Deka — Portfolio

Personal portfolio of Chiranjeev Deka, UI/UX designer. A static website: plain HTML, CSS and JavaScript, no build step and no frameworks.

## Pages

| File | Page |
|------|------|
| `index.html` | Home: interactive Velix demo, projects, about, tools |
| `projects.html` | All projects |
| `velix.html` | Velix banking app case study |
| `noire.html` | Noire menswear store case study |
| `404.html` | Page not found |

## Folder structure

```
css/
  tokens.css   design tokens: colours, font, radius (edit these to re-theme the site)
  base.css     shared by every page: reset, header, footer, buttons
  home.css     index.html + projects.html
  velix.css    velix.html + noire.html
  motion.css   page transitions and hover effects
js/
  intro.js     decides whether to show the "Welcome" intro (index.html only)
  main.js      home demo, section menu, image viewer, copy email, back to top
assets/        images (WebP), icons (SVG), favicon
```

## Run it locally

Any static server works, for example:

```
npx http-server -p 5173
```

Then open http://localhost:5173.

## How sizing works

Text and spacing scale smoothly with `clamp()`; `--pad`, `--section` and the type sizes are at
the top of `base.css`. Content stops growing at 1672px. Layouts change at 980px (home intro),
860px (one column, screens become a swipe row) and 760px (phone header and footer).

After changing CSS or JS, update the `?v=` value in every HTML file so browsers fetch it.

## Adding a project

1. Add a cover image to `assets/` (WebP, 1600x900) and an 800px-wide copy named `-800.webp`.
2. Copy an `<article class="project">` block in `index.html` and `projects.html`.
3. For a case study, copy `velix.html` and replace the content.

## Deploying

Pushing to `main` publishes to https://chiranjeevdeka.com through GitHub Pages. No build step.
`404.html` uses root paths (`/css/...`), so the site must stay at a domain root.
