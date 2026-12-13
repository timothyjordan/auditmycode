# AuditMyCode.dev website design spec

- **Date:** 2026-12-13
- **Linear Issue:** `TJ-2329`
- **Status:** Draft (builder-checked, ready for user approval)
- **Visual Authority:** `PRODUCT.md` and `DESIGN.md` (captured with `pbakaus/impeccable`)
- **Writing Authority:** `tjwrite` (read from sibling repo `timothyjordan/tjwrite`; not vendored) + `blader/humanizer` + `vercel-labs/agent-skills#writing-guidelines`

## 1. Intent and why

AuditMyCode (`timothyjordan/auditmycode`) needs a dedicated public site at `https://auditmycode.dev` that does three jobs cleanly:

1. **Define what AuditMyCode actually is:** Make it immediately clear that AuditMyCode is an **orchestrating runbook for multiple audit skills and deterministic CLI scanners** to perform deep, evidence-backed codebase audits (not a single one-shot review prompt).
2. **Give developers an instant, honest path to try it:** Two-step Quick Start (install once, then run `/auditmycode` for a strictly read-only audit or `/auditmycode almost-yolo` for autonomous remediation that **stops before merge**), paired with a dedicated technical **How It Works** page (`/how-it-works`) explaining every stage, scanner, third-party skill hook, verifier gate, and safety invariant.
3. **Serve both humans and coding agents:** Match sibling sites `testbotpro.dev` and `ghostrail.dev` with a memorable, distinct aesthetic (1985 to 1987 *Max Headroom* broadcast/videocassette design with deliberate VHS glitches, zero avatar) and first-class agent-readability endpoints (`/llms.txt`, `/sitemap.md`, `/sitemap.xml`, and clean Markdown mirrors).

### Goals

- Ship a fast, accessible, responsive static website for `auditmycode.dev` in `site/`.
- Commit to the approved **A + C** 1986 videocassette poster + studio visual identity recorded in `DESIGN.md`.
- Deliver a thorough, source-grounded `/how-it-works` page authored in Timothy Jordan's technical docs voice using `tjwrite` and mechanically linted with `tjwrite/scripts/lint_prose.py --genre docs`.
- Deploy automatically to **Cloudflare Workers Static Assets** (`auditmycode` worker on active zone `auditmycode.dev`) via GitHub Actions on pushes to `main`.
- Keep CI fast and verifiable with deterministic build, link, HTML, Markdown mirror, and prose-lint checks.

### Non-goals

- Adding a web app, SaaS login, telemetry backend, or hosted audit runner.
- Building a multi-level documentation framework (Docusaurus, Mintlify, Starlight) for a focused 2-page site.
- Vendoring `tjwrite` into this repository (read directly from the sibling checkout when authoring/linting).
- Adding user testimonials, fabricated metrics, or unverified benchmark numbers.

### Anti-goals (failure conditions even if build succeeds)

- Any Max Headroom character, face, portrait, sunglasses, or avatar imagery.
- Unreadable body copy caused by scanlines, glitch overlays, or chromatic aberration over reading columns.
- Wiggling or distracting static trim elements (the bottom 6px VHS bar must remain stationary).
- Using `AMC` in the navbar or favicon, or using `NEVER AUTO-MERGES` instead of `STOPS BEFORE MERGE`.
- Any factual mismatch between `/how-it-works` and `skills/auditmycode/SKILL.md` or `skills/auditmycode/references/*.md`.
- Any em-dash (`—`) or spaced-hyphen substitute in site copy or documentation.

## 2. Approaches considered

### Approach 1: zero-dependency static site + tiny Node builder on Cloudflare Workers Static Assets (selected)

- **Structure:** Author source HTML partials/templates, CSS, ES modules, SVG assets, self-hosted WOFF2 fonts, and Markdown content under `site/src/`. A small zero-dependency Node.js script (`site/build.mjs`) assembles `site/dist/` (injecting shared navbar/footer, rendering `/how-it-works` from Markdown plus plain `.md` mirrors, generating `/llms.txt`, `/sitemap.md`, `/sitemap.xml`, and emitting `site/dist/_headers`).
- **Deployment:** `site/wrangler.jsonc` targets Cloudflare Workers Static Assets (`name: "auditmycode"`, `assets.directory: "./dist"`, `html_handling: "drop-trailing-slash"`, `run_worker_first: ["/", "/how-it-works", "/how-it-works/"]`, custom domain `auditmycode.dev`). A minimal Worker entry (`site/worker.mjs`) handles trailing-slash canonicalization, serves `text/markdown` when coding agents request `Accept: text/markdown`, and attaches the shared security headers plus `Vary: Accept` to responses it handles while leaving all subresources on free Static Assets.
- **Trade-offs:**
  - *Pros:* Zero frontend `node_modules` or lockfile bloat in a zero-dependency skill repo; matches the exact Cloudflare Workers architecture used by `testbotpro`, `ghostrail`, and `reporig`; instant builds (under 200 ms); testable with `node --test`.
  - *Cons:* Does not provide MDX component islands; fits a 2-page marketing + technical runbook site and leaves room to migrate later if docs grow past 15 pages.

