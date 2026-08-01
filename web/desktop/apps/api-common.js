"use strict";

import { escapeHtml } from "../../core/escape.js";

/* Shared helpers for the API explorer (API Center + Consultas). */

/* Lightweight JSON syntax highlighter — renders a value as HTML spans.
   Leaves are escaped so quotes render literally (escapeHtml escapes them). */
export function renderJson(value, pad = "") {
  const pad2 = pad + "  ";
  if (value === null) return '<span class="j-null">null</span>';
  const t = typeof value;
  if (t === "string")
    return `<span class="j-str">"${escapeHtml(JSON.stringify(value).slice(1, -1))}"</span>`;
  if (t === "number") return `<span class="j-num">${escapeHtml(String(value))}</span>`;
  if (t === "boolean") return `<span class="j-bool">${value}</span>`;
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const inner = value.map((v) => pad2 + renderJson(v, pad2)).join(",\n");
    return `[\n${inner}\n${pad}]`;
  }
  const keys = Object.keys(value);
  if (keys.length === 0) return "{}";
  const inner = keys
    .map(
      (k) =>
        `${pad2}<span class="j-key">"${escapeHtml(k)}"</span>: ${renderJson(value[k], pad2)}`,
    )
    .join(",\n");
  return `{\n${inner}\n${pad}}`;
}

export function fmtUptime(s) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function fmtSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function flashCopy(btn) {
  const inner = btn.innerHTML;
  btn.innerHTML = `<i class="bi bi-check"></i>`;
  btn.classList.add("ok");
  setTimeout(() => {
    btn.innerHTML = inner;
    btn.classList.remove("ok");
  }, 1400);
}
