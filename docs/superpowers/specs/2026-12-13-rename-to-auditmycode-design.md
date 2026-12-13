# Rename Design: `codebase-deep-audit` to `auditmycode` (`AuditMyCode`)

- **Linear issue:** TJ-2326
- **Date:** 2026-12-13
- **Status:** Draft awaiting approval

## Goal

Rename the Agent Skill, GitHub repository, and Linear project from `codebase-deep-audit` to `auditmycode` so the skill, repository, issue tracker, and `https://auditmycode.dev` share one consistent identity.

## Naming Contract

| Surface | Value |
| :--- | :--- |
| Brand name in titles and prose | `AuditMyCode` |
| GitHub repository | `timothyjordan/auditmycode` |
| Skill directory | `skills/auditmycode/` |
| `SKILL.md` frontmatter `name` | `auditmycode` |
| Slash / mention invocation | `/auditmycode`, `/auditmycode almost-yolo`, `$auditmycode` |
| Install command | `npx skills add timothyjordan/auditmycode --skill auditmycode` |
| Per-user cache directory fallback | `${XDG_CACHE_HOME:-$HOME/.cache}/auditmycode/...` |
| Linear project name | `auditmycode` |
| Website / GitHub homepage URL | `https://auditmycode.dev` |

The `SKILL.md` `description` keeps explicit multi-stage, whole-codebase audit keywords so models still match `auditmycode` accurately during skill discovery.

## Scope

### 1. In-Repo Changes (PR on feature branch `chore/rename-to-auditmycode`)

1. **Skill directory and bundled files**
   - Move `skills/codebase-deep-audit/` to `skills/auditmycode/`.
   - Update `skills/auditmycode/SKILL.md`:
     - Frontmatter `name: auditmycode`
     - Frontmatter `description`: update `/codebase-deep-audit almost-yolo` to `/auditmycode almost-yolo`
     - H1 heading to `# AuditMyCode (Multi-Stage, Multi-Agent Codebase Audit)`
     - Execution mode examples (`/auditmycode almost-yolo`, `$auditmycode almost-yolo`)
     - Cache directory fallback (`.../auditmycode/...`)
     - Bundled resource path example (`~/.claude/skills/auditmycode`)
   - Update `skills/auditmycode/references/almost-yolo.md`:
     - Invocation examples and harness wrapper table (`/auditmycode almost-yolo`, `$auditmycode almost-yolo`).
   - Update top-of-file header comments in:
     - `skills/auditmycode/scripts/prescan.sh`
     - `skills/auditmycode/scripts/validate-findings.mjs`
     - `skills/auditmycode/scripts/render-issue-body.mjs`

2. **CI workflow (requires explicit user approval per `AGENTS.md` autonomy gate)**
   - Update `.github/workflows/ci.yml`:
     - Unit test path: `skills/auditmycode/scripts/*.test.mjs`
     - Shell syntax check path: `skills/auditmycode/scripts/prescan.sh`
     - Frontmatter validation file path (`skills/auditmycode/SKILL.md`) and expected name (`fields.name !== "auditmycode"`)

3. **Public documentation and notices**
   - `README.md`:
     - H1 heading `# AuditMyCode`
     - Link `https://auditmycode.dev`
     - Update install command, local copy path, quick-start commands, cross-harness table, copy-paste prompt templates, and doc links.
   - `CONTRIBUTING.md`:
     - Heading `# Contributing to AuditMyCode`
     - Update GitHub Issues URL (`https://github.com/timothyjordan/auditmycode/issues`), test/syntax commands, and `skills/auditmycode/` paths.
   - `NOTICE`:
     - Product name line updated to `AuditMyCode (auditmycode)` or `auditmycode` (keep `AuditMyCode` on line 1 for prose consistency).
   - `THIRD_PARTY_NOTICES.md`:
     - Update `codebase-deep-audit` and `skills/codebase-deep-audit/` to `auditmycode` and `skills/auditmycode/`.
   - `docs/codebase-evaluation-research.md`:
     - Update relative links to `skills/auditmycode/...` so no links break, and update the sample frontmatter `name:` to `auditmycode`.

4. **Maintainer workflow config**
   - `AGENTS.md`:
     - Project header (`**AuditMyCode** (\`auditmycode\`)`), unit test command (`node --test skills/auditmycode/scripts/*.test.mjs`), pre-commit check command, and Linear project name (`auditmycode`).
   - `.agents/reporig.json`:
     - `project.name`: `"auditmycode"`
     - `project.commands.testUnit`: `"node --test skills/auditmycode/scripts/*.test.mjs"`
     - `providers.issues.projectHint`: `"auditmycode"`
   - `.agents/references/linear-cli-shim.md`:
     - Default Linear project hint: `auditmycode`.

### 2. External & Platform Renames (Sequenced Safely After PR Merge)

Running the GitHub repository rename *after* the PR merges avoids breaking the VM's scoped GitHub token, remote tracking, GitHub Actions check association, or roborev polling while the PR is open.

Once the PR is merged with user approval:
1. **GitHub repository:** Rename `timothyjordan/codebase-deep-audit` -> `timothyjordan/auditmycode` and set homepage URL to `https://auditmycode.dev`.
2. **Linear project:** Rename Linear project `codebase-deep-audit` (`385ade15-e6b3-44c3-9583-a064c69d1546`) -> `auditmycode` and transition `TJ-2326` to `Done`.
3. **Antigravity project resource & installed skill:**
   - Attach `timothyjordan/auditmycode` and detach `timothyjordan/codebase-deep-audit` from the project resources (after GitHub rename).
   - Install the renamed custom skill `auditmycode` from `skills/auditmycode/` and remove the old `codebase-deep-audit` custom skill so only one skill triggers.

## Verification Oracle

All checks must pass before pushing and opening the PR:

1. Directory `skills/codebase-deep-audit/` no longer exists; `skills/auditmycode/` contains `SKILL.md`, all 4 reference files, and all 6 script/test files.
2. `node --test skills/auditmycode/scripts/*.test.mjs` exits 0 with all tests green.
3. `bash -n skills/auditmycode/scripts/prescan.sh` exits 0.
4. Running the exact frontmatter validation script from `.github/workflows/ci.yml` against `skills/auditmycode/SKILL.md` exits 0 with `name === "auditmycode"`.
5. `rg -i "codebase-deep-audit|codebase_deep_audit|Codebase Deep Audit" --hidden --glob '!.git/**' --glob '!.agents/skills/**' --glob '!docs/superpowers/**' .` returns zero matches.
6. GitHub Actions CI passes on the opened PR and any roborev feedback is resolved before requesting merge approval.