### Approach 2: Astro static site on Cloudflare Workers Static Assets (rejected)

- **Structure:** Full Astro project under `site/` with Markdown/MDX layouts compiled into `site/dist/`.
- **Trade-offs:**
  - *Pros:* Built-in component layouts and MDX ergonomics for large documentation trees.
  - *Cons:* Introduces npm dependencies, a lockfile, and framework upgrade maintenance to a repository that intentionally ships zero runtime dependencies, for only two primary HTML routes.

**Decision:** Proceed with **Approach 1**.

## 3. Site architecture and routes

| Route | Mode (`impeccable`) | Purpose |
| :--- | :--- | :--- |
| `/` (`index.html`) | `Persuade` | Hero poster + two-step Quick Start, clear "runbook for multiple skills" explanation, Read-Only vs. Almost-Yolo comparison, 6-stage overview, cross-harness table, footer. |
| `/how-it-works` (`how-it-works/index.html`) | `Read` | Technical deep dive into how the AuditMyCode runbook orchestrates third-party skills, deterministic CLI scanners, parallel hunters, adversarial verification, systemic clustering, and Stage 6 remediation. |
| `/index.md` | Agent mirror | Clean Markdown mirror of the landing page overview, Quick Start commands, and links. |
| `/how-it-works.md` | Agent mirror | Clean Markdown mirror of the full `/how-it-works` technical guide (same canonical source). |
| `/llms.txt` | Agent index | Concise agent-readable directory following `llmstxt.org` conventions: what AuditMyCode is, install/invoke commands, core invariants, and links to `/index.md`, `/how-it-works.md`, and upstream `SKILL.md` on GitHub. |
| `/sitemap.md` | Agent sitemap | Plain Markdown table of every public page, Markdown mirror, and key repository source file. |
| `/sitemap.xml` | Crawler sitemap | Standard XML sitemap listing `https://auditmycode.dev/` and `https://auditmycode.dev/how-it-works`. |
| `/404.html` | Utility | Clean broadcast-styled "Signal Lost (404)" recovery page with links back to `/` and `/how-it-works`. |
| `/favicon.svg` | Brand asset | Yellow-and-black hazard frame + white knockout + bold red `/>` geometric mark. |
| `/og-image.svg` / `/og-image.png` | Social preview | 1200x630 Open Graph card matching the approved A+C hero composition. |

**Canonical URL and Markdown content negotiation (`site/worker.mjs`):**
- Canonical URLs omit trailing slashes for subpages: `https://auditmycode.dev/` and `https://auditmycode.dev/how-it-works`.
- `site/wrangler.jsonc` sets `"html_handling": "drop-trailing-slash"` and `"run_worker_first": ["/", "/how-it-works", "/how-it-works/"]` (our engineering call so HTML and Markdown negotiation both run cleanly while CSS/JS/WOFF2/SVG/MD stay on free Static Assets).
- When `GET /how-it-works/` arrives at `worker.mjs`, return a `301` redirect to `/how-it-works` (preserving query string if present) before content negotiation so both browsers and agents resolve the same canonical path.
- When `GET /` or `GET /how-it-works` includes `Accept: text/markdown` with quality >= `text/html`, fetch `/index.md` or `/how-it-works.md` from `env.ASSETS` and return it with `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept`, and the shared security headers.
- For all other requests reaching `worker.mjs` (`/` and `/how-it-works` HTML), delegate to `env.ASSETS.fetch(request)` and attach `Vary: Accept` plus the shared security headers (because Cloudflare ignores `_headers` on Worker-handled routes).

## 4. Navigation, hero, sections, and footer contract

### 4.1 Top navigation bar (shared on `/` and `/how-it-works`)

