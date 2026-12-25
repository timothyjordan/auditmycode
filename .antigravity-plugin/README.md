# AuditMyCode

Run multi-stage, evidence-backed codebase audits in Antigravity across security, data storage, correctness, architecture, and spec truthfulness.

Audits are **strictly read-only by default**. AuditMyCode runs deterministic CLI pre-scans, parallel multi-lens hunters, and fresh adversarial verification (*Refute-or-Promote*), then stops after generating `AUDIT-REPORT.md` so you can decide which confirmed findings to file (Linear, GitHub Issues, Jira, or local Markdown/CSV/JSON). When explicitly invoked with `almost-yolo`, it fixes confirmed findings in priority order on focused branches and PRs until CI and reviews are green, without ever merging.

## Usage in Antigravity

**Default read-only audit:**

```text
/auditmycode
```

Runs Stages 0 to 4 read-only and stops at Stage 5 to present `AUDIT-REPORT.md` before filing any issues.

**Autonomous audit-to-green-PRs (`almost-yolo`):**

```text
/auditmycode almost-yolo
```

Runs the full read-only audit first, verifies the trust and sandboxing gate, obeys repository workflow rules, opens focused PRs for confirmed issues in priority order, iterates CI and trusted reviews to green, and stops before merging with a plain-language summary (<5 sentences) and merge risk note per PR.

**Combining with Antigravity outer commands:**

- **Persistent deep audit:** `/goal /auditmycode` (runs a thorough whole-repo read-only audit end to end)
- **Large repos and monorepos:** `/teamwork /auditmycode` (coordinates parallel hunter, verifier, and consolidator roles)
- **Multi-agent persistent remediation:** `/teamwork /goal /auditmycode almost-yolo`

## Audit Stages

| Stage | Purpose | Modifies Repo? |
| :--- | :--- | :---: |
| **Stage 0: Pre-Scan** | Discovers installed third-party audit skills, captures Git churn hotspots, and runs available deterministic scanners (`prescan.sh`). | No |
| **Stage 1: Recon & Ledger** | Builds `architecture.md` and partitions the codebase into disjoint audit units in `coverage-ledger.json`. | No |
| **Stage 2: Multi-Lens Hunting** | Fans out isolated parallel hunters across Security, Data Storage, Correctness, Architecture, Spec Truthfulness, and Retroactive Sweep. | No |
| **Stage 3: Adversarial Verification** | Fresh verifier subagents try to disprove every candidate against callers, middleware, framework defaults, and schema constraints. | No |
| **Stage 4: Consolidate & Validate** | Deduplicates and clusters systemic root causes, validates `findings.json`, and writes `AUDIT-REPORT.md`. | No |
| **Stage 5: Human Gate (Default)** | Stops for review and optionally files approved findings to Linear, GitHub Issues, Jira, or local export. | No |
| **Stage 6: `almost-yolo` (Opt-In)** | Checks the trust/sandbox gate, fixes confirmed findings on focused branches/PRs per repo workflow rules, drives CI and reviews to green, and never merges. | Branch / PR only |

## Prerequisites

- **Required for bundled helper scripts:** `bash`, `git`, and **Node.js 18+** (zero external runtime dependencies).
- **Optional CLI scanners** (auto-detected by `prescan.sh`; missing tools are skipped cleanly and recorded in `tool-status.tsv`):
  - **SAST:** `opengrep` or `semgrep`
  - **Secrets:** `gitleaks`
  - **Dependencies & IaC:** `trivy`, `npm audit`, `cargo-audit`, `govulncheck`, `pip-audit` (`--allow-repo-exec` only)
  - **CI/CD & Code Health:** `zizmor`, `jscpd`, `vulture`, `ruff`, `knip` (`--allow-repo-exec` only)

## Links & License

- **Website:** [auditmycode.dev](https://auditmycode.dev)
- **Source repository:** [timothyjordan/auditmycode](https://github.com/timothyjordan/auditmycode)
- **License:** Apache-2.0
