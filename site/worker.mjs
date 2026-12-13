import { SECURITY_HEADERS } from "./src/security-headers.mjs";

const MARKDOWN_ROUTES = new Map([
  ["/", "/index.md"],
  ["/how-it-works", "/how-it-works.md"]
]);

export function prefersMarkdown(acceptHeader) {
  if (!acceptHeader || typeof acceptHeader !== "string") return false;
  let mdQuality = -1;
  let htmlQuality = -1;

  for (const part of acceptHeader.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [mediaTypeRaw, ...params] = trimmed.split(";").map((s) => s.trim().toLowerCase());
    let q = 1;
    for (const p of params) {
      if (p.startsWith("q=")) {
        const parsed = Number.parseFloat(p.slice(2));
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    if (mediaTypeRaw === "text/markdown") {
      mdQuality = Math.max(mdQuality, q);
    } else if (mediaTypeRaw === "text/html" || mediaTypeRaw === "application/xhtml+xml") {
      htmlQuality = Math.max(htmlQuality, q);
    }
  }

  return mdQuality > 0 && mdQuality >= htmlQuality;
}

function applyHeaders(response, extraHeaders = {}) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  for (const [key, value] of Object.entries(extraHeaders)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Canonicalize /how-it-works/ -> /how-it-works so browsers and agents share one URL
    if (url.pathname === "/how-it-works/") {
      const target = new URL("/how-it-works" + url.search, url.origin);
      return applyHeaders(Response.redirect(target.toString(), 301), {
        "Vary": "Accept"
      });
    }

    const mdAssetPath = MARKDOWN_ROUTES.get(url.pathname);
    if (
      mdAssetPath &&
      (request.method === "GET" || request.method === "HEAD") &&
      prefersMarkdown(request.headers.get("Accept"))
    ) {
      const mdUrl = new URL(mdAssetPath, url.origin);
      const mdReq = new Request(mdUrl.toString(), { method: request.method });
      const assetRes = await env.ASSETS.fetch(mdReq);
      if (assetRes.ok) {
        return applyHeaders(assetRes, {
          "Content-Type": "text/markdown; charset=utf-8",
          "Vary": "Accept"
        });
      }
    }

    const assetRes = await env.ASSETS.fetch(request);
    return applyHeaders(assetRes, {
      "Vary": "Accept"
    });
  }
};
