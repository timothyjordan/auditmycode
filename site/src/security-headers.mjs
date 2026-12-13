export const SECURITY_HEADERS = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": [
    "default-src 'self'",
    "img-src 'self' data:",
    "style-src 'self'",
    "script-src 'self'",
    "font-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join("; ")
});

export function formatCloudflareHeadersFile() {
  const lines = ["/*"];
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    lines.push(`  ${key}: ${value}`);
  }
  lines.push("");
  lines.push("/fonts/*");
  lines.push("  Cache-Control: public, max-age=31536000, immutable");
  lines.push("");
  return lines.join("\n");
}