1. **Top edge trim:** Full-bleed `10px` yellow-and-black diagonal hazard stripe (`-52deg`).
2. **Left:** Signature brand lockup linking to `/`: yellow-and-black hazard-stripe border + white knockout box + bold red camel-case **`AuditMyCode`**. (No `AMC` abbreviation.)
3. **Right (exact items only):**
   - **`How It Works`** link to `/how-it-works` (active indicator when on `/how-it-works`).
   - **GitHub link** (`https://github.com/timothyjordan/auditmycode`) with inline GitHub mark SVG and clean GitHub-style pill/button treatment.
   - **Version badge:** **`v0.1.0 · ALPHA`** (monospace badge with subtle hazard-yellow or muted-slate trim).
   - **`TRACKING` toggle button** (`aria-pressed`): toggles deliberate VHS visual effects (`ON` vs. `CLEAN`), defaulting cleanly to off whenever `prefers-reduced-motion: reduce` is set.
4. **Explicitly excluded from top nav:** `6 Stages`, `Almost-Yolo`, `For Agents`.

### 4.2 Landing page (`/`) structure

1. **Hero (Approved A + C Poster Composition):**
   - Full-bleed `<canvas>` rendering the 3-plane dashed glowing louver corridor (rose-pink `#d85c94` left wall, mint-teal `#5ac8be` right wall, warm gold `#e8b84b` floor beams) with subtle breathing drift, occasional horizontal slice tear, and rare 1px canvas dropout dashes when `TRACKING` is on.
   - Subtle scanline layer and slow vertical tracking-bar sweep confined strictly to the hero container.
   - **Top-left (4 cols):** Stacked wide mint-teal display **`AUDIT` / `YOUR` / `CODE`** with subtle analog chroma offset. (Top-right above the frame stays completely clear; zero OSD badges.)
   - **Right centerpiece (8 cols):** Slightly tilted (`-1.8deg` desktop, `0deg` mobile) dark-graphite picture-frame bezel (`10px solid #363940`, inner hairline `#545864`) containing:
     - Headline: **`DEEP CODEBASE AUDIT`**
     - Subcopy: `"An orchestrating runbook for multiple audit skills and deterministic scanners. Runs pre-scans, isolated parallel hunters, and fresh adversarial verifiers that cross-examine every finding before it reaches your report or PRs."`
     - **Two-step Quick Start** with segmented **`READ-ONLY`** / **`ALMOST-YOLO`** mode toggle (`role="tablist"`):
       - **Row 1 (`1 · Install skill`):** Always static across both modes:
         `npx skills add timothyjordan/auditmycode --skill auditmycode` + `COPY` button.
       - **Row 2 (`2 · Give to your coding agent`):** Changes when toggling modes:
         - `READ-ONLY` (default): `/auditmycode` (`strictly read-only · stops at report`)
         - `ALMOST-YOLO`: `/auditmycode almost-yolo` (`fixes to green PRs · stops before merge`)
         - Primary red `COPY` button with two-frame stutter (`CO-CO-COPIED!`) when motion is enabled.
   - **Slashed Hazard Banner:** Full-bleed `-1.5deg` yellow-and-black diagonal hazard stripe band with centered white knockout plaque and bold red camel-case **`AuditMyCode.dev`**.
   - **Uniform 6-Stage Strip:** Centered mono sequence (`00 PRE-SCAN -> 01 LEDGER -> 02 HUNTERS -> 03 REFUTE-OR-PROMOTE -> 04 REPORT -> 05 HUMAN GATE`) styled uniformly in Louver Gold (`#e8b84b`) with identical color and weight for every stage. (No `"NOW ON NPX SKILLS"`.)
   - **Bottom VHS Trim:** `6px` static multi-color head-switch strip flush at the bottom of the hero (strictly no horizontal wiggle).

2. **Section 1: What AuditMyCode is (a runbook for multiple skills)**
   - Crisp explanation establishing the mental model: AuditMyCode is a **runbook**, not a replacement for specialized security or architecture skills. It discovers whichever audit skills (`security-audit`, `insecure-defaults`, `static-analysis`, `fp-check`, `logical-codebase-audit`, `linear`, `github`, `jira`) and CLI scanners (`opengrep`/`semgrep`, `gitleaks`, `trivy`, `zizmor`, `jscpd`, `vulture`, `ruff`, `knip`) are already installed in your environment, runs deterministic tools first, fans out parallel hunters, and routes every candidate through a fresh adversarial verifier.
   - Concrete 3-column anatomy strip: **Deterministic Scanners** + **Installed Third-Party Skills** + **Adversarial Verification Runbook**.

