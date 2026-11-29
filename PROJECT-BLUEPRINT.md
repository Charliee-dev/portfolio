# Project blueprint

## Product and audience

A public personal portfolio for a UI/UX designer and front-end developer. Its audience includes recruiters, hiring teams, collaborators and prospective clients.

## Assumptions and open questions

- The site is informational and public; it does not need visitor accounts or private data.
- Contact is handled through a mail link; there is no server-side contact form.
- The 2026-11-29 redesign is the current approved direction: a design-canvas look (cool grey canvas, selection-blue accent, a "selected" hero headline) aimed at international clients and hiring teams.
- Cloudflare account access is needed to make host-level redirect and security-header changes.

## Roles and journeys

- Visitor: arrive at the homepage, review work and case studies, learn about the designer, download the résumé or contact them.
- Maintainer: edit static source/assets, review changes, publish through GitHub Pages and verify the deployed site.

## Pages and important states

- `/`: portfolio introduction and selected work.
- `/projects`: project index.
- `/about`: profile and contact.
- `/noire.html`, `/velix.html`: case studies.
- Unknown path: branded 404 page.
- Shared interactions: theme toggle, resizable hero headline, live local time, copy email, case-study reading progress and screenshot lightbox; reduced-motion preferences are respected.

## Features included / excluded

- Included: responsive portfolio pages, downloadable résumé, external project/profile links, SEO/social metadata and sitemap.
- Excluded by design: login, database, API, CMS, visitor tracking, payment, admin area and contact-form backend. There is no product need for these services.

## Data, integrations and privacy

No visitor data is submitted to a site backend. A mail link opens the visitor's configured email client. The site loads its own static assets; there are no runtime third-party JavaScript dependencies. Hosting and DNS are provided by GitHub Pages and Cloudflare.

## Security considerations

- Keep this static deployment free of credentials and private data.
- Preserve the restrictive page CSP and validate its inline script hash if the inline script changes.
- Enforce HTTPS redirects and response security headers at the edge/host.
- A static site has no server-side input, authentication, API or database surface to validate.
- Cloudflare currently serves a managed `robots.txt`; do not add a competing file without checking the resulting live policy.

## Design and Figma

The site was redesigned on 2026-11-29. Tokens and components live in `css/site.css`; keep new work consistent with them. Motion is limited to the hero's one load animation and responses to user actions.

## Architecture

Plain HTML pages, shared CSS files and vanilla JavaScript, deployed as static files. No build system, package manager, backend, environment variables or runtime dependencies are required.

## Verification and release

Parse the sitemap, check route and asset links (including trailing-slash paths), review semantic/accessibility and responsive behavior, inspect source for secrets and dependency manifests, then verify live routes/assets and the GitHub Pages deployment. Host-level Cloudflare changes require account access and separate verification.
