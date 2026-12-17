import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(SCRIPTS_DIR, "..");
const PLUGIN_ROOT = path.resolve(SKILL_DIR, "../..");

const ALLOWED_MANIFEST_KEYS = new Set([
  "$schema",
  "name",
  "displayName",
  "description",
  "version",
  "disabled",
  "logo",
  "suggestedPrompts",
  "skills",
  "author",
  "homepage",
  "repository",
  "license",
  "keywords",
  "extensions",
]);

const ALLOWED_AUTHOR_KEYS = new Set(["name", "email", "url"]);
const ALLOWED_FRONTMATTER_KEYS = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
]);

function resolveManifestPath() {
  const nested = path.join(PLUGIN_ROOT, ".antigravity-plugin", "plugin.json");
  if (fs.existsSync(nested)) return nested;
  const root = path.join(PLUGIN_ROOT, "plugin.json");
  if (fs.existsSync(root)) return root;
  throw new Error("Neither .antigravity-plugin/plugin.json nor plugin.json was found.");
}

function loadManifest() {
  const manifestPath = resolveManifestPath();
  return {
    manifestPath,
    manifest: JSON.parse(fs.readFileSync(manifestPath, "utf8")),
  };
}

function chmodRecursive(targetPath, mode) {
  const entries = fs.readdirSync(targetPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      chmodRecursive(full, mode);
    } else {
      fs.chmodSync(full, mode);
    }
  }
  fs.chmodSync(targetPath, mode);
}

function chmodWritableRecursive(targetPath) {
  if (!fs.existsSync(targetPath)) return;
  fs.chmodSync(targetPath, 0o755);
  const entries = fs.readdirSync(targetPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      chmodWritableRecursive(full);
    } else {
      fs.chmodSync(full, 0o644);
    }
  }
}