3. **Section 2: Two modes (Read-Only default vs. `almost-yolo`)**
   - Side-by-side comparison cards:
     - **Default Mode (`READ-ONLY`):** `/auditmycode` runs Stages 0 to 4 strictly read-only, writes `AUDIT-REPORT.md`, and stops at Stage 5 to ask which findings to file and where (Linear, GitHub Issues, Jira, or local Markdown/CSV/JSON).
     - **Opt-In Remediation (`STOPS BEFORE MERGE` hazard badge):** `/auditmycode almost-yolo` runs the full read-only audit first, verifies the Trust & Sandboxing Gate, fixes confirmed findings in priority order on focused branches/PRs, iterates CI and trusted reviews to green, and **stops before merge** with a plain-language summary (under 5 sentences) and risk note per PR.

4. **Section 3: The 6-stage pipeline at a glance**
   - Clean, scannable grid summarizing Stages 0 through 5 (plus optional Stage 6 `almost-yolo`), noting which stages modify files (none for 0 to 5; isolated branches/PRs only for Stage 6), with a direct link to **`Read the full technical walkthrough -> /how-it-works`**.

5. **Section 4: Works across coding harnesses**
   - Concise compatibility table mirroring `README.md`: Antigravity, Claude Code, OpenAI Codex (`$auditmycode`), Cursor, VS Code Copilot, OpenCode, and Gemini CLI, plus zero-dependency script requirements (`bash`, `git`, Node.js 18+).

### 4.3 Site footer (shared on `/` and `/how-it-works`)

Three clean columns on Broadcast Void (`#0c0d10`) separated by a crisp top rule:
1. **AuditMyCode:** Short one-line description + **Apache-2.0** license link (`https://github.com/timothyjordan/auditmycode/blob/main/LICENSE`) + `NOTICE` / `SECURITY.md` links.
2. **Documentation:** `Home` (`/`), `How It Works` (`/how-it-works`), `GitHub Repository` (`https://github.com/timothyjordan/auditmycode`), `SKILL.md Source` (`https://github.com/timothyjordan/auditmycode/blob/main/skills/auditmycode/SKILL.md`).
3. **For Agents:** Explicit machine-readable discovery links:
   - `llms.txt` (`/llms.txt`)
   - `sitemap.md` (`/sitemap.md`)
   - `sitemap.xml` (`/sitemap.xml`)
   - Markdown mirrors (`/index.md`, `/how-it-works.md`)

## 5. `tjwrite` 5-section page plan for `/how-it-works`

Following `tjwrite/skills/tjwrite/references/genre-docs.md` (Section 5) and `voice-core.md`, `/how-it-works` is designed before drafting:

1. **Overview:** A **Conceptual + Reference** technical deep dive explaining how AuditMyCode operates as a multi-skill, multi-stage codebase audit runbook from Stage 0 through Stage 6.
2. **Goal:** After reading `/how-it-works`, a senior engineer or coding agent can explain why AuditMyCode separates deterministic pre-scans, parallel lens hunting, and fresh adversarial verification, verify its read-only and trust-gate guarantees, and configure optional scanners and third-party skills for maximum coverage.
3. **Audiences:**
   - Skeptical staff and senior engineers evaluating whether AuditMyCode will spam false positives or run unsafe commands on their repo.
   - AI coding agents reading `/how-it-works.md` to understand the runbook's stages, artifacts (`coverage-ledger.json`, `findings.json`, `AUDIT-REPORT.md`), and cross-harness orchestration model.
