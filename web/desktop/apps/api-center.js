"use strict";

import { escapeHtml } from "../../core/escape.js";
import { fmtUptime } from "./api-common.js";

/* API Center tab — live dashboard: status tile + latency sparkline,
   /api/meta metrics (uptime, requests, version, per-path), content strip.
   Polls on a self-chaining timeout (no overlap) and pauses when hidden. */

const REFRESH_MS = 15000;

export function initApiCenter(centerEl) {
  const tiles = {
    status: centerEl.querySelector('[data-tile="status"]'),
    uptime: centerEl.querySelector('[data-tile="uptime"]'),
    requests: centerEl.querySelector('[data-tile="requests"]'),
    version: centerEl.querySelector('[data-tile="version"]'),
  };
  const barsEl = centerEl.querySelector(".ac-bars");
  const latStatsEl = centerEl.querySelector("[data-lat]");
  const methodsEl = centerEl.querySelector("[data-methods]");
  const pathsEl = centerEl.querySelector(".ac-meta-paths");
  const dataStripEl = centerEl.querySelector("[data-data]");

  const lats = [];

  function renderBars() {
    if (!lats.length) return;
    const max = Math.max(...lats);
    barsEl.innerHTML = lats
      .map((ms) => {
        const h = max ? Math.max(3, Math.round((ms / max) * 28)) : 3;
        return `<div class="ac-bar" title="${ms}ms" style="height:${h}px"></div>`;
      })
      .join("");
    const min = Math.min(...lats);
    const avg = Math.round(lats.reduce((a, b) => a + b, 0) / lats.length);
    latStatsEl.textContent = `${min}ms · ${avg}ms · ${max}ms`;
  }

  function pushLat(ms) {
    lats.push(ms);
    if (lats.length > 10) lats.shift();
    renderBars();
  }

  async function checkHealth() {
    tiles.status.innerHTML = `<span class="dim">…</span>`;
    const t0 = performance.now();
    try {
      const res = await fetch("/api/health");
      const ms = Math.round(performance.now() - t0);
      pushLat(ms);
      if (!res.ok) throw new Error();
      const data = await res.json();
      tiles.status.innerHTML =
        `<span class="st-dot st-on"></span><span class="ok">online</span>` +
        `<span class="dim"> · ${ms}ms</span>`;
      tiles.status.title = `${escapeHtml(data.ts || "")} · req ${escapeHtml(res.headers.get("X-Request-ID") || "-")}`;
    } catch {
      const ms = Math.round(performance.now() - t0);
      pushLat(ms);
      tiles.status.innerHTML =
        `<span class="st-dot st-off"></span><span class="err">offline</span>` +
        `<span class="dim"> · ${ms}ms</span>`;
      tiles.status.title = "demo mode";
    }
  }

  async function loadMeta() {
    tiles.uptime.innerHTML = `<span class="dim">…</span>`;
    tiles.requests.innerHTML = `<span class="dim">—</span>`;
    tiles.version.innerHTML = `<span class="dim">—</span>`;
    try {
      const res = await fetch("/api/meta");
      if (!res.ok) throw new Error();
      const m = await res.json();
      const split = Object.entries(m.requests.by_method)
        .map(([k, v]) => `${k} ${v}`)
        .join(" · ");
      tiles.uptime.textContent = fmtUptime(m.uptime_s);
      tiles.uptime.title = `started ${escapeHtml(m.started_at)}`;
      tiles.requests.textContent = m.requests.total;
      tiles.requests.title = split;
      tiles.version.textContent = m.version;
      tiles.version.title = `started ${escapeHtml(m.started_at)}`;
      methodsEl.textContent = split;

      const paths = Object.entries(m.requests.by_path).sort((a, b) => b[1] - a[1]);
      const max = paths.length ? paths[0][1] : 0;
      pathsEl.innerHTML = paths.length
        ? paths
            .map(
              ([p, n]) =>
                `<div class="ac-row">
                  <code>${escapeHtml(p)}</code>
                  <span class="ac-count">
                    <span class="ac-count-bar" style="width:${max ? Math.round((n / max) * 100) : 0}%"></span>
                    <b>${n}</b>
                  </span>
                </div>`,
            )
            .join("")
        : `<span class="dim">no /api requests yet</span>`;
    } catch {
      tiles.uptime.innerHTML = `<span class="err">unreachable</span>`;
      tiles.requests.innerHTML = `<span class="err">—</span>`;
      tiles.version.innerHTML = `<span class="err">—</span>`;
      methodsEl.textContent = "";
      pathsEl.innerHTML = `<span class="err">backend unreachable · demo mode</span>`;
    }
  }

  async function loadData() {
    dataStripEl.innerHTML = `<span class="dim">loading content…</span>`;
    try {
      const [p, x] = await Promise.all([
        fetch("/api/projects").then((r) => r.json()),
        fetch("/api/experience").then((r) => r.json()),
      ]);
      dataStripEl.innerHTML =
        `<span class="dim">content</span> · <b>${Array.isArray(p) ? p.length : "-"}</b> projects` +
        ` · <b>${(x.achievements ?? []).length}</b> achievements`;
    } catch {
      dataStripEl.innerHTML = `<span class="dim">content</span> · <span class="err">backend unreachable</span>`;
    }
  }

  const refresh = () => {
    checkHealth();
    loadMeta();
    loadData();
  };

  const onCenterClick = (e) => {
    if (e.target.closest("[data-refresh]")) refresh();
  };
  centerEl.addEventListener("click", onCenterClick);

  refresh();

  let timer = null;
  const tick = async () => {
    if (!document.hidden) await Promise.all([checkHealth(), loadMeta(), loadData()]);
    timer = setTimeout(tick, REFRESH_MS);
  };
  timer = setTimeout(tick, REFRESH_MS);

  return () => {
    clearTimeout(timer);
    centerEl.removeEventListener("click", onCenterClick);
  };
}
