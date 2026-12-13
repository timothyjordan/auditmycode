import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatCloudflareHeadersFile } from "./src/security-headers.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.join(__dirname, "src");
const DIST_DIR = path.join(__dirname, "dist");

const SITE_ORIGIN = "https://auditmycode.dev";
const REPO_URL = "https://github.com/timothyjordan/auditmycode";
const VERSION_LABEL = "v0.1.0 · ALPHA";

const GITHUB_ICON_SVG = `<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>`;

const CHEVRON_SVG = `<svg class="stage-chevron" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M4 2.5 L8 6 L4 9.5"/></svg>`;

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function renderInline(text) {
  let out = escapeHtml(text);
  // Inline code first so markers inside backticks stay literal
  const codeSlots = [];
  out = out.replace(/`([^`]+)`/g, (_m, code) => {
    const idx = codeSlots.push(`<code>${code}</code>`) - 1;
    return `\u0000CODE${idx}\u0000`;
  });
  // Markdown links [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => {
    const safeUrl = url.replaceAll('"', "%22");
    const external = /^https?:\/\//.test(safeUrl);
    const attrs = external ? ` target="_blank" rel="noopener noreferrer"` : "";
    return `<a href="${safeUrl}"${attrs}>${label}</a>`;
  });
  // Bold and italic
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  // Restore code slots
  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_m, idx) => codeSlots[Number(idx)]);
  return out;
}

/**
 * Deterministic zero-dependency Markdown renderer for /how-it-works.
 * Extracts the document H1 and H2 table of contents alongside clean semantic HTML.
 */
export function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const toc = [];
  let title = "How AuditMyCode works";
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Fenced code block (accepts arbitrary info strings like c++ or bash title=x)
    const fence = line.match(/^```(\S*)(?:\s.*)?$/);
    if (fence) {
      const lang = fence[1] || "text";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // skip closing fence if present
      const codeBody = escapeHtml(codeLines.join("\n"));
      blocks.push(
        `<div class="code-block">` +
          `<div class="code-block-head"><span>${escapeHtml(lang)}</span><button type="button" class="copy-btn copy-btn-secondary" data-copy-code>COPY</button></div>` +
          `<pre><code class="language-${escapeHtml(lang)}">${codeBody}</code></pre>` +
        `</div>`
      );
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const rawText = hMatch[2].trim();
      const id = slugify(rawText);
      if (level === 1) {
        title = rawText;
      } else {
        if (level === 2) toc.push({ id, text: rawText.replace(/`([^`]+)`/g, "$1") });
        blocks.push(`<h${level} id="${id}">${renderInline(rawText)}</h${level}>`);
      }
      i += 1;
      continue;
    }

    // GFM Table
    if (line.trim().startsWith("|") && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (rowLine) =>
        rowLine
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseRow(line);
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
      blocks.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^[-*]\s+/, ""))}</li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^\d+\.\s+/, ""))}</li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph (always consumes at least the current line to guarantee loop termination)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^```/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !(lines[i].trim().startsWith("|") && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim()))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length === 0) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(`<p>${renderInline(paraLines.join(" "))}</p>`);
  }

  return { title, toc, html: blocks.join("\n") };
}

function renderHeader(currentPath) {
  const howCurrent = currentPath === "/how-it-works" ? ` aria-current="page"` : "";
  return `<div class="hazard-trim" aria-hidden="true"></div>
<header class="site-header">
  <div class="container nav-inner">
    <a href="/" class="brand-link" aria-label="AuditMyCode home">
      <span class="hazard-stripes-sm brand-plaque-frame">
        <span class="brand-plaque">AuditMyCode</span>
      </span>
    </a>
    <nav class="nav-links" aria-label="Primary navigation">
      <a href="/how-it-works" class="nav-link"${howCurrent}>How It Works</a>
      <a href="${REPO_URL}" class="github-pill" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub</span></a>
      <span class="version-badge">${VERSION_LABEL}</span>
      <button id="navTrackingBtn" type="button" class="tracking-btn" aria-pressed="true" title="Toggle deliberate VHS visual effects">TRACKING: ON</button>
    </nav>
  </div>
</header>`;
}

