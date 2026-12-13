# AuditMyCode (auditmycode.dev)

AuditMyCode is an Apache-2.0 [Agent Skill](https://agentskills.io) that is an orchestrating runbook for multiple audit skills and deterministic CLI scanners to run deep, evidence-backed codebase audits.

By default, AuditMyCode runs strictly read-only across security, data storage, correctness, architecture, and spec truthfulness, verifies every candidate through a fresh adversarial verifier ("Refute-or-Promote"), and stops at `AUDIT-REPORT.md` before filing any tickets. When explicitly invoked with `almost-yolo`, it fixes confirmed findings in priority order on focused branches and iterates CI and trusted reviews to green while always stopping before merge.

## Quick start

1. Install the skill once:

```bash
npx skills add timothyjordan/auditmycode --skill auditmycode
```

2. Give the command to your coding agent:

- Read-only audit (default, stops at report):

```text
/auditmycode
```

- Autonomous remediation (fixes to green PRs, stops before merge):

```text
/auditmycode almost-yolo
```

On OpenAI Codex, use `$auditmycode` or `$auditmycode almost-yolo`.

## Six audit stages

1. **00 Pre-Scan:** Discovers installed third-party audit skills (`security-audit`, Trail of Bits packs, `logical-codebase-audit`, tracker skills), runs Git churn forensics, and runs available deterministic scanners (`opengrep`/`semgrep`, `gitleaks`, `trivy`, `zizmor`, `jscpd`, `vulture`, `ruff`, `npm audit`, `cargo-audit`, `govulncheck`, plus opt-in `knip` and `pip-audit`).
2. **01 Ledger:** Builds `architecture.md` and partitions the codebase into disjoint audit units in `coverage-ledger.json`.
3. **02 Hunters:** Fans out isolated parallel specialist subagents across Security, Data Storage, Correctness, Architecture, Spec Truthfulness, and Retroactive Pattern Sweep.
4. **03 Refute-or-Promote:** Spawns fresh adversarial verifier subagents with zero hunter context to disprove candidates against callers, middleware, framework defaults, and schema constraints.
5. **04 Report:** Deduplicates and clusters systemic root causes, validates `findings.json`, and writes `AUDIT-REPORT.md` with plain-language summaries (under five sentences) and merge risk notes.
6. **05 Human Gate:** Stops for review before optionally filing approved issues to Linear, GitHub Issues, Jira, or local Markdown/CSV/JSON. (Opt-in **Stage 6 `almost-yolo`** fixes confirmed findings on focused branches until CI and reviews are green, and always stops before merge.)

## Links and machine-readable discovery

- Full technical walkthrough: [How AuditMyCode works](https://auditmycode.dev/how-it-works) (Markdown mirror: [how-it-works.md](https://auditmycode.dev/how-it-works.md))
- Agent index: [llms.txt](https://auditmycode.dev/llms.txt)
- Sitemap for agents: [sitemap.md](https://auditmycode.dev/sitemap.md)
- GitHub repository: [timothyjordan/auditmycode](https://github.com/timothyjordan/auditmycode)
- License: [Apache License, Version 2.0](https://github.com/timothyjordan/auditmycode/blob/main/LICENSE)
