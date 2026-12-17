# Antigravity Plugin Packaging Design (`auditmycode`)

- **Linear issue:** TJ-2343
- **Date:** 2026-12-17
- **Status:** Approved (per user prompt)

## Goal

Package `timothyjordan/auditmycode` as an Antigravity Plugin conforming strictly to `https://antigravity.google/schemas/v1/plugin.json` and Antigravity Marketplace (`antigravity-plugins-partners`) requirements, without breaking multi-harness Agent Skills support or leaking contributor skills from `.agents/skills/`.

## Architecture & Packaging Contract

### 1. Manifest (`.antigravity-plugin/plugin.json`)

Placed at `.antigravity-plugin/plugin.json` (preferred for multi-harness repositories; Antigravity prioritizes it over a root `plugin.json` and promotes it when packaging the Marketplace bundle).

Strict schema compliance (`https://antigravity.google/schemas/v1/plugin.json`, `additionalProperties: false`):

- `"$schema"`: `"https://antigravity.google/schemas/v1/plugin.json"`
- `"name"`: `"auditmycode"` (`^[a-z0-9]+(-[a-z0-9]+)*$`, no forbidden platform prefix)
- `"displayName"`: `"AuditMyCode"` (no `"Plugin"`/`"MCP"` suffix)
- `"version"`: `"1.0.0"` (SemVer)
- `"description"`: concise 1-2 sentence summary (120-160 characters)
- `"logo"`: `"assets/logo.svg"` (relative bundled asset)
- `"suggestedPrompts"`: 3 clickable starter chips covering (1) read-only full audit, (2) deep security and data-storage audit, and (3) `almost-yolo` mode
- `"author"`: `{ "name": "Timothy Jordan", "url": "https://github.com/timothyjordan" }`
- `"homepage"`: `"https://auditmycode.dev"`
- `"repository"`: `"https://github.com/timothyjordan/auditmycode"`
- `"license"`: `"Apache-2.0"`
- `"keywords"`: `["code-audit", "security", "static-analysis", "code-review", "architecture"]`

The `"skills"` field is omitted intentionally so Antigravity loads only the default `skills/` directory (`skills/auditmycode/SKILL.md`) and never loads contributor skills from `.agents/skills/`.

### 2. Bundled Square Logo (`assets/logo.svg`)

Adapted from `site/src/favicon.svg` (64x64 full-bleed hazard badge with white plate and red `/>` mark):

- Canvas: `240x240` (`viewBox="0 0 240 240"`, `width="240"`, `height="240"`), meeting `1:1` and `>= 128x128px`.
- Transparent outer padding: `24px` on all four sides (exact 10% padding).
- Inner artwork: `192x192` (exact 3x scale of the 64x64 favicon mark) positioned at `(24, 24)`.
- Theme contrast: alternating `#f6d619` yellow and `#111216` dark hazard border stripes around a `#ffffff` plate and `#e62325` glyph stay legible on both Light and Dark themes.

### 3. Pre-Install Marketplace README (`.antigravity-plugin/README.md`)

Overrides the root `README.md` in the Antigravity Marketplace detail view. Written in plain, direct English for Antigravity users:

- Overview of default read-only audit vs. opt-in `almost-yolo` remediation.
- Antigravity invocation examples: `/auditmycode`, `/auditmycode almost-yolo`, `/goal`, and `/teamwork`.
- Compact 6-stage summary table.
- Prerequisites (`bash`, `git`, Node.js 18+, zero external runtime dependencies).
- Optional CLI scanners auto-detected by `prescan.sh`.

### 4. Skill, Script Permissions, Isolation & Automated Validation

- Verify `skills/auditmycode/SKILL.md` frontmatter (`name: auditmycode`, `description` <= 1,024 chars, standard Agent Skills fields only).
- Verify `skills/auditmycode/scripts/prescan.sh`, `validate-findings.mjs`, and `render-issue-body.mjs` retain `0755` permissions and execute cleanly when copied into a read-only (`0555`) installed plugin directory (`~/.gemini/config/plugins/auditmycode`) against a separate target repository.
- Verify `.agents/skills/` is not referenced by `.antigravity-plugin/plugin.json` and `skills/` contains only `auditmycode`.
- Add `skills/auditmycode/scripts/plugin-manifest.test.mjs` so existing CI (`node --test skills/auditmycode/scripts/*.test.mjs`) automatically validates the manifest schema, logo constraints, Marketplace README, `SKILL.md` frontmatter, script permissions, and read-only plugin execution without requiring CI workflow changes.

## Verification Oracle

1. `node --test skills/auditmycode/scripts/*.test.mjs` passes all existing and new plugin validation tests (including read-only plugin directory execution).
2. `bash -n skills/auditmycode/scripts/prescan.sh` exits 0.
3. `node --test site/site.test.mjs` passes with no regressions.
4. The exact CI frontmatter check from `.github/workflows/ci.yml` passes.
5. `git status` confirms clean commits on `feat/antigravity-plugin` with `0755` modes preserved on all executable scripts.
