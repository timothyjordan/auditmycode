# Implementation Plan: Rename `codebase-deep-audit` to `auditmycode` (`AuditMyCode`)

- **Linear issue:** TJ-2326
- **Spec:** [`docs/superpowers/specs/2026-12-13-rename-to-auditmycode-design.md`](../specs/2026-12-13-rename-to-auditmycode-design.md)
- **Branch:** `chore/rename-to-auditmycode`

## Task Breakdown

### Task 1: Move skill directory and update skill files
- `git mv skills/codebase-deep-audit skills/auditmycode`
- Update `skills/auditmycode/SKILL.md` (`name: auditmycode`, `# AuditMyCode ...`, `/auditmycode almost-yolo`, `$auditmycode almost-yolo`, `~/.cache/auditmycode/...`, `~/.claude/skills/auditmycode`).
- Update `skills/auditmycode/references/almost-yolo.md` (invocation examples and harness table).
- Update header comments in `skills/auditmycode/scripts/prescan.sh`, `skills/auditmycode/scripts/validate-findings.mjs`, and `skills/auditmycode/scripts/render-issue-body.mjs`.
- **Verify:** `node --test skills/auditmycode/scripts/*.test.mjs && bash -n skills/auditmycode/scripts/prescan.sh`
- **Commit:** `refactor(skill): rename skill directory and metadata to auditmycode (TJ-2326)`

### Task 2: Update CI workflow (gated on user approval)
- Update `.github/workflows/ci.yml` to run unit tests, `bash -n`, and frontmatter validation against `skills/auditmycode/` and assert `fields.name === "auditmycode"`.
- **Verify:** Run the exact CI Node.js frontmatter check locally plus unit tests and `bash -n`.
- **Commit:** `ci: update workflow paths and frontmatter check for auditmycode (TJ-2326)`

### Task 3: Update public docs and legal notices
- Update `README.md` (use `AuditMyCode` in title/prose, `auditmycode` for repo/skill/CLI, and link `https://auditmycode.dev`).
- Update `CONTRIBUTING.md`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, and `docs/codebase-evaluation-research.md`.
- **Verify:** Confirm all internal markdown links point to `skills/auditmycode/...` and unit tests remain green.
- **Commit:** `docs: rebrand documentation and notices to AuditMyCode / auditmycode (TJ-2326)`

### Task 4: Update maintainer workflow config and run full oracle check
- Update `AGENTS.md`, `.agents/reporig.json`, and `.agents/references/linear-cli-shim.md`.
- Run full Verification Oracle:
  - `node --test skills/auditmycode/scripts/*.test.mjs`
  - `bash -n skills/auditmycode/scripts/prescan.sh`
  - Frontmatter check script
  - `rg -i "codebase-deep-audit|codebase_deep_audit|Codebase Deep Audit" --hidden --glob '!.git/**' --glob '!.agents/skills/**' --glob '!docs/superpowers/**' .` (expect 0 matches)
- **Commit:** `chore: update workflow config and Linear project hint to auditmycode (TJ-2326)`

### Task 5: Push, open PR, monitor CI & roborev, stop for merge approval
- Push `chore/rename-to-auditmycode` to `origin`.
- Open PR referencing `TJ-2326` with step-by-step verification instructions.
- Move `TJ-2326` to `In Review` and link the PR.
- Monitor GitHub Actions checks and roborev feedback; fix any issues until green.
- Notify user with a plain-language summary and ask for explicit approval to merge and execute Task 6.

### Task 6: Post-merge external renames (after user merge approval)
- Merge the PR.
- Rename GitHub repo `timothyjordan/codebase-deep-audit` -> `timothyjordan/auditmycode` and set homepage to `https://auditmycode.dev`.
- Rename Linear project `codebase-deep-audit` -> `auditmycode` and move `TJ-2326` to `Done`.
- Update Antigravity project GitHub repo resource (`timothyjordan/auditmycode`) and replace installed custom skill `codebase-deep-audit` with `auditmycode`.