4. **Content plan (ordered H2 outline + concrete artifacts):**
   - **H1:** `How AuditMyCode works`
   - **Opening lead:** Direct thesis framing AuditMyCode as a runbook orchestrating installed skills, deterministic CLIs, and adversarial subagents, with the four core invariants upfront.
   - **H2: A runbook that orchestrates your existing skills and scanners:** Concrete table mapping discovered third-party skills (`security-audit`, `insecure-defaults`, `static-analysis`, `fp-check`, `logical-codebase-audit`, `reversa`, `linear`, `github`, `jira`) and auto-detected CLI scanners (`opengrep`/`semgrep`, `gitleaks`, `trivy`, `zizmor`, `jscpd`, `vulture`, `ruff`, `knip`, `npm audit`, `cargo-audit`, `govulncheck`, `pip-audit`) to the stages that consume them.
   - **H2: Stage-by-stage execution flow (Stages 0 to 5):** Detailed walkthrough of Stage 0 (`prescan.sh`, `tool-status.tsv`, `--allow-repo-exec` opt-in boundary), Stage 1 (`architecture.md`, `coverage-ledger.json`, additive runs), Stage 2 (the 6 parallel specialist lenses and strict JSON candidate contract), Stage 3 (**Refute-or-Promote** fresh verifier kill mandate and proof rungs `confirmed`, `needs_validation`, `rejected`), Stage 4 (systemic clustering, `validate-findings.mjs`, `AUDIT-REPORT.md` plain-language summaries and merge risk notes), and Stage 5 (Human Review Gate and tracker-agnostic filing adapters).
   - **H2: How adversarial verification cuts false positives:** Side-by-side breakdown of the hunter vs. verifier separation rule, exact proof-rung definitions (`proven_by_test`, `reproduced`, `verified_by_source`, `needs_validation`, `disproved`), and why allowlist suppression files (`.gitleaksignore`, `.trivyignore`, `.semgrepignore`) are explicitly audited.
   - **H2: Stage 6: how `almost-yolo` works and why it stops before merge:** Concrete breakdown of Section 6.1 Trust & Sandboxing Gate (monotonic narrowing of repo instruction files), Section 6.2 repo workflow compliance, Section 6.3 priority ordering and `almost-yolo-progress.json`, isolated `git worktree` parallelism, CI/review green loop, and the hard `STOPS BEFORE MERGE` boundary.
   - **H2: Output directory layout and artifact schemas:** Concrete file tree of `<audit-dir>/` (`pre-scan/`, `discovered-skills.json`, `architecture.md`, `coverage-ledger.json`, `candidates/`, `findings.json`, `AUDIT-REPORT.md`, `almost-yolo-progress.json`) and the exact commands for `validate-findings.mjs` and `render-issue-body.mjs`.
   - **H2: Cross-harness orchestration:** Compact table showing how Antigravity, Claude Code, OpenAI Codex, Cursor, Copilot, OpenCode, and Gemini CLI map Stage 2, 3, and 6 subagents and persistent loops.
5. **Source verification and linting gate:**
   - Every filename, script flag, proof rung, scanner name, and command verified directly against `skills/auditmycode/SKILL.md`, `skills/auditmycode/scripts/*`, and `skills/auditmycode/references/*`.
   - Mechanically validated with `python3 /home/antigravity/timothyjordan/tjwrite/skills/tjwrite/scripts/lint_prose.py --genre docs site/src/content/how-it-works.md` (zero P0/P1 violations, zero em-dashes, zero dismissive words).

## 6. Cloudflare Workers deployment and GitHub Actions

### 6.1 Cloudflare Worker configuration (`site/wrangler.jsonc`)

Matches the active Cloudflare setup (`auditmycode.dev` zone active; all sibling `.dev` sites run as Cloudflare Workers):

```jsonc
{
  "name": "auditmycode",
  "main": "./worker.mjs",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "html_handling": "drop-trailing-slash",
    "not_found_handling": "404-page",
    "run_worker_first": ["/", "/how-it-works", "/how-it-works/"]
  },
  "routes": [
    {
      "pattern": "auditmycode.dev",
      "custom_domain": true
    }
  ]
}
```

