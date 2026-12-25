# Implementation Plan: Package `auditmycode` as an Antigravity Plugin

- **Linear issue:** TJ-2343
- **Spec:** [`docs/superpowers/specs/2026-12-17-antigravity-plugin-design.md`](../specs/2026-12-17-antigravity-plugin-design.md)
- **Branch:** `feat/antigravity-plugin`

## Task Breakdown

### Task 1: Add spec and implementation plan
- Write `docs/superpowers/specs/2026-12-17-antigravity-plugin-design.md` and `docs/superpowers/plans/2026-12-17-antigravity-plugin.md`.
- **Commit:** `docs: add Antigravity plugin packaging spec and plan (TJ-2343)`

### Task 2: Add plugin manifest and bundled square logo
- Create `.antigravity-plugin/plugin.json` strictly matching `https://antigravity.google/schemas/v1/plugin.json`.
- Create `assets/logo.svg` (`240x240` with 10% transparent padding, adapted from `site/src/favicon.svg`).
- **Verify:** Inspect JSON validity and SVG dimensions/geometry; run existing tests.
- **Commit:** `feat(plugin): add Antigravity plugin manifest and bundled logo (TJ-2343)`

### Task 3: Add Antigravity Marketplace README
- Create `.antigravity-plugin/README.md` highlighting `/auditmycode`, `/auditmycode almost-yolo`, `/teamwork`, `/goal`, prerequisites (`bash`, `git`, Node 18+), and optional CLI scanners.
- **Verify:** Review prose for plain, direct English and accuracy against `SKILL.md` and `prescan.sh`.
- **Commit:** `docs(plugin): add Antigravity Marketplace README (TJ-2343)`

### Task 4: Add manifest, logo, skill, and read-only execution tests
- Create `skills/auditmycode/scripts/plugin-manifest.test.mjs` validating:
  - `.antigravity-plugin/plugin.json` (or promoted root `plugin.json`) against the `v1/plugin.json` schema and Marketplace field rules.
  - `assets/logo.svg` existence, relative path, 1:1 dimensions `>= 128x128px`, ~10% transparent padding, and non-full-bleed geometry.
  - `.antigravity-plugin/README.md` required sections and Antigravity commands.
  - `skills/auditmycode/SKILL.md` frontmatter (`name`, `description` <= 1,024 chars, allowed keys) and isolation from `.agents/skills/`.
  - `0755` executable mode bits on `prescan.sh`, `validate-findings.mjs`, and `render-issue-body.mjs`.
  - Clean execution of all three scripts from a simulated read-only (`0555`) installed plugin directory against a separate target repository.
- **Verify:** `node --test skills/auditmycode/scripts/*.test.mjs && bash -n skills/auditmycode/scripts/prescan.sh && node --test site/site.test.mjs`
- **Commit:** `test(plugin): add Antigravity manifest, logo, and read-only script tests (TJ-2343)`

### Task 5: Push, open PR, monitor CI & roborev, stop for merge approval
- Push `feat/antigravity-plugin` to `origin`.
- Open PR referencing `TJ-2343` with step-by-step verification instructions.
- Move `TJ-2343` to `In Review` and link the PR.
- Monitor GitHub Actions checks and roborev feedback; fix any issues until green.
- Notify user with plain-language summary plus post-PR `agy` CLI validation and Marketplace submission checklist; wait for explicit merge approval.