function renderFooter() {
  return `<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <span class="hazard-stripes-sm brand-plaque-frame">
        <span class="brand-plaque">AuditMyCode</span>
      </span>
      <p class="footer-copy">
        An orchestrating runbook for multiple audit skills and deterministic CLI scanners. Strictly read-only by default; opt-in remediation stops before merge.
      </p>
      <div class="footer-license">
        Licensed under <a href="${REPO_URL}/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Apache-2.0</a> ·
        <a href="${REPO_URL}/blob/main/NOTICE" target="_blank" rel="noopener noreferrer">NOTICE</a> ·
        <a href="${REPO_URL}/blob/main/SECURITY.md" target="_blank" rel="noopener noreferrer">Security</a>
      </div>
    </div>
    <div>
      <h2 class="footer-heading">Documentation</h2>
      <ul class="footer-list">
        <li><a href="/">Home</a></li>
        <li><a href="/how-it-works">How It Works</a></li>
        <li><a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub Repository</a></li>
        <li><a href="${REPO_URL}/blob/main/skills/auditmycode/SKILL.md" target="_blank" rel="noopener noreferrer">SKILL.md Source</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer-heading">For Agents</h2>
      <ul class="footer-list">
        <li><a href="/llms.txt">llms.txt</a></li>
        <li><a href="/sitemap.md">sitemap.md</a></li>
        <li><a href="/sitemap.xml">sitemap.xml</a></li>
        <li><a href="/index.md">index.md</a></li>
        <li><a href="/how-it-works.md">how-it-works.md</a></li>
      </ul>
    </div>
  </div>
</footer>`;
}

