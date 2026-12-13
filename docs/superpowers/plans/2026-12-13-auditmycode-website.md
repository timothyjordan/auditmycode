# AuditMyCode.dev website implementation plan

- **Date:** 2026-12-13
- **Linear Issue:** `TJ-2329`
- **Design Spec:** `docs/superpowers/specs/2026-12-13-auditmycode-website-design.md`
- **Visual Authority:** `PRODUCT.md`, `DESIGN.md`
- **Branch:** `feat/auditmycode-website`

## Task list

### Task 1: Repo hygiene and self-hosted fonts
- Add `site/dist/` and `site/.wrangler/` to `.gitignore`.
- Fetch and self-host Latin WOFF2 font files into `site/src/fonts/` for:
  - `Chakra Petch` (700)
  - `IBM Plex Sans` (400, 500, 600)
  - `JetBrains Mono` (400, 500, 700)
- Record SIL OFL 1.1 license attribution in `site/src/fonts/LICENSE.txt` and `THIRD_PARTY_NOTICES.md`.
- Commit atomically.

### Task 2: Cloudflare Worker, Wrangler config, shared security headers, and brand SVG assets
- Create `site/src/security-headers.mjs` exporting canonical CSP and security headers plus a formatter for `_headers`.
- Create `site/worker.mjs` handling:
  - `301` redirect from `/how-it-works/` to `/how-it-works` (preserving query string).
  - `Accept: text/markdown` negotiation on `/` and `/how-it-works` serving `/index.md` and `/how-it-works.md` with `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept`, and shared security headers.
  - Delegation of browser HTML requests on `run_worker_first` routes to `env.ASSETS.fetch(request)` with `Vary: Accept` and shared security headers attached.
- Create `site/wrangler.jsonc` (`name: "auditmycode"`, `main: "./worker.mjs"`, `assets.directory: "./dist"`, `html_handling: "drop-trailing-slash"`, `not_found_handling: "404-page"`, `run_worker_first: ["/", "/how-it-works", "/how-it-works/"]`, `custom_domain: true` on `auditmycode.dev`).
- Create `site/src/favicon.svg` (yellow-and-black hazard frame + white knockout + bold red `/>` mark) and `site/src/og-image.svg` (1200x630 social card matching the A+C poster hero).
- Commit atomically.

### Task 3: Author and lint `/how-it-works` and `/index.md` using `tjwrite`
- Draft `site/src/content/how-it-works.md` directly from the 5-section plan in the design spec, verified against `skills/auditmycode/SKILL.md`, `skills/auditmycode/scripts/*`, and `skills/auditmycode/references/*`.
- Draft `site/src/content/index.md` as the clean agent-facing Markdown mirror of `/`.
- Run `python3 /home/antigravity/timothyjordan/tjwrite/skills/tjwrite/scripts/lint_prose.py --genre docs site/src/content/how-it-works.md site/src/content/index.md` and fix every finding until both pass cleanly.
- Commit atomically.

### Task 4: Build static site styles, hero canvas/Quick Start JS, and zero-dep Node builder (`site/build.mjs`)
- Create `site/src/styles/main.css` implementing all `DESIGN.md` tokens, self-hosted `@font-face` declarations, top 10px hazard trim, navbar (`AuditMyCode`, `How It Works`, GitHub icon link, `v0.1.0 · ALPHA`, `TRACKING` toggle), A+C hero poster (stacked `AUDIT / YOUR / CODE`, tilted dark-graphite frame bezel, two-step Quick Start, slashed `AuditMyCode.dev` hazard banner, uniform gold 6-stage strip, static 6px bottom VHS color trim), below-the-fold sections, calm `Read` layout for `/how-it-works`, and 3-column footer (`Apache-2.0` + `For Agents`).
- Create `site/src/js/site.js` handling the 3-plane dashed glowing louver corridor canvas, deliberate bounded VHS tracking tear/dropouts, navbar `TRACKING` toggle + `prefers-reduced-motion` compliance, two-step Quick Start (`READ-ONLY` vs `ALMOST-YOLO` swapping only step 2), two-frame `CO-CO-COPIED!` stutter, and code-block copy buttons on `/how-it-works`.
- Create `site/build.mjs` assembling `site/dist/` (`index.html`, `how-it-works/index.html`, `404.html`, `index.md`, `how-it-works.md`, `llms.txt`, `sitemap.md`, `sitemap.xml`, `favicon.svg`, `og-image.svg`, `_headers`, `styles/`, `js/`, `fonts/`).
- Commit atomically.

### Task 5: Black-box site test suite and GitHub Actions CI + Cloudflare deploy workflows
- Create `site/site.test.mjs` verifying all Section 8 black-box acceptance criteria: dist manifest completeness, zero broken internal links, exact brand invariants, zero em-dashes, `_headers` and `worker.mjs` header parity, `/how-it-works/` `301` canonicalization, and `Accept: text/markdown` content negotiation.
- Update `.github/workflows/ci.yml` to add a `site` build + test job alongside existing skill checks.
- Create `.github/workflows/deploy-site.yml` deploying `site/` to Cloudflare Workers on push to `main` (and `workflow_dispatch`) with SHA-pinned `actions/checkout`, `actions/setup-node`, and `cloudflare/wrangler-action`.
- Commit atomically.

### Task 6: Verification, `impeccable` audit/refresh, visual preview, and PR
- Run `node --test skills/auditmycode/scripts/*.test.mjs`, `node site/build.mjs`, `node --test site/site.test.mjs`, and `tjwrite` prose lint.
- Run `.agents/skills/impeccable/scripts/impeccable detect --json --changed` and fix any findings.
- Refresh `DESIGN.md` (removing pre-implementation seed comment) and generate `.impeccable/design.json` sidecar matching rendered CSS tokens.
- Verify live desktop (`1440px`) and mobile (`390px`) renders of `/` and `/how-it-works` in browser and deliver a self-contained side-pane preview artifact (`dev-server-preview`).
- Push `feat/auditmycode-website`, open PR with step-by-step verification instructions, update Linear `TJ-2329` to `In Review`, confirm GitHub Actions checks pass, and stop before merge.
