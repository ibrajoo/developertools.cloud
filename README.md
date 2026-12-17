# Developer Tools — 97 Free Tools That Run in Your Browser

Free, fast, private developer tools. No sign-up. No uploads.
Everything runs client-side in your browser — your data never leaves your device.

Live at https://developertools.cloud — open source under the MIT license.

## What you get

- **97 tools across categories incl. Encryption:** JSON & Data, Text & Code, Encoding & Hashing,
  Generators, SQL & Databases, Documents, Time, Color & Units, Validation, and more.
- **Most Popular:** JSON Formatter, Base64 Encoder/Decoder, Regex Tester,
  Text Diff Checker, JWT Decoder, SQL Formatter, Timestamp Converter,
  UUID Generator, Password Generator, JavaScript Formatter.
- **Zero tracking:** no analytics, no cookies, no external requests at runtime,
  no CDN dependencies. Nothing you paste into a tool is uploaded anywhere.

## Run locally

Open `index.html` — that's it. No build step, no server, no install.
The homepage catalogue works offline; keep the `assets/` folder next to it
so each tool can lazy-load its own builder (`assets/tools/<id>.js`) and any
library it needs on first use — no page downloads all 97 tools.
The per-tool pages (`/<tool-id>/`) load shared assets, so serve the folder
over HTTP (any static server) if you want those pages to work locally too.

## Tech

Static site, no backend. The homepage is one HTML file with the shared core
code inline; each of the 97 tools also has its own indexable page
(`/<tool-id>/`, e.g. `/regex/`, `/jwt/`) sharing cached `/assets/app.css` +
`/assets/app.js` (core only), so search engines can find every tool
directly. Each tool's builder lives in `assets/tools/<id>.js` and loads on
demand, as do libraries (js-yaml, marked, DOMPurify, fast-xml-parser, jsQR,
JsBarcode and more) from `assets/lib-*.js` — all same-origin, no CDN calls
at runtime.

## Contributing

Found a bug or missing a tool? Open an issue or a PR — every tool is plain
client-side JavaScript, so contributions stay small and reviewable.

## License

[MIT](LICENSE) — use it, fork it, build on it.