function renderDocumentShell({ title, description, canonicalPath, currentPath, markdownAlternate, mainHtml }) {
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const altLink = markdownAlternate
    ? `\n  <link rel="alternate" type="text/markdown" href="${markdownAlternate}">`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="sitemap" type="application/xml" href="/sitemap.xml">${altLink}
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="${SITE_ORIGIN}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${SITE_ORIGIN}/og-image.png">
  <link rel="stylesheet" href="/styles/main.css">
</head>
<body>
  <a href="#main" class="skip-link">Skip to main content</a>
  ${renderHeader(currentPath)}
  <main id="main">
    ${mainHtml}
  </main>
  ${renderFooter()}
  <script type="module" src="/js/site.js"></script>
</body>
</html>
`;
}

function renderLandingPage() {
  const stages = [
    "00 PRE-SCAN",
    "01 LEDGER",
    "02 HUNTERS",
    "03 REFUTE-OR-PROMOTE",
    "04 REPORT",
    "05 HUMAN GATE"
  ];

  const stageStripHtml = stages
    .map((label, idx) => {
      const sep = idx < stages.length - 1 ? CHEVRON_SVG : "";
      return `<li class="stage-strip-item"><span>${label}</span>${sep}</li>`;
    })
    .join("");

  const mainHtml = `
    <section id="heroStage" class="hero-stage" aria-label="AuditMyCode introduction">
      <canvas id="louverCanvas" class="hero-canvas" aria-hidden="true"></canvas>
      <div class="hero-scanlines" aria-hidden="true"></div>
      <div class="hero-tracking-bar" aria-hidden="true"></div>
      <canvas id="heroSnow" class="hero-snow" aria-hidden="true"></canvas>

      <div class="hero-content">
        <div class="container hero-grid">
          <p class="poster-display vhs-chroma" aria-hidden="true">AUDIT<br>YOUR<br>CODE</p>

          <div class="hero-frame-wrap">
            <div class="hero-frame">
              <div>
                <h1 class="frame-heading">DEEP CODEBASE <span class="frame-heading-accent">AUDIT</span></h1>
                <p class="frame-summary">
                  An orchestrating runbook for multiple audit skills and deterministic scanners. Runs pre-scans, isolated parallel hunters, and fresh adversarial verifiers that cross-examine every finding before it reaches your report or PRs.
                </p>
              </div>

              <div class="quickstart">
                <div class="quickstart-head">
                  <span class="quickstart-label">Quick start</span>
                  <div class="mode-tabs" role="tablist" aria-label="Audit execution mode">
                    <button type="button" class="mode-tab" role="tab" data-mode="read-only" aria-selected="true" tabindex="0">READ-ONLY</button>
                    <button type="button" class="mode-tab" role="tab" data-mode="almost-yolo" aria-selected="false" tabindex="-1">ALMOST-YOLO</button>
                  </div>
                </div>

                <div class="qs-step">
                  <div class="qs-step-meta">
                    <span>1 · Install skill</span>
                  </div>
                  <div class="cmd-row">
                    <code class="cmd-code"><span class="cmd-prompt">$ </span>npx skills add timothyjordan/auditmycode --skill auditmycode</code>
                    <button id="copyInstallBtn" type="button" class="copy-btn copy-btn-secondary">COPY</button>
                  </div>
                </div>

                <div class="qs-step">
                  <div class="qs-step-meta">
                    <span>2 · Give to your coding agent</span>
                    <span id="agentModeHint" class="qs-hint">strictly read-only · stops at report</span>
                  </div>
                  <div id="agentRow" class="cmd-row agent-row">
                    <code id="agentCmd" class="cmd-code">/auditmycode</code>
                    <button id="copyAgentBtn" type="button" class="copy-btn copy-btn-primary">COPY</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="hazard-banner hazard-stripes" aria-hidden="true">
          <div class="hazard-banner-plaque">
            <span class="hazard-banner-title vhs-chroma">AuditMyCode.dev</span>
          </div>
        </div>

        <div class="stage-strip-wrap">
          <div class="container">
            <ol class="stage-strip" aria-label="Audit stages">${stageStripHtml}</ol>
          </div>
        </div>
      </div>

      <div class="vhs-bottom-trim" aria-hidden="true"></div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section-heading">A runbook that orchestrates multiple skills and scanners</h2>
        <p class="section-lead">
          AuditMyCode is not a single monolithic review prompt. It is a portable runbook that discovers the audit skills and static analysis CLIs already installed in your environment, partitions the codebase into disjoint coverage units, and separates finding discovery from adversarial verification.
        </p>

        <div class="anatomy-grid">
          <article class="surface-card">
            <h3>Deterministic pre-scans first</h3>
            <p>
              <code>prescan.sh</code> inventories your stack, Git churn hotspots, and installed CLIs before any LLM reads code, recording exact scanner coverage in <code>tool-status.tsv</code>.
            </p>
            <div class="tool-pills">
              <span class="tool-pill">opengrep</span>
              <span class="tool-pill">gitleaks</span>
              <span class="tool-pill">trivy</span>
              <span class="tool-pill">zizmor</span>
              <span class="tool-pill">jscpd</span>
              <span class="tool-pill">ruff</span>
            </div>
          </article>

          <article class="surface-card">
            <h3>Installed third-party skills</h3>
            <p>
              Stage 0 detects specialist audit and tracker skills already in your harness and wires their hunting, verification, and filing rules into the matching stages.
            </p>
            <div class="tool-pills">
              <span class="tool-pill">security-audit</span>
              <span class="tool-pill">insecure-defaults</span>
              <span class="tool-pill">fp-check</span>
              <span class="tool-pill">logical-codebase-audit</span>
              <span class="tool-pill">linear</span>
              <span class="tool-pill">github</span>
            </div>
          </article>

          <article class="surface-card">
            <h3>Fresh adversarial verifiers</h3>
            <p>
              The agent that proposes a bug never confirms it. Fresh verifier subagents try to disprove every candidate against callers, middleware, framework defaults, and schemas.
            </p>
            <div class="tool-pills">
              <span class="tool-pill">confirmed</span>
              <span class="tool-pill">needs_validation</span>
              <span class="tool-pill">disproved</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section-heading">Read-only by default, opt-in remediation when you want it</h2>
        <p class="section-lead">
          Both modes execute the full deterministic pre-scan, parallel multi-lens hunting, and fresh adversarial verification. They differ only in what happens after confirmed findings are validated.
        </p>

        <div class="modes-grid">
          <article class="mode-card">
            <div class="mode-card-top">
              <h3 class="mode-card-cmd">/auditmycode</h3>
              <span class="badge-readonly">READ-ONLY</span>
            </div>
            <p>
              Runs Stages 0 through 4 without touching tracked source files, writes <code>AUDIT-REPORT.md</code> with plain-language summaries and risk notes, and stops at Stage 5.
            </p>
            <ul class="mode-list">
              <li>Never modifies repository source code or opens external tickets automatically.</li>
              <li>Presents confirmed findings, unresolved leads, and rejected candidate counts separately.</li>
              <li>Optionally files approved items to Linear, GitHub Issues, Jira, or local Markdown, CSV, or JSON.</li>
            </ul>
          </article>

          <article class="mode-card yolo-card">
            <div class="mode-card-top">
              <h3 class="mode-card-cmd">/auditmycode almost-yolo</h3>
              <span class="hazard-stripes-sm badge-hazard-wrap">
                <span class="badge-hazard-inner">STOPS BEFORE MERGE</span>
              </span>
            </div>
            <p>
              Runs the full read-only audit first, verifies the Trust and Sandboxing Gate, fixes confirmed bugs in priority order on focused branches, and iterates CI and reviews until green.
            </p>
            <ul class="mode-list">
              <li>Obeys repository workflow rules (<code>AGENTS.md</code>, PR templates, commit rules, and CI checks).</li>
              <li>Isolates concurrent disjoint fixes in separate <code>git worktree</code> checkouts with reproduction tests first.</li>
              <li>Never merges PRs and never pushes directly to protected default branches.</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section-heading">Six stages, clear boundaries</h2>
        <p class="section-lead">
          Every stage produces a concrete artifact under an untracked audit directory so progress survives context compaction and additive re-runs cover changed code first.
        </p>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Stage</th>
                <th>What runs</th>
                <th>Key output</th>
                <th>Modifies repo</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="stage-code">00 Pre-Scan</td>
                <td>Discovers installed third-party audit skills, runs Git churn forensics, and runs available deterministic scanners via <code>prescan.sh</code>.</td>
                <td><code>discovered-skills.json</code>, <code>tool-status.tsv</code></td>
                <td>No</td>
              </tr>
              <tr>
                <td class="stage-code">01 Ledger</td>
                <td>Maps entry points, auth boundaries, and data stores, then partitions modules into disjoint audit units.</td>
                <td><code>architecture.md</code>, <code>coverage-ledger.json</code></td>
                <td>No</td>
              </tr>
              <tr>
                <td class="stage-code">02 Hunters</td>
                <td>Fans out isolated parallel subagents across Security, Data Storage, Correctness, Architecture, Spec Truthfulness, and Retroactive Sweep.</td>
                <td><code>candidates/&lt;lens&gt;.json</code></td>
                <td>No</td>
              </tr>
              <tr>
                <td class="stage-code">03 Refute-or-Promote</td>
                <td>Spawns fresh adversarial verifiers with a kill mandate to verify cited lines and disprove false alarms.</td>
                <td>Verified verdicts and proof rungs</td>
                <td>No</td>
              </tr>
              <tr>
                <td class="stage-code">04 Report</td>
                <td>Deduplicates and clusters systemic root causes, validates schemas, and writes plain-language summaries and merge risk notes.</td>
                <td><code>findings.json</code>, <code>AUDIT-REPORT.md</code></td>
                <td>No</td>
              </tr>
              <tr>
                <td class="stage-code">05 Human Gate</td>
                <td>Stops for review and optionally files approved findings to Linear, GitHub Issues, Jira, or local export.</td>
                <td>Approved tracker issues</td>
                <td>No</td>
              </tr>
              <tr>
                <td class="stage-code">06 almost-yolo</td>
                <td>Opt-in remediation: verifies trust gate, fixes confirmed bugs in priority order on focused branches, drives CI and reviews to green, stops before merge.</td>
                <td>Green branches or PRs, <code>almost-yolo-progress.json</code></td>
                <td>Branch / PR only</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="cta-row">
          <a href="/how-it-works" class="cta-link">Read the full technical walkthrough</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section-heading">Works across Agent Skills harnesses</h2>
        <p class="section-lead">
          Bundled helper scripts require only <code>bash</code>, <code>git</code>, and Node.js 18 or newer, with zero external runtime dependencies.
        </p>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Coding harness</th>
                <th>Read-only</th>
                <th>Opt-in remediation</th>
                <th>Multi-agent delegation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Antigravity</strong></td>
                <td><code>/auditmycode</code></td>
                <td><code>/auditmycode almost-yolo</code></td>
                <td>Parallel <code>invoke_subagent</code> hunters, fresh verifiers, isolated <code>git worktree</code> fixers</td>
              </tr>
              <tr>
                <td><strong>Claude Code</strong></td>
                <td><code>/auditmycode</code></td>
                <td><code>/auditmycode almost-yolo</code></td>
                <td>Agent Teams or parallel <code>Agent</code> subagents (<code>Explore</code> + <code>isolation: "worktree"</code>)</td>
              </tr>
              <tr>
                <td><strong>OpenAI Codex</strong></td>
                <td><code>$auditmycode</code></td>
                <td><code>$auditmycode almost-yolo</code></td>
                <td>Parallel subagents or <code>/agent</code> threads with isolated <code>git worktree</code> checkouts</td>
              </tr>
              <tr>
                <td><strong>Cursor, Copilot, OpenCode, Gemini CLI</strong></td>
                <td><code>/auditmycode</code></td>
                <td><code>/auditmycode almost-yolo</code></td>
                <td>Native parallel subagents with <code>git worktree</code> isolation or clean-context sequential passes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`;

  return renderDocumentShell({
    title: "AuditMyCode: Deep Codebase Audit Runbook",
    description:
      "An orchestrating Agent Skill runbook for multiple audit skills and deterministic CLI scanners. Strictly read-only by default; opt-in almost-yolo stops before merge.",
    canonicalPath: "/",
    currentPath: "/",
    markdownAlternate: "/index.md",
    mainHtml
  });
}

function renderHowItWorksPage(markdown) {
  const { title, toc, html } = renderMarkdown(markdown);
  const tocHtml = toc
    .map((item) => `<li><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`)
    .join("");

  const mainHtml = `
    <div class="doc-masthead">
      <div class="container doc-masthead-inner">
        <h1 class="doc-title">${escapeHtml(title)}</h1>
        <div class="doc-meta-links">
          <a href="/how-it-works.md">Read as Markdown</a>
          <a href="${REPO_URL}/blob/main/skills/auditmycode/SKILL.md" target="_blank" rel="noopener noreferrer">View SKILL.md</a>
        </div>
      </div>
    </div>

    <div class="container doc-layout">
      <aside class="doc-toc" aria-label="On this page">
        <p class="doc-toc-title">On this page</p>
        <ul class="doc-toc-list">${tocHtml}</ul>
      </aside>
      <article class="prose">
        ${html}
      </article>
    </div>`;

  return renderDocumentShell({
    title: "How AuditMyCode works | AuditMyCode.dev",
    description:
      "Technical walkthrough of the AuditMyCode runbook: third-party skill discovery, deterministic pre-scans, parallel multi-lens hunting, Refute-or-Promote verification, and Stage 6 almost-yolo safety gates.",
    canonicalPath: "/how-it-works",
    currentPath: "/how-it-works",
    markdownAlternate: "/how-it-works.md",
    mainHtml
  });
}

function renderNotFoundPage() {
  const mainHtml = `
    <section class="container not-found">
      <p class="not-found-code">404</p>
      <h1 class="section-heading">Signal lost</h1>
      <p class="section-lead">That route does not exist on AuditMyCode.dev. Tune back to the home page or the technical walkthrough.</p>
      <div class="cta-row">
        <a href="/" class="cta-link">Back to AuditMyCode.dev</a>
        <a href="/how-it-works" class="cta-link">Read How It Works</a>
      </div>
    </section>`;

  return renderDocumentShell({
    title: "404 Signal Lost | AuditMyCode.dev",
    description: "Page not found on AuditMyCode.dev.",
    canonicalPath: "/404",
    currentPath: "/404",
    markdownAlternate: null,
    mainHtml
  });
}

function renderLlmsTxt() {
  return `# AuditMyCode (auditmycode.dev)

> An Apache-2.0 Agent Skill that is an orchestrating runbook for multiple audit skills and deterministic CLI scanners to run deep, evidence-backed codebase audits.

## Quick Start

Install once:
\`\`\`bash
npx skills add timothyjordan/auditmycode --skill auditmycode
\`\`\`

Run read-only audit (default; stops at Stage 5 before filing issues):
\`\`\`text
/auditmycode
\`\`\`

Run autonomous priority remediation (stops before merge):
\`\`\`text
/auditmycode almost-yolo
\`\`\`

Use \`$auditmycode\` on OpenAI Codex.

## Core Invariants

- Read-only by default (Stages 0 to 4 never modify tracked repository files).
- Deterministic scanners and Git churn forensics run before LLM hunting.
- Adversarial separation: fresh verifier subagents try to disprove every candidate finding ("Refute-or-Promote").
- Human gate before external action: stops before filing issues in default mode; stops before merge in \`almost-yolo\` mode.

## Docs & Machine-Readable Pages

- [Home (Markdown)](${SITE_ORIGIN}/index.md): Overview, Quick Start, modes, and 6-stage summary.
- [How AuditMyCode works (Markdown)](${SITE_ORIGIN}/how-it-works.md): Complete technical walkthrough of skill orchestration, CLI pre-scans, coverage ledgers, parallel hunters, adversarial verification, output schemas, and Stage 6 \`almost-yolo\`.
- [Sitemap for Agents](${SITE_ORIGIN}/sitemap.md): Full index of public URLs, Markdown mirrors, and repository source files.
- [Canonical SKILL.md on GitHub](${REPO_URL}/blob/main/skills/auditmycode/SKILL.md): Authoritative skill instructions.
- [GitHub Repository](${REPO_URL}): Source code, unit tests, and Apache-2.0 license.
`;
}

