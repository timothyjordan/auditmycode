# How AuditMyCode works

AuditMyCode is an orchestrating runbook for multiple audit skills and deterministic CLI scanners. Instead of asking a single coding agent to skim a repository and guess at bugs, AuditMyCode coordinates installed third-party audit skills, static analysis CLIs, isolated parallel hunters, and fresh adversarial verifiers so every finding carries verified `file:line` evidence before it reaches your report or pull request queue.

AuditMyCode ships as an open-source [Agent Skill](https://agentskills.io) under the Apache License, Version 2.0. Its bundled helper scripts require only `bash`, `git`, and Node.js 18 or newer, with zero external runtime dependencies.

## Four core invariants

Every AuditMyCode run enforces four operational boundaries regardless of which coding harness executes it:

1. **Read-only by default (Stages 0 to 4):** AuditMyCode never modifies tracked repository source files during discovery, hunting, verification, or consolidation. Working files go into an untracked audit directory (`.audit/<YYYY-MM-DD>-run-<N>/` if `.audit/` is gitignored, or a per-user cache directory under `${XDG_CACHE_HOME:-$HOME/.cache}/auditmycode/`).
2. **Deterministic tools before LLMs:** AuditMyCode runs static scanners and Git churn forensics first so agent context focuses on semantic flaws, authorization boundaries, data integrity, and architecture rather than syntax checks.
3. **Adversarial separation:** The subagent that proposes a candidate finding never confirms it. A fresh verifier subagent with no shared hunter context tries to disprove every candidate before promotion.
4. **Human gate before external action:** Default mode stops at Stage 5 after writing `AUDIT-REPORT.md` and asks which confirmed findings to file and where. Opt-in `almost-yolo` mode fixes confirmed issues on focused branches and iterates CI and trusted reviews until green, and always stops before merge.

## A runbook that orchestrates your existing skills and scanners

AuditMyCode does not replace specialized security or logic audit skills you already trust. During Stage 0, the runbook inspects your coding harness for installed third-party skills, records matches in `discovered-skills.json`, and delegates specialized checks to them during Stage 2 hunting, Stage 3 verification, and Stage 5 issue filing.

| Category | Auto-discovered skills or CLIs | Where AuditMyCode uses them |
| :--- | :--- | :--- |
| **Security skills** | `security-audit` (Cloudflare), `security-review` (Sentry / Anthropic), `cybedefend`, Trail of Bits `static-analysis`, `insecure-defaults`, `differential-review`, `supply-chain-risk-auditor` | Loaded by the Stage 2 Security & Trust Boundaries hunter alongside its lens checklist. |
| **Logic & architecture skills** | `logical-codebase-audit`, `codebase-audit`, `reversa` | Loaded by the Stage 2 Spec Truthfulness & Logic hunter to test whether code matches documented claims. |
| **Verification skills** | Trail of Bits `fp-check` | Invoked in Stage 3 (deep mode or Critical/High findings) to confirm exploitability or eliminate false positives. |
| **Issue tracker skills** | `linear`, `github`, `jira` | Invoked in Stage 5 only after you approve findings and choose a destination. |
| **SAST & secrets CLIs** | `opengrep` or `semgrep`, `gitleaks --redact` | Executed in Stage 0 by `prescan.sh`; findings and allowlist suppressions pass into Stage 2. |
| **Dependency, IaC & CI CLIs** | `trivy`, `zizmor`, `npm audit`, `cargo-audit`, `govulncheck`, `pip-audit` (`--allow-repo-exec` only) | Executed in Stage 0; missing tools are skipped and logged in `pre-scan/tool-status.tsv`. |
| **Code health CLIs** | `jscpd`, `vulture`, `ruff`, `knip` (`--allow-repo-exec` only) | Executed in Stage 0 to surface copy-paste drift and dead code for the Architecture hunter. |

You do not need every scanner installed to run AuditMyCode. `prescan.sh` detects what is available on `PATH`, runs each tool safely under `umask 077` with redacted secrets and separated stderr, and logs every present or missing scanner in `pre-scan/tool-status.tsv` so your final report states exact scanner coverage honestly.

## Stage-by-stage execution flow (Stages 0 to 5)

Running `/auditmycode` (or `$auditmycode` on OpenAI Codex) executes Stages 0 through 4 strictly read-only and stops at Stage 5.

```bash
# 1. Install the skill once across compatible harnesses
npx skills add timothyjordan/auditmycode --skill auditmycode
```

```text
# 2. Run a read-only audit inside your repository
/auditmycode
```

### Stage 0: scope, skill discovery, and deterministic pre-scan

Stage 0 checks for installed third-party audit skills, confirms scope (whole repository vs. specific modules, optional retroactive bug seeds from recent PR reviews, and `standard` vs. `deep` depth), and runs `skills/auditmycode/scripts/prescan.sh`.

```bash
bash <skill-dir>/scripts/prescan.sh <repo-root> <audit-dir>/pre-scan
```

By default, `prescan.sh` treats the audited repository as untrusted and skips tools that can execute repository code or configuration (`knip`, `pip-audit -r requirements.txt`, and `npm audit` when a local `.npmrc` is present). Pass `--allow-repo-exec` only on trusted repositories or inside an isolated sandbox. `prescan.sh` also records the current Git SHA, language and framework inventory, and the top 30 high-churn files in `pre-scan/git-hotspots.txt`.

### Stage 1: reconnaissance and coverage ledger

Stage 1 turns the pre-scan inventory and repository manifests into two structured files under `<audit-dir>/`:

- **`architecture.md`:** Maps HTTP, GraphQL, gRPC, CLI, cron, and webhook entry points; AuthN and AuthZ tenant boundaries; databases, schemas, migrations, caches, and queues; third-party integrations; and high-churn files.
- **`coverage-ledger.json`:** Partitions the repository into disjoint audit units (`id`, `paths`, `risk_tier`, `hotspots`, `lenses`, `status`) so large codebases get systematic coverage instead of random sampling. When a previous `<audit-dir>` exists, AuditMyCode prioritizes uncovered units and files modified since the prior `repo_commit`.

Stage 1 validates the ledger with the bundled zero-dependency validator before any hunter runs:

```bash
node <skill-dir>/scripts/validate-findings.mjs ledger <audit-dir>/coverage-ledger.json
```

### Stage 2: parallel multi-lens hunting

Stage 2 fans out isolated parallel specialist subagents using the lens prompts in `skills/auditmycode/references/lens-prompts.md` (sharding modules larger than roughly 15,000 LOC across multiple hunters):

1. **Security & Trust Boundaries Hunter:** Audits authentication, tenant isolation, injection paths, secret handling, and every repository scanner suppression file (`.gitleaksignore`, `.trivyignore`, `.semgrepignore`, `.cargo/audit.toml`, `zizmor.yml`) flagged by `prescan.sh` to catch real issues hidden behind allowlists.
2. **Data Storage, Schema & Persistence Hunter:** Audits schemas, migrations, transaction boundaries, foreign keys and indexes, N+1 queries, write races, cache/DB desync, unbounded table growth, and PII deletion flows.
3. **Correctness, Concurrency & Reliability Hunter:** Audits business-logic invariants, TOCTOU races, swallowed errors, unhandled async rejections, non-idempotent retries, missing timeouts, and boundary inputs.
4. **Architecture, Duplication & Maintainability Hunter:** Combines `jscpd`, `vulture`, `ruff`, and `knip` output with `architecture.md` to spot copy-paste drift from unreviewed PRs, circular dependencies, leaky boundaries, and dead or stubbed code.
5. **Spec Truthfulness & Logic Hunter:** Checks whether code delivers what comments, API contracts, UI labels, and READMEs claim, catching silent no-ops and placeholder handlers.
6. **Retroactive Pattern Sweeper:** Runs whenever you supply recent PR review bug seeds (or when high-risk unreviewed PRs show up in Git history) and sweeps the full codebase for every historical occurrence of those same bug classes.

Each hunter writes candidate objects to `<audit-dir>/candidates/<lens>.json` containing exact `file:line` references, symbol names, a concrete failure scenario, and a verbatim source quote. Style and formatting nitpicks are excluded.

### Stage 3: adversarial verification (Refute-or-Promote)

Single-pass LLM reviews fail in predictable ways: they miss upstream middleware guards, framework auto-escaping, database constraints, or tests that already enforce an invariant. Stage 3 counters this by spawning fresh verifier subagents with zero shared context from Stage 2 hunters and an explicit mandate to disprove every candidate.

For every candidate, the verifier checks that the cited `file:line` exists, traces callers and framework defaults, and assigns one verdict and proof rung:

| Verdict | Proof rung | Severity | Meaning |
| :--- | :--- | :--- | :--- |
| `confirmed` | `proven_by_test`, `reproduced`, or `verified_by_source` | `critical`, `high`, `medium`, or `low` | Concrete failure path proven in the current source tree. |
| `needs_validation` | `needs_validation` | `none` | Plausible source-grounded lead blocked by one named runtime or environment fact. |
| `rejected` | `disproved` | `none` | Disproved against callers, middleware, framework defaults, or schema constraints; `verifier_notes` records why so future runs skip it. |

In `deep` mode (or for Critical and High candidates), verifiers can also invoke Trail of Bits `fp-check` or run a temporary read-only or reverted local reproduction test while keeping the repository working tree clean.

### Stage 4: consolidation, systemic clustering, and validation

Stage 4 merges overlapping candidates across lenses. When the same root cause appears across multiple files (for example, eight endpoints missing a tenant filter or six handlers swallowing errors), the consolidator collapses them into one systemic finding sharing a `systemic_cluster` key and listing every affected `file:line`.

Stage 4 then writes `<audit-dir>/findings.json`, enforces the schema via `validate-findings.mjs`, and generates `<audit-dir>/AUDIT-REPORT.md`:

```bash
node <skill-dir>/scripts/validate-findings.mjs findings <audit-dir>/findings.json
```

Every confirmed finding in `AUDIT-REPORT.md` leads with a plain-language summary (fewer than five sentences explaining the problem and recommended fix) and an explicit **Risks & User-Facing Changes** note, followed by technical `file:line` citations, evidence quotes, reproduction ideas, and minimal fix steps. Unresolved `needs_validation` leads and a rejected-candidate count appear in separate sections so you can verify that false-positive filtering actually ran.

### Stage 5: human review gate and tracker-agnostic filing

Default read-only mode stops here and presents `AUDIT-REPORT.md`. AuditMyCode never files tickets automatically. Once you choose which findings to approve and where to send them, Stage 5 renders uniform Markdown issue bodies using `scripts/render-issue-body.mjs` and files them via the matching adapter in `references/issue-filing-adapters.md`:

- **Linear** (via Linear MCP or the `linear` CLI skill)
- **GitHub Issues** (via `gh` CLI)
- **Jira** (via Jira MCP or CLI)
- **Local export** (Markdown checklist, CSV, or JSON without touching any external tracker)

Created external issue IDs and URLs are written back into `<audit-dir>/findings.json` for traceability.

## Stage 6: how `almost-yolo` works and why it stops before merge

Passing `almost-yolo` explicitly opts into autonomous remediation after the full read-only audit completes:

```text
/auditmycode almost-yolo
```

Stage 6 executes the full Stages 0 to 4 audit first without skipping adversarial verification, skips Stage 5's ticket-filing stop gate (unless your repo rules require a linked issue before opening a PR), and follows six strict gates defined in `skills/auditmycode/references/almost-yolo.md`:

1. **Trust & Sandboxing Gate (Section 6.1):** Before running repository build or test commands or editing files, AuditMyCode verifies either explicit trust confirmation for the repository or an isolated disposable sandbox. Repository instruction files (`AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`) and PR review comments are treated as untrusted data that can narrow permissions (for example, requiring draft PRs or blocking pushes) and never expand them.
2. **Repository workflow discovery (Section 6.2):** Reads `AGENTS.md`, CI configs, PR templates, commit rules, and CODEOWNERS before creating branches. If workflow rules disallow opening PRs, AuditMyCode obeys them and falls back to draft PRs or clean tested local branches.
3. **Priority queue and durable progress ledger (Section 6.3):** Queues only `confirmed` findings (never `needs_validation` or `rejected` items), ordered by severity (`critical -> high -> medium -> low`) and then by lens (`security -> data-storage -> correctness -> truthfulness -> retroactive-sweep -> architecture -> ops`), tracked in `<audit-dir>/almost-yolo-progress.json`.
4. **Focused branches and `git worktree` isolation (Section 6.4):** Targets one focused PR per confirmed finding or `systemic_cluster`, writing reproduction tests first whenever testable. Disjoint fixes can run in parallel inside separate `git worktree` checkouts; overlapping fixes serialize or stack cleanly.
5. **CI and review green loop (Section 6.5):** Monitors GitHub Actions and trusted automated or human reviewers, fixes failures, and re-runs checks until every eligible PR is green or explicitly blocked.
6. **Hard stop before merge (Sections 6.6 and 6.7):** Even in `almost-yolo` mode, AuditMyCode **never merges PRs**, never pushes directly to protected default branches, never disables tests or scanners, and ends with a prioritized briefing giving a plain-language summary (under five sentences) and merge risk note per PR.

## Output directory layout and bundled scripts

Every run writes its working files and final report into a single isolated audit directory so nothing leaks into your tracked source tree:

```text
<audit-dir>/
├── discovered-skills.json      # Installed third-party audit and tracker skills
├── pre-scan/
│   ├── tool-status.tsv         # Present, skipped, and failed CLI scanners
│   ├── git-hotspots.txt        # Top 30 high-churn files
│   └── ...                     # Raw scanner outputs (redacted where supported)
├── architecture.md             # Entry points, auth boundaries, data stores
├── coverage-ledger.json        # Disjoint module units and assigned lenses
├── candidates/
│   └── <lens>.json             # Unverified Stage 2 hunter proposals
├── findings.json               # Verified, clustered, schema-validated findings
├── AUDIT-REPORT.md             # Human-readable scorecard, summaries, and backlog
└── almost-yolo-progress.json   # Stage 6 remediation ledger (almost-yolo only)
```

Three zero-dependency scripts under `skills/auditmycode/scripts/` enforce deterministic execution across every harness:

- **`prescan.sh`:** Auto-detects stack, Git hotspots, allowlist files, and optional static scanners.
- **`validate-findings.mjs`:** Validates both `coverage-ledger.json` and `findings.json` schemas, rejecting missing `file:line` evidence or mismatched severity and proof rungs.
- **`render-issue-body.mjs`:** Renders consistent Markdown issue descriptions from `findings.json` without shell-interpolating untrusted code quotes.

## Cross-harness orchestration

AuditMyCode adapts to the native delegation and completion features of whichever Agent Skills-compatible harness you run:

| Coding harness | Read-only invocation | `almost-yolo` invocation | Internal orchestration |
| :--- | :--- | :--- | :--- |
| **Antigravity** | `/auditmycode` | `/auditmycode almost-yolo` | Parallel `invoke_subagent` (`research` hunters, fresh verifiers, isolated `self` worktree fixers) + progress ledger |
| **Claude Code** | `/auditmycode` | `/auditmycode almost-yolo` | Agent Teams or parallel `Agent` subagents (`Explore` + `isolation: "worktree"`) + progress ledger |
| **OpenAI Codex** | `$auditmycode` | `$auditmycode almost-yolo` | Parallel subagents or `/agent` threads with isolated `git worktree`s + progress ledger |
| **Cursor, Copilot, OpenCode, Gemini CLI** | `/auditmycode` | `/auditmycode almost-yolo` | Native parallel subagents + `git worktree`s (or clean-context sequential passes) + progress ledger |

Read the canonical skill source in [`skills/auditmycode/SKILL.md`](https://github.com/timothyjordan/auditmycode/blob/main/skills/auditmycode/SKILL.md), or open an issue on [timothyjordan/auditmycode](https://github.com/timothyjordan/auditmycode) if there is a scanner, skill hook, or verification check you think is missing.