test("Antigravity plugin manifest strictly conforms to v1 schema and Marketplace rules", () => {
  const { manifestPath, manifest } = loadManifest();
  assert.equal(path.basename(manifestPath), "plugin.json");
  assert.equal(typeof manifest, "object");
  assert.notEqual(manifest, null);
  assert.equal(Array.isArray(manifest), false);

  for (const key of Object.keys(manifest)) {
    assert.ok(
      ALLOWED_MANIFEST_KEYS.has(key),
      `Manifest contains disallowed non-schema property '${key}'`,
    );
  }

  assert.equal(manifest.$schema, "https://antigravity.google/schemas/v1/plugin.json");
  assert.equal(manifest.name, "auditmycode");
  assert.match(manifest.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.doesNotMatch(manifest.name, /^(antigravity|gemini|claude|cursor)(-|$)/i);

  assert.equal(manifest.displayName, "AuditMyCode");
  assert.doesNotMatch(manifest.displayName, /^(Antigravity|Gemini|Claude|Cursor)\b/i);
  assert.doesNotMatch(manifest.displayName, /\b(Plugin|MCP)$/i);

  assert.equal(typeof manifest.version, "string");
  assert.match(manifest.version, /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/);

  assert.equal(typeof manifest.description, "string");
  assert.ok(
    manifest.description.length >= 120 && manifest.description.length <= 160,
    `Expected description length in 120..160 chars, got ${manifest.description.length}`,
  );

  assert.equal(typeof manifest.logo, "string");
  assert.doesNotMatch(manifest.logo, /^(https?:|\/)/i);
  assert.equal(manifest.logo.includes(".."), false);

  assert.equal(typeof manifest.author, "object");
  assert.notEqual(manifest.author, null);
  for (const key of Object.keys(manifest.author)) {
    assert.ok(ALLOWED_AUTHOR_KEYS.has(key), `Author contains disallowed key '${key}'`);
  }
  assert.equal(typeof manifest.author.name, "string");
  assert.ok(manifest.author.name.trim().length > 0);
  assert.match(manifest.author.url, /^https:\/\//);

  assert.ok(Array.isArray(manifest.suggestedPrompts));
  assert.ok(manifest.suggestedPrompts.length >= 1 && manifest.suggestedPrompts.length <= 3);
  for (const prompt of manifest.suggestedPrompts) {
    assert.equal(typeof prompt, "string");
    assert.match(prompt, /\S/);
  }

  assert.match(manifest.homepage, /^https:\/\//);
  assert.match(manifest.repository, /^https:\/\//);
  assert.equal(manifest.license, "Apache-2.0");

  assert.ok(Array.isArray(manifest.keywords) && manifest.keywords.length > 0);
  for (const kw of manifest.keywords) {
    assert.equal(typeof kw, "string");
    assert.equal(kw, kw.toLowerCase(), `Keyword '${kw}' must be lowercase`);
  }

  // Omit extra skills paths so contributor skills under .agents/skills/ never leak into the plugin.
  assert.equal(manifest.skills, undefined);
  const skillsEntries = fs
    .readdirSync(path.join(PLUGIN_ROOT, "skills"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  assert.deepEqual(skillsEntries, ["auditmycode"]);
});

test("bundled plugin logo is a local 1:1 square SVG >= 128px with ~10% transparent padding", () => {
  const { manifest } = loadManifest();
  const logoAbs = path.resolve(PLUGIN_ROOT, manifest.logo);
  assert.ok(
    logoAbs.startsWith(`${PLUGIN_ROOT}${path.sep}`),
    `Logo path '${manifest.logo}' escapes plugin root`,
  );
  assert.equal(fs.existsSync(logoAbs), true, `Missing bundled logo at ${logoAbs}`);

  const svg = fs.readFileSync(logoAbs, "utf8");
  const svgOpen = svg.match(/<svg\b[^>]*>/);
  assert.ok(svgOpen, "Expected root <svg> element");

  const widthMatch = svgOpen[0].match(/\bwidth="(\d+(?:\.\d+)?)"/);
  const heightMatch = svgOpen[0].match(/\bheight="(\d+(?:\.\d+)?)"/);
  const viewBoxMatch = svgOpen[0].match(/\bviewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);

  assert.ok(widthMatch && heightMatch && viewBoxMatch, "SVG must declare numeric width, height, and viewBox");
  const width = Number(widthMatch[1]);
  const height = Number(heightMatch[1]);
  const vbW = Number(viewBoxMatch[1]);
  const vbH = Number(viewBoxMatch[2]);

  assert.equal(width, height, "SVG width and height must be 1:1 square");
  assert.equal(vbW, vbH, "SVG viewBox must be 1:1 square");
  assert.ok(width >= 128 && vbW >= 128, `SVG dimensions must be >= 128x128, got ${width}x${height}`);

  // Strip <defs>...</defs> and inspect the outer drawn badge rect for ~10% transparent margin.
  const withoutDefs = svg.replace(/<defs>[\s\S]*?<\/defs>/g, "");
  const rects = [...withoutDefs.matchAll(/<rect\b[^>]*>/g)].map((m) => m[0]);
  assert.ok(rects.length > 0, "Expected outer badge <rect> in SVG");

  const outerRect = rects[0];
  const rx = Number((outerRect.match(/\bx="(\d+(?:\.\d+)?)"/) || [0, 0])[1]);
  const ry = Number((outerRect.match(/\by="(\d+(?:\.\d+)?)"/) || [0, 0])[1]);
  const rw = Number((outerRect.match(/\bwidth="(\d+(?:\.\d+)?)"/) || [0, 0])[1]);
  const rh = Number((outerRect.match(/\bheight="(\d+(?:\.\d+)?)"/) || [0, 0])[1]);

  assert.equal(rx, ry, "Outer badge should have equal horizontal and vertical padding");
  assert.equal(rx + rw, vbW - rx, "Outer badge should be horizontally centered");
  assert.equal(ry + rh, vbH - ry, "Outer badge should be vertically centered");

  const padRatio = rx / vbW;
  assert.ok(
    padRatio >= 0.08 && padRatio <= 0.15,
    `Expected ~10% transparent padding (0.08..0.15), got ${(padRatio * 100).toFixed(1)}%`,
  );
});

test("pre-install Marketplace README documents Antigravity commands and prerequisites", () => {
  const nestedManifest = path.join(PLUGIN_ROOT, ".antigravity-plugin", "plugin.json");
  if (!fs.existsSync(nestedManifest)) return;

  const readmePath = path.join(PLUGIN_ROOT, ".antigravity-plugin", "README.md");
  assert.equal(fs.existsSync(readmePath), true, "Missing .antigravity-plugin/README.md");
  const readme = fs.readFileSync(readmePath, "utf8");

  for (const token of ["/auditmycode", "/auditmycode almost-yolo", "/teamwork", "/goal", "bash", "git", "Node.js 18+"]) {
    assert.ok(readme.includes(token), `Marketplace README must mention '${token}'`);
  }
});

test("SKILL.md frontmatter and bundled script permissions satisfy Antigravity plugin requirements", () => {
  const raw = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "Missing YAML frontmatter in skills/auditmycode/SKILL.md");

  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || /^\s/.test(line)) continue;
    const idx = line.indexOf(":");
    assert.notEqual(idx, -1, `Invalid frontmatter line: ${line}`);
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    assert.ok(ALLOWED_FRONTMATTER_KEYS.has(key), `Disallowed frontmatter field: ${key}`);
    fields[key] = val;
  }

  assert.equal(fields.name, path.basename(SKILL_DIR));
  assert.ok(
    fields.description && fields.description.length <= 1024,
    `SKILL.md description must be 1..1024 chars, got ${fields.description?.length}`,
  );
  assert.equal(fields.license, "Apache-2.0");
  assert.ok(!fields.compatibility || fields.compatibility.length <= 500);

  const inGitRepo =
    spawnSync("git", ["rev-parse", "--is-inside-work-tree"], {
      cwd: PLUGIN_ROOT,
      encoding: "utf8",
    }).status === 0;

  for (const script of ["prescan.sh", "validate-findings.mjs", "render-issue-body.mjs"]) {
    const stat = fs.statSync(path.join(SCRIPTS_DIR, script));
    assert.equal(
      stat.mode & 0o100,
      0o100,
      `${script} must have owner execute bit set (got 0${(stat.mode & 0o777).toString(8)})`,
    );

    if (inGitRepo) {
      const relScript = path.posix.join("skills", "auditmycode", "scripts", script);
      const lsRes = spawnSync("git", ["ls-files", "-s", "--", relScript], {
        cwd: PLUGIN_ROOT,
        encoding: "utf8",
      });
      assert.equal(lsRes.status, 0, lsRes.stderr);
      const modeToken = lsRes.stdout.trim().split(/\s+/)[0];
      assert.equal(
        modeToken,
        "100755",
        `${relScript} must be tracked as git mode 100755 (got '${modeToken}')`,
      );
    }
  }
});

function snapshotTree(rootDir, baseDir = rootDir) {
  const entries = fs.readdirSync(rootDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const out = [];
  for (const entry of entries) {
    const full = path.join(rootDir, entry.name);
    const rel = path.relative(baseDir, full);
    if (entry.isDirectory()) {
      out.push([rel, "dir", ""]);
      out.push(...snapshotTree(full, baseDir));
    } else {
      const hash = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
      out.push([rel, "file", hash]);
    }
  }
  return out;
}

test("bundled scripts execute cleanly from a read-only installed plugin directory", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "auditmycode-readonly-plugin-"));
  const installedPlugin = path.join(tempRoot, "plugins", "auditmycode");
  const installedScripts = path.join(installedPlugin, "skills", "auditmycode", "scripts");
  const targetRepo = path.join(tempRoot, "target-repo");
  const outDir = path.join(tempRoot, "audit-out");
  const binDir = path.join(tempRoot, "bin");

  try {
    fs.mkdirSync(installedScripts, { recursive: true });
    fs.mkdirSync(path.join(targetRepo, "src"), { recursive: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.mkdirSync(binDir, { recursive: true });

    for (const script of ["prescan.sh", "validate-findings.mjs", "render-issue-body.mjs"]) {
      fs.copyFileSync(path.join(SCRIPTS_DIR, script), path.join(installedScripts, script));
    }

    // Lock down the simulated ~/.gemini/config/plugins/auditmycode tree as read-only (0555)
    // and snapshot its contents so immutability is verified even when running as root (uid 0).
    chmodRecursive(installedPlugin, 0o555);
    const beforeSnapshot = snapshotTree(installedPlugin);

    fs.writeFileSync(path.join(targetRepo, "src", "index.js"), "export const ok = true;\n");
    for (const tool of [
      "opengrep",
      "semgrep",
      "gitleaks",
      "trivy",
      "zizmor",
      "jscpd",
      "knip",
      "pip-audit",
      "vulture",
      "ruff",
      "npm",
      "cargo-audit",
      "govulncheck",
    ]) {
      fs.writeFileSync(path.join(binDir, tool), "#!/usr/bin/env bash\nexit 0\n", { mode: 0o755 });
    }

    const env = { ...process.env, PATH: `${binDir}:${process.env.PATH}` };

    const prescanOut = path.join(outDir, "pre-scan");
    const prescanRes = spawnSync(
      "bash",
      [path.join(installedScripts, "prescan.sh"), targetRepo, prescanOut],
      { cwd: targetRepo, env, encoding: "utf8" },
    );
    assert.equal(prescanRes.status, 0, prescanRes.stderr);
    assert.equal(fs.existsSync(path.join(prescanOut, "tool-status.tsv")), true);

    const findingsPath = path.join(outDir, "findings.json");
    fs.writeFileSync(
      findingsPath,
      JSON.stringify({
        repo_commit: "abc1234",
        findings: [
          {
            id: "AUD-001",
            title: "Example confirmed issue",
            lens: "security",
            severity: "high",
            verdict: "confirmed",
            proof_rung: "verified_by_source",
            locations: [{ file: "src/index.js", lines: "1-1" }],
            evidence: "Line 1 exposes example flaw.",
            impact: "Unauthorized access.",
            recommended_fix: "Enforce authorization check.",
            verifier_notes: "Verified against callers.",
          },
        ],
      }),
    );

    const validateRes = spawnSync(
      "node",
      [path.join(installedScripts, "validate-findings.mjs"), "findings", findingsPath],
      { cwd: targetRepo, encoding: "utf8" },
    );
    assert.equal(validateRes.status, 0, validateRes.stderr);
    assert.match(validateRes.stdout, /passed validation/);

    const issuePath = path.join(outDir, "issue.md");
    const renderRes = spawnSync(
      "node",
      [path.join(installedScripts, "render-issue-body.mjs"), findingsPath, "AUD-001", "--out", issuePath],
      { cwd: targetRepo, encoding: "utf8" },
    );
    assert.equal(renderRes.status, 0, renderRes.stderr);
    const rendered = fs.readFileSync(issuePath, "utf8");
    assert.match(rendered, /AUD-001/);
    assert.match(rendered, /src\/index\.js:1-1/);

    const afterSnapshot = snapshotTree(installedPlugin);
    assert.deepEqual(
      afterSnapshot,
      beforeSnapshot,
      "Bundled scripts must not create, modify, or delete files inside the installed plugin directory",
    );
  } finally {
    chmodWritableRecursive(installedPlugin);
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});