function renderSitemapMd() {
  return `# AuditMyCode.dev Sitemap

Canonical origin: \`${SITE_ORIGIN}\`

## Public pages and Markdown mirrors

| Path | HTML URL | Markdown mirror | Purpose |
| :--- | :--- | :--- | :--- |
| Home | ${SITE_ORIGIN}/ | ${SITE_ORIGIN}/index.md | Product overview, two-step Quick Start, modes, 6-stage summary, harness table |
| How It Works | ${SITE_ORIGIN}/how-it-works | ${SITE_ORIGIN}/how-it-works.md | Full technical walkthrough of multi-skill runbook, scanners, verification, and Stage 6 |

## Agent discovery endpoints

| File | URL | Description |
| :--- | :--- | :--- |
| \`llms.txt\` | ${SITE_ORIGIN}/llms.txt | Concise agent directory with install commands, invariants, and links |
| \`sitemap.md\` | ${SITE_ORIGIN}/sitemap.md | This Markdown sitemap |
| \`sitemap.xml\` | ${SITE_ORIGIN}/sitemap.xml | XML sitemap for crawlers |

Content negotiation: sending \`Accept: text/markdown\` to \`/\` or \`/how-it-works\` returns the matching Markdown mirror directly with \`Vary: Accept\`.

## Source repository links

- Repository: ${REPO_URL}
- Skill instructions: ${REPO_URL}/blob/main/skills/auditmycode/SKILL.md
- Almost-YOLO runbook: ${REPO_URL}/blob/main/skills/auditmycode/references/almost-yolo.md
- License (Apache-2.0): ${REPO_URL}/blob/main/LICENSE
`;
}

