# Hosting security follow-up

The repository is a static GitHub Pages site. It cannot itself control the Cloudflare proxy's HTTP response headers.

Status on 2026-11-29: HTTP now redirects to HTTPS (301). HTTPS responses still have no HSTS, nosniff, frame or permissions headers, and still send `Access-Control-Allow-Origin: *`. Apply the changes below in the Cloudflare zone for `chiranjeevdeka.com`.

In the repository itself: every page has a meta Content-Security-Policy with no inline scripts or styles (the homepage JSON-LD is allowed by hash), all external links use `rel="noopener noreferrer"`, there are no third-party scripts, fonts or trackers, `/.well-known/security.txt` gives a contact for reporting issues, and `.nojekyll` makes GitHub Pages serve files as they are.

## Recommended Cloudflare changes

1. Enable **Always Use HTTPS** (or an equivalent single redirect rule from `http://*chiranjeevdeka.com/*` to `https://chiranjeevdeka.com/$1`). Avoid adding a redirect loop and preserve the requested path/query.
2. Add a response-header transform rule for site responses to set:
   - `Strict-Transport-Security: max-age=31536000` after confirming HTTPS works on every subdomain in scope. Add `includeSubDomains` only if all subdomains are HTTPS-ready; do not enable preload casually.
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `X-Frame-Options: DENY` (the site does not need framing)
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
3. Remove `Access-Control-Allow-Origin: *` if it is being added by a Cloudflare transform. This site has no cross-origin API; public static assets do not require a wildcard CORS header for same-origin use.
4. Optionally move the CSP into a response header, which also allows `frame-ancestors 'none'` (not possible in a meta tag). Tested value for every page except the homepage, which also needs its JSON-LD hash from `index.html`:
   `default-src 'self'; base-uri 'self'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self'; font-src 'self'; style-src 'self'; style-src-attr 'none'; script-src 'self'; connect-src 'self'; upgrade-insecure-requests`
   Prefer a response-header `Content-Security-Policy` only after testing the complete page set. The current HTML has a meta CSP, including a hash for the homepage's inline JSON-LD. Header CSP is stronger and should be consolidated deliberately to avoid unintended blocking; do not blindly copy a generic policy.
5. Inspect Cloudflare's managed `robots.txt` settings before changing them. Current live behavior is Cloudflare-managed; ensure the final response preserves its crawler policy and includes `Sitemap: https://chiranjeevdeka.com/sitemap.xml` if the platform allows it.

## Verify after changes

- `http://chiranjeevdeka.com/` returns a redirect to the HTTPS homepage.
- HTTPS root, clean routes, case studies, 404, sitemap, favicon, résumé and images load successfully.
- Response headers are present on HTML responses and do not break the existing CSP, site styles or scripts.
- `https://chiranjeevdeka.com/robots.txt` preserves the intended Cloudflare bot policy and references the sitemap.

These settings require Cloudflare dashboard/account access; no API token or zone credential is stored in this repository.
