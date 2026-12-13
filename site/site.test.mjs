import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { buildSite, renderMarkdown } from "./build.mjs";
import { SECURITY_HEADERS } from "./src/security-headers.mjs";
import worker, { prefersMarkdown } from "./worker.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = buildSite();

function readDist(relPath) {
  return fs.readFileSync(path.join(DIST_DIR, relPath), "utf8");
}

function resolveRouteToDist(urlPath) {
  const clean = urlPath.split("#")[0].split("?")[0];
  if (!clean || clean === "/") return path.join(DIST_DIR, "index.html");
  const direct = path.join(DIST_DIR, clean.replace(/^\/+/, ""));
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const dirIndex = path.join(direct, "index.html");
  if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) return dirIndex;
  return null;
}

test("build emits all required HTML, Markdown, discovery, font, and Cloudflare files", () => {
  const required = [
    "index.html",
    "how-it-works/index.html",
    "404.html",
    "index.md",
    "how-it-works.md",
    "llms.txt",
    "sitemap.md",
    "sitemap.xml",
    "favicon.svg",
    "og-image.svg",
    "og-image.png",
    "_headers",
    "styles/main.css",
    "js/site.js",
    "fonts/chakra-petch-700.woff2",
    "fonts/ibm-plex-sans-400.woff2",
    "fonts/ibm-plex-sans-500.woff2",
    "fonts/ibm-plex-sans-600.woff2",
    "fonts/jetbrains-mono-400.woff2",
    "fonts/jetbrains-mono-500.woff2",
    "fonts/jetbrains-mono-700.woff2"
  ];
  for (const rel of required) {
    assert.equal(fs.existsSync(path.join(DIST_DIR, rel)), true, `Missing dist file: ${rel}`);
  }
  const pngHeader = fs.readFileSync(path.join(DIST_DIR, "og-image.png")).subarray(0, 8);
  assert.deepEqual([...pngHeader], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.match(readDist("index.html"), /property="og:image" content="https:\/\/auditmycode\.dev\/og-image\.png"/);
});

test("all internal href and src references across generated HTML resolve to existing files", () => {
  const htmlFiles = ["index.html", "how-it-works/index.html", "404.html"];
  for (const file of htmlFiles) {
    const html = readDist(file);
    const refs = [...html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    assert.ok(refs.length > 0, `Expected internal references in ${file}`);
    for (const ref of refs) {
      assert.ok(resolveRouteToDist(ref), `Broken internal reference "${ref}" in ${file}`);
    }
  }
});

test("landing page satisfies navigation, hero, brand, and copy invariants", () => {
  const html = readDist("index.html");
  const css = readDist("styles/main.css");
  const headerMatch = html.match(/<header[\s\S]*?<\/header>/);
  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/);
  assert.ok(headerMatch, "Expected <header> element");
  assert.ok(footerMatch, "Expected <footer> element");

  const header = headerMatch[0];
  const footer = footerMatch[0];

  // Top nav invariants
  assert.match(header, />AuditMyCode</);
  assert.match(header, /href="\/how-it-works"/);
  assert.match(header, /href="https:\/\/github\.com\/timothyjordan\/auditmycode"/);
  assert.match(header, /v0\.1\.0 · ALPHA/);
  assert.doesNotMatch(header, />AMC</);
  assert.doesNotMatch(header, />6 Stages</i);
  assert.doesNotMatch(header, />Almost-Yolo</i);
  assert.doesNotMatch(header, />For Agents</i);

  // Hero invariants
  assert.match(html, /AUDIT<br>YOUR<br>CODE/);
  assert.match(html, /DEEP CODEBASE <span[^>]*>AUDIT<\/span>/);
  assert.match(html, /orchestrating runbook for multiple audit skills/i);
  assert.match(html, /npx skills add timothyjordan\/auditmycode/);
  assert.match(html, />\/auditmycode</);
  assert.match(html, />AuditMyCode\.dev</);
  assert.match(html, /STOPS BEFORE MERGE/);

  // Uniform 6-stage strip (no custom per-stage highlight classes)
  const stageMatch = html.match(/<ol class="stage-strip"[\s\S]*?<\/ol>/);
  assert.ok(stageMatch, "Expected stage strip <ol>");
  assert.match(stageMatch[0], /00 PRE-SCAN/);
  assert.match(stageMatch[0], /03 REFUTE-OR-PROMOTE/);
  assert.match(stageMatch[0], /05 HUMAN GATE/);
  assert.doesNotMatch(stageMatch[0], /font-bold|text-\[#5ac8be\]|text-\[#f6d619\]/);

  // Static bottom VHS trim (no wiggle animation)
  assert.match(html, /class="vhs-bottom-trim"/);
  assert.doesNotMatch(css, /headSwitch/);

  // Footer invariants
  assert.match(footer, /Apache-2\.0/);
  assert.match(footer, /For Agents/);
  assert.match(footer, /href="\/llms\.txt"/);
  assert.match(footer, /href="\/sitemap\.md"/);
  assert.match(footer, /href="\/sitemap\.xml"/);
});

test("no forbidden legacy strings or em-dashes exist in generated HTML, Markdown, or SVG outputs", () => {
  const files = [
    "index.html",
    "how-it-works/index.html",
    "404.html",
    "index.md",
    "how-it-works.md",
    "llms.txt",
    "sitemap.md",
    "favicon.svg",
    "og-image.svg"
  ];
  for (const rel of files) {
    const content = readDist(rel);
    assert.doesNotMatch(content, /—/, `Found em-dash in ${rel}`);
    assert.doesNotMatch(content, /NEVER AUTO-MERGES/i, `Found forbidden phrase in ${rel}`);
    assert.doesNotMatch(content, /NOW ON NPX SKILLS/i, `Found forbidden phrase in ${rel}`);
    assert.doesNotMatch(content, /ZERO AVATAR/i, `Found forbidden phrase in ${rel}`);
    assert.doesNotMatch(content, /--skill\s+auditmycode/i, `Found redundant --skill auditmycode flag in ${rel}`);
  }
  assert.doesNotMatch(readDist("js/site.js"), /--skill\s+auditmycode/i, "Found redundant --skill auditmycode flag in js/site.js");
});

test("sitemap.xml, sitemap.md, and llms.txt use canonical no-trailing-slash /how-it-works URL", () => {
  const xml = readDist("sitemap.xml");
  const smMd = readDist("sitemap.md");
  const llms = readDist("llms.txt");

  assert.match(xml, /<loc>https:\/\/auditmycode\.dev\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/auditmycode\.dev\/how-it-works<\/loc>/);
  assert.doesNotMatch(xml, /\/how-it-works\/<\/loc>/);
  assert.match(smMd, /https:\/\/auditmycode\.dev\/how-it-works\.md/);
  assert.match(llms, /https:\/\/auditmycode\.dev\/how-it-works\.md/);
  assert.match(llms, /npx skills add timothyjordan\/auditmycode/);
});

test("wrangler.jsonc and _headers match the Cloudflare Workers Static Assets contract", () => {
  const wrangler = JSON.parse(fs.readFileSync(path.join(__dirname, "wrangler.jsonc"), "utf8"));
  assert.equal(wrangler.name, "auditmycode");
  assert.equal(wrangler.assets.html_handling, "drop-trailing-slash");
  assert.equal(wrangler.assets.not_found_handling, "404-page");
  assert.deepEqual(wrangler.assets.run_worker_first, ["/", "/how-it-works", "/how-it-works/"]);
  assert.equal(wrangler.routes[0].pattern, "auditmycode.dev");
  assert.equal(wrangler.routes[0].custom_domain, true);

  const headersFile = readDist("_headers");
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    assert.ok(headersFile.includes(`${key}: ${value}`), `_headers missing ${key}`);
  }
});

test("worker handles /how-it-works/ redirect, Accept: text/markdown negotiation, and security headers", async () => {
  const mockEnv = {
    ASSETS: {
      async fetch(req) {
        const u = new URL(req.url);
        const target = resolveRouteToDist(u.pathname);
        if (!target) return new Response("Not Found", { status: 404 });
        const body = fs.readFileSync(target, "utf8");
        const ct = target.endsWith(".md")
          ? "text/markdown; charset=utf-8"
          : "text/html; charset=utf-8";
        return new Response(body, { status: 200, headers: { "Content-Type": ct } });
      }
    }
  };

  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/markdown, text/html;q=0.8"), true);
  assert.equal(prefersMarkdown("text/html, text/markdown;q=0.5"), false);
  assert.equal(prefersMarkdown("text/html,application/xhtml+xml,*/*;q=0.8"), false);

  // 1. Canonical redirect /how-it-works/ -> /how-it-works
  const redirRes = await worker.fetch(
    new Request("https://auditmycode.dev/how-it-works/?utm=1", {
      headers: { Accept: "text/markdown" }
    }),
    mockEnv
  );
  assert.equal(redirRes.status, 301);
  assert.equal(redirRes.headers.get("Location"), "https://auditmycode.dev/how-it-works?utm=1");
  assert.equal(redirRes.headers.get("Vary"), "Accept");
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    assert.equal(redirRes.headers.get(k), v);
  }

  // 2. Markdown negotiation on /how-it-works
  const mdRes = await worker.fetch(
    new Request("https://auditmycode.dev/how-it-works", {
      headers: { Accept: "text/markdown, text/html;q=0.8" }
    }),
    mockEnv
  );
  assert.equal(mdRes.status, 200);
  assert.equal(mdRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(mdRes.headers.get("Vary"), "Accept");
  assert.match(await mdRes.text(), /^# How AuditMyCode works/m);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    assert.equal(mdRes.headers.get(k), v);
  }

  // 3. Browser HTML request on / delegates to ASSETS and attaches shared security headers + Vary
  const htmlRes = await worker.fetch(
    new Request("https://auditmycode.dev/", {
      headers: { Accept: "text/html,application/xhtml+xml,*/*;q=0.8" }
    }),
    mockEnv
  );
  assert.equal(htmlRes.status, 200);
  assert.equal(htmlRes.headers.get("Content-Type"), "text/html; charset=utf-8");
  assert.equal(htmlRes.headers.get("Vary"), "Accept");
  assert.match(await htmlRes.text(), /<!DOCTYPE html>/);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    assert.equal(htmlRes.headers.get(k), v);
  }
});

test("renderMarkdown terminates cleanly on lone pipe lines and non-word code fence info strings", () => {
  const sample = [
    "# Sample",
    "",
    "| lone pipe line without separator",
    "",
    "```c++",
    "int main() { return 0; }",
    "```",
    "",
    "```bash title=example",
    "echo ok",
    "```",
    "",
    "Trailing paragraph."
  ].join("\n");

  const { title, html } = renderMarkdown(sample);
  assert.equal(title, "Sample");
  assert.match(html, /<p>\| lone pipe line without separator<\/p>/);
  assert.match(html, /<span>c\+\+<\/span>/);
  assert.match(html, /<span>bash<\/span>/);
  assert.match(html, /<p>Trailing paragraph\.<\/p>/);

  const xml = readDist("sitemap.xml");
  const todayIso = new Date().toISOString().slice(0, 10);
  assert.ok(xml.includes(`<lastmod>${todayIso}</lastmod>`), "sitemap.xml should use current build date");
});

