# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: zero-dependency static HTML/CSS/ES modules assembled by a small Node.js build script (`site/build.mjs`) and deployed to Cloudflare Workers Static Assets (`wrangler.jsonc` + GitHub Actions). Keeps the zero-runtime-dependency repository clean with fast edge delivery, first-class agent-readability endpoints (`/llms.txt`, `/sitemap.md`, `.md` mirrors), and zero framework lockfile churn.

## Users

- **Primary (human engineers & engineering leads):** Developers maintaining real codebases (especially repos with rapid AI-assisted PRs, unreviewed history, or accumulated security and data-storage debt) who want a rigorous, evidence-backed codebase audit rather than noisy one-shot LLM reviews.
- **Secondary (AI coding agents):** Agent harnesses (Antigravity, Claude Code, OpenAI Codex, Cursor, Copilot, OpenCode, Gemini CLI) fetching `/llms.txt`, `/sitemap.md`, and Markdown mirrors to discover how to install and invoke `auditmycode`.

## Product Purpose

`AuditMyCode.dev` is the public home and technical documentation site for **AuditMyCode** (`timothyjordan/auditmycode`), an Apache-2.0 Agent Skill that is an **orchestrating runbook for multiple audit skills and deterministic CLI scanners** to perform deep, evidence-backed codebase audits.

Success means:
1. A developer lands on `auditmycode.dev`, understands within 10 seconds that AuditMyCode is a multi-skill, multi-stage audit runbook (read-only by default, with opt-in `almost-yolo` remediation that always stops before merge), and copies the two-step Quick Start cleanly.
2. A skeptical engineer clicks **How It Works** (`/how-it-works`) and gets a clear, source-verified technical breakdown of every stage, scanner, third-party skill hook, adversarial verifier gate, and safety boundary.
3. A coding agent reading `/llms.txt` or `/sitemap.md` gets complete, runnable installation and invocation instructions without scraping interactive widgets.

## Positioning

AuditMyCode is not a single monolithic review prompt or a standalone scanner. It is a **portable runbook that orchestrates deterministic CLI scanners, installed third-party specialist skills, isolated parallel lens hunters, and fresh adversarial verifiers ("Refute-or-Promote")** so findings only reach your report or PR queue after surviving cross-examination.

## Operating Context

- Installed across Agent Skills-compatible coding harnesses via `npx skills add timothyjordan/auditmycode --skill auditmycode`.
- Invoked inside an existing repository as `/auditmycode` (default read-only audit stopping at Stage 5 Human Gate) or `/auditmycode almost-yolo` (autonomous priority remediation to green PRs, always stopping before merge).
- Sits alongside sibling developer-tool sites `testbotpro.dev` and `ghostrail.dev`, sharing their playful-yet-rigorous indie engineering tone and agent-friendly footer conventions.
- Deployed as a Cloudflare Worker (`auditmycode`) on the active `auditmycode.dev` Cloudflare zone via GitHub Actions.

## Capabilities and Constraints

- **Strictly read-only by default (Stages 0 to 4):** Never modifies tracked repository files until explicit user confirmation at Stage 5, or explicit `almost-yolo` invocation after passing the Stage 6.1 Trust & Sandboxing Gate.
- **Multi-skill orchestration (Stage 0 & Stage 2):** Auto-discovers installed third-party skills (such as Cloudflare `security-audit`, Trail of Bits `insecure-defaults` / `static-analysis` / `fp-check`, `logical-codebase-audit`, `linear`, `github`, `jira`) and combines them with auto-detected deterministic CLIs (`opengrep`/`semgrep`, `gitleaks`, `trivy`, `zizmor`, `jscpd`, `vulture`, `ruff`, `knip`, `npm audit`, `cargo-audit`, `govulncheck`, `pip-audit`).
- **Adversarial separation (Stage 3):** The agent that proposes a finding never confirms it. Fresh verifier subagents check callers, middleware, framework defaults, and schema constraints before promoting a finding or refuting it.
- **Zero auto-merge (`STOPS BEFORE MERGE`):** Even in `almost-yolo` mode, AuditMyCode never merges PRs and never pushes directly to protected default branches.
- **Current release badge:** `v0.1.0 · ALPHA` in the top navigation.
- **License:** Apache License, Version 2.0 (linked in footer).
- **Zero-dependency skill scripts:** Helper scripts in `skills/auditmycode/scripts/` require only `bash`, `git`, and Node.js 18+.

