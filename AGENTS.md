# AGENTS.md — developertools.cloud

Guidance for AI agents working in this repository. Read this before changing anything.

## What this project is

97 free developer tools that run entirely in the browser — no server, no uploads, no tracking. Live at https://developertools.cloud, hosted on GitHub Pages, MIT licensed. The zero-tracking claim is the product; protect it above features.

## Architecture

- Homepage `index.html` inlines the shared core (helpers, registry, catalogue, search) and works offline for browsing (`file://` keeps hash routing); opening a tool lazy-loads `assets/tools/<id>.js` (and any `assets/lib-*.js` it needs) relative to the page, so the `assets/` folder must sit next to `index.html` — a missing file shows a clear error, never a blank tool.
- Each tool also has a static page at `/<tool-id>/index.html` (97 pages) sharing `assets/app.css` and core `assets/app.js` (no tool builders; each builder lazy-loads from `assets/tools/<id>.js` on open), with unique title/meta/canonical/OG/JSON-LD, an H1, About/How-to/Privacy content, FAQs with FAQPage JSON-LD, and related-tool links.
- Clean URLs only: `/jwt/`, never `/jwt/#jwt`. Legacy `/#jwt` redirects via `location.replace`. Clean-URL mode is gated to http(s) on developertools.cloud / www / localhost.
- `sitemap.xml` lists 102 URLs (homepage + 97 tools + /privacy/ /about/ /contact/ /terms/). Keep it in sync when tools change.
- Tabs order: All (default) → Most Popular → Encryption → remaining categories.

## Hard rules

- **Everything in this project is in English** — code, copy, commits, docs, anything on GitHub or any platform.
- **No server processing, no uploads, no tracking, no analytics, no cookies, no CDN calls at runtime.** Libraries are local. Ads/cookie banner/ads.txt were removed deliberately; re-adding any of them invalidates the no-tracking claim.
- Internal labels never face users: no Wave numbers, no tool numbers, no "97 of 124 planned" copy anywhere in the UI.
- Encryption exclusions: no PGP, BIP39, DES, 3DES, RC4, ECB, or CBC tools. State honest limits: AES password loss is irreversible; X.509 "valid" means format/dates only; MD5/SHA-1 are not for security; lightweight formatters are not Prettier/Terser.
- `og:image` / `twitter:image` point to `https://developertools.cloud/og-image.png`. It must stay PNG — SVG share images do not render on X/Facebook/WhatsApp/Discord.
- BreadcrumbList JSON-LD uses `"item"`, not `"url"`, for each step's link (Google requirement).
- **CSP hashes:** `index.html` carries a Content-Security-Policy meta whose `script-src` allowlists each inline script by `sha256-…` hash. Any edit to an inline script in `index.html` — even one character — requires recomputing that script's hash (base64 SHA-256 of the exact bytes between the script tags, no trimming) and updating the CSP meta in the same push, or the browser blocks the script and the homepage renders empty (this happened 2026-12-16). Tool pages and `404.html` load external `assets/app.js` (`'self'`) and have no inline-script hashes, so edits there do not affect CSP.
- The push route (`push-files`) is **text-only**: binary files pushed through it are stored as literal text and corrupt. Never push PNG/ICO/binary through it.
- The GitHub App integration cannot create repositories and cannot create `.github/workflows/` files (403, no workflows permission). The owner creates repos and uploads binaries manually via the web UI.

## How to verify

- Headless/jsdom load of homepage and changed tool pages with zero errors (note: `crypto.subtle` errors under jsdom are jsdom-only; real browsers on HTTPS are fine).
- Live checks after Pages redeploy: changed pages serve the new content, canonicals correct, no broken internal links, sitemap still lists 102 URLs.
- A cached fetch can be stale — distinguish cache from real state before concluding a deploy failed.
- Verify the remote head before pushing; an expired approval card means nothing was pushed, not that the work failed.