- **Shared security headers ownership:** `site/src/security-headers.mjs` defines one canonical header table (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`). `site/build.mjs` writes `site/dist/_headers` from that table for static assets served directly by Cloudflare Assets, and `site/worker.mjs` applies the exact same table (plus `Vary: Accept`) to responses on the `run_worker_first` routes.

### 6.2 GitHub Actions workflows

1. **Extend `.github/workflows/ci.yml`** (runs on all PRs and pushes to `main`):
   - Keep existing skill unit tests, `prescan.sh` syntax check, and `SKILL.md` frontmatter validation.
   - Add a `site` job that runs `node site/build.mjs` and `node --test site/site.test.mjs` (verifying generated HTML, internal links, `/llms.txt`, `/sitemap.md`, `/sitemap.xml`, `.md` mirrors, favicon SVG, Worker content negotiation, `_headers` parity, and zero em-dashes in site copy).
2. **Add `.github/workflows/deploy-site.yml`** (deploys to Cloudflare Workers):
   - Triggers on `push` to `main` (filtered to `site/**`, `skills/auditmycode/**`, `DESIGN.md`, `.github/workflows/deploy-site.yml`) and `workflow_dispatch`.
   - Least-privilege `permissions: { contents: read }`.
   - Concurrency group `deploy-site` (`cancel-in-progress: false` so active deploys finish cleanly).
   - Steps (all third-party actions pinned to full commit SHAs matching `ci.yml`):
     1. `actions/checkout` (pinned SHA, `persist-credentials: false`)
     2. `actions/setup-node` (pinned SHA, Node 22)
     3. `node site/build.mjs` and `node --test site/site.test.mjs`
     4. `cloudflare/wrangler-action` (pinned SHA) with `workingDirectory: site`, `apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}`, `accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}`, `command: deploy`.
   - **Prerequisite setup note:** Repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` must be added in GitHub repository settings before the first push-to-`main` deploy succeeds.

## 7. Self-hosted fonts and asset strategy

- Self-host WOFF2 subsets for `Chakra Petch` (700/800), `IBM Plex Sans` (400/500/600), and `JetBrains Mono` (400/500/700) in `site/src/fonts/` (with matching OFL license attribution recorded in `THIRD_PARTY_NOTICES.md` and `site/src/fonts/LICENSE.txt`) so the site has **zero third-party font CDN requests**, fast render, and strict `default-src 'self'` CSP compatibility.

## 8. Verification oracle (black-box acceptance criteria)

Before opening the PR, verify all of the following independently:

1. **Automated checks:**
   - `node --test skills/auditmycode/scripts/*.test.mjs` passes (existing 22 skill tests).
   - `node site/build.mjs` succeeds cleanly with zero external dependencies.
   - `node --test site/site.test.mjs` verifies:
     - Required files exist in `site/dist/`: `index.html`, `how-it-works/index.html`, `index.md`, `how-it-works.md`, `llms.txt`, `sitemap.md`, `sitemap.xml`, `404.html`, `favicon.svg`, `_headers`.
     - Zero broken internal `href`/`src` references.
     - Exact brand invariants: `AuditMyCode` in navbar, `AuditMyCode.dev` in banner, `v0.1.0 · ALPHA` badge, `STOPS BEFORE MERGE` copy, `Apache-2.0` + `For Agents` (`llms.txt`, `sitemap.md`) in footer, and zero occurrences of `AMC` in nav/favicon, `NEVER AUTO-MERGES`, `NOW ON NPX SKILLS`, or em-dashes (`—`).
     - Worker unit tests verifying: `GET /how-it-works/` redirects `301` to `/how-it-works`; `Accept: text/markdown` serves `/index.md` or `/how-it-works.md` with `Vary: Accept` and security headers; `Accept: text/html` delegates to `env.ASSETS.fetch()` and attaches `Vary: Accept` and identical security headers.
2. **`tjwrite` prose lint:**
   - `python3 /home/antigravity/timothyjordan/tjwrite/skills/tjwrite/scripts/lint_prose.py --genre docs site/src/content/how-it-works.md` passes with zero P0/P1 findings.
3. **`impeccable` UI audit and visual verification:**
   - Run `.agents/skills/impeccable/scripts/impeccable detect --json --changed` after building `site/`.
   - Render both desktop (`1440px`) and mobile (`390px`) views of `/` and `/how-it-works` via local preview server + browser check to confirm layout, contrast, louver canvas animation, `TRACKING` toggle, two-step Quick Start swap, and calm `Read` column on `/how-it-works`.
   - Deliver a self-contained side-pane preview artifact (`dev-server-preview` skill) for remote review before opening the PR.
4. **Refresh `DESIGN.md` and `.impeccable/design.json`:**
   - Run `/impeccable document` scan pass once `site/` exists so `DESIGN.md` and `.impeccable/design.json` match the shipped CSS custom properties verbatim.

## 9. Left to the builder

- Exact Markdown-to-HTML parser implementation inside `site/build.mjs` (a concise, deterministic zero-dep parser supporting headings with anchor IDs, tables, fenced code blocks with copy buttons, callouts, lists, and inline formatting).
- Exact canvas louver count, drift speed, and VHS glitch probabilities (keeping subtle defaults around 30 to 40% intensity and 0% under reduced motion).
- Exact OG image layout and SVG/PNG generation helper.
- Whether `www.auditmycode.dev` redirect is handled in `site/worker.mjs` or Cloudflare dashboard Redirect Rules.
