"use strict";

/* Minimal HTML escaping + URL allow-listing for anything user- or data-supplied
   that lands in innerHTML or href. */

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function safeUrl(url) {
  if (typeof url !== "string" || url.length === 0) return null;
  try {
    const u = new URL(url, window.location.href);
    return u.protocol === "http:" || u.protocol === "https:" || u.protocol === "mailto:"
      ? u.href
      : null;
  } catch {
    return null;
  }
}