function renderSitemapXml() {
  const buildDate = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_ORIGIN}/</loc>
    <lastmod>${buildDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SITE_ORIGIN}/how-it-works</loc>
    <lastmod>${buildDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>
`;
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function buildSite() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, "how-it-works"), { recursive: true });

  // Static assets
  copyDir(path.join(SRC_DIR, "fonts"), path.join(DIST_DIR, "fonts"));
  copyDir(path.join(SRC_DIR, "styles"), path.join(DIST_DIR, "styles"));
  copyDir(path.join(SRC_DIR, "js"), path.join(DIST_DIR, "js"));
  fs.copyFileSync(path.join(SRC_DIR, "favicon.svg"), path.join(DIST_DIR, "favicon.svg"));
  fs.copyFileSync(path.join(SRC_DIR, "og-image.svg"), path.join(DIST_DIR, "og-image.svg"));
  fs.copyFileSync(path.join(SRC_DIR, "og-image.png"), path.join(DIST_DIR, "og-image.png"));

  // Markdown sources + mirrors
  const indexMd = fs.readFileSync(path.join(SRC_DIR, "content", "index.md"), "utf8");
  const howMd = fs.readFileSync(path.join(SRC_DIR, "content", "how-it-works.md"), "utf8");
  fs.writeFileSync(path.join(DIST_DIR, "index.md"), indexMd);
  fs.writeFileSync(path.join(DIST_DIR, "how-it-works.md"), howMd);

  // HTML pages
  fs.writeFileSync(path.join(DIST_DIR, "index.html"), renderLandingPage());
  fs.writeFileSync(path.join(DIST_DIR, "how-it-works", "index.html"), renderHowItWorksPage(howMd));
  fs.writeFileSync(path.join(DIST_DIR, "404.html"), renderNotFoundPage());

  // Agent discovery & Cloudflare headers
  fs.writeFileSync(path.join(DIST_DIR, "llms.txt"), renderLlmsTxt());
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.md"), renderSitemapMd());
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), renderSitemapXml());
  fs.writeFileSync(path.join(DIST_DIR, "_headers"), formatCloudflareHeadersFile());

  return DIST_DIR;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = buildSite();
  console.log("Built AuditMyCode.dev static site to", path.relative(process.cwd(), out));
}