## Brand Commitments

- **Brand name & casing:** `AuditMyCode` (camel case in navbar and prose) and `AuditMyCode.dev` (camel case in the hero hazard banner). Never abbreviate to `AMC` in the navbar or favicon.
- **Visual inspiration:** 1985 to 1987 *Max Headroom* broadcast graphic design and videocassette poster aesthetics (3-plane perspective pink/mint/gold louver chamber, tilted dark-graphite frame, yellow-and-black parking-clearance hazard stripes with bold red typography, deliberate VHS glitches). **Hard ban:** zero Max Headroom character, face, sunglasses, or avatar imagery.
- **Signature brand mark:** Yellow-and-black diagonal hazard stripe frame paired with bold red lettering (`AuditMyCode` in navbar, `AuditMyCode.dev` in hero banner) and a geometric red `/>` slash-prompt inside a hazard frame for favicons.
- **Voice & writing standard:** Plain, direct, engineer-to-engineer prose governed by Timothy Jordan's `tjwrite` skill (read from the sibling `tjwrite` repo; never vendored here). Zero em-dashes, zero buzzwords, zero dismissive procedural words (`simply`, `just run`), and source-grounded technical claims.

## Evidence on Hand

- Canonical skill runbook: `skills/auditmycode/SKILL.md`
- Detailed runbook references: `skills/auditmycode/references/lens-prompts.md`, `verifier-and-consolidator.md`, `issue-filing-adapters.md`, `almost-yolo.md`
- Deterministic scripts and unit tests (22 passing tests): `skills/auditmycode/scripts/prescan.sh`, `validate-findings.mjs`, `render-issue-body.mjs`
- Methodology research paper: `docs/codebase-evaluation-research.md`
- Approved visual prototype (artifact from design exploration): 3-plane dashed louver corridor + tilted graphite frame + slashed yellow/black hazard banner + static VHS head-switch bar.
- **Not on hand (do not fabricate):** No fabricated benchmark scores, testimonials, star counts, or user logos.

## Product Principles

1. **Runbook clarity first:** Explain how skills, deterministic scanners, hunters, and verifiers fit together in concrete operational terms.
2. **Playful frame, serious engineering:** Commit fully to the 1986 broadcast/VHS visual world on the landing surface while keeping technical explanations calm, honest, and immediately usable.
3. **Glitches are art-directed, never obstructive:** Keep VHS effects scoped to background geometry, transitions, and tactile micro-interactions, with an explicit `TRACKING` control and `prefers-reduced-motion` support.
4. **First-class for humans and agents:** Ship identical factual truth in clean HTML, `/llms.txt`, `/sitemap.md`, and Markdown page mirrors.
5. **Respect safety boundaries honestly:** State the read-only default and `STOPS BEFORE MERGE` invariant plainly wherever `almost-yolo` is described.

## Accessibility & Inclusion

- Meet WCAG 2.1 AA contrast on all interactive controls, body copy, code blocks, and badges.
- Honor `prefers-reduced-motion: reduce` automatically (disabling canvas animation, tracking sweeps, glitch bursts, and copy stutter) and provide a visible navbar `TRACKING` toggle to switch visual glitches cleanly off at any time.
- Keep reading columns (especially `/how-it-works` and below-the-fold sections) free of animated overlays or scanlines.
- Keyboard-accessible segmented Quick Start tabs (`role="tablist"` / `aria-selected`), focus-visible outlines, and semantic landmark structure (`header`, `nav`, `main`, `footer`).
