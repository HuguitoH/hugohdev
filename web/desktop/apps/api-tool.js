"use strict";

import { initApiCenter } from "./api-center.js";
import { initApiConsole } from "./api-console.js";

/* API explorer app — two tabs:
   API Center: live dashboard (status, latency sparkline, backend /api/meta
               metrics, content counts) — see api-center.js.
   Consultas:  Postman-like console — method chip + live URL bar, key/value
               param table, play/copy actions, highlighted JSON response —
               see api-console.js. */

const PANELS = `
  <div class="api-panel api-center active">
    <div class="ac-toolbar">
      <div class="api-h">API CENTER</div>
      <button class="api-ic" type="button" data-refresh title="refresh"><i class="bi bi-arrow-clockwise"></i></button>
    </div>
    <div class="ac-tiles">
      <div class="ac-tile"><span class="ac-tile-k">STATUS</span><span class="ac-tile-v" data-tile="status"><span class="dim">…</span></span></div>
      <div class="ac-tile"><span class="ac-tile-k">UPTIME</span><span class="ac-tile-v" data-tile="uptime"><span class="dim">—</span></span></div>
      <div class="ac-tile"><span class="ac-tile-k">REQUESTS</span><span class="ac-tile-v" data-tile="requests"><span class="dim">—</span></span></div>
      <div class="ac-tile"><span class="ac-tile-k">VERSION</span><span class="ac-tile-v" data-tile="version"><span class="dim">—</span></span></div>
    </div>
    <div class="ac-data-strip" data-data><span class="dim">loading content…</span></div>
    <div class="ac-card">
      <div class="ac-card-h">LATENCY <span class="dim">· last 10</span></div>
      <div class="ac-bars"></div>
      <div class="ac-lat-stats dim" data-lat>no samples yet</div>
    </div>
    <div class="ac-card">
      <div class="ac-card-h">REQUESTS BY PATH <span class="dim" data-methods></span></div>
      <div class="ac-meta-paths"><span class="dim">loading…</span></div>
    </div>
  </div>

  <div class="api-panel api-query">
    <div class="api-drawer">
      <button class="api-drawer-h" type="button" data-drawer aria-expanded="false">
        <span>ENDPOINTS</span>
        <span class="api-drawer-chev"><i class="bi bi-chevron-down"></i></span>
      </button>
      <div class="api-drawer-body">
        <div class="api-list"></div>
      </div>
    </div>
    <div class="api-console">
      <div class="api-req">
        <span class="m" data-method>GET</span>
        <code class="api-url" data-url>/api/health</code>
        <button class="api-ic" type="button" data-copy="curl" title="copy curl"><i class="bi bi-copy"></i></button>
      </div>
      <div class="api-pt-wrap">
        <table class="api-pt">
          <thead><tr><th>key</th><th>value</th><th></th></tr></thead>
          <tbody data-pt></tbody>
        </table>
        <div class="api-pt-foot">
          <button class="api-add" type="button">+ añadir</button>
          <span class="api-pt-hint dim" data-pt-hint hidden></span>
        </div>
      </div>
      <div class="api-actions">
        <span class="api-lock dim" data-lock hidden><i class="bi bi-lock"></i> demo only</span>
        <button class="api-demo" type="button">demo</button>
        <button class="api-run" type="button" data-run title="ejecutar"><i class="bi bi-play-fill"></i></button>
      </div>
      <div class="api-res-head">
        <span class="api-chip dim" data-chip>demo</span>
        <span class="api-res-meta dim" data-resmeta>expected response</span>
        <button class="api-ic" type="button" data-copy="json" title="copy json" hidden><i class="bi bi-copy"></i></button>
      </div>
      <pre class="api-json"></pre>
    </div>
  </div>`;

export function mountApi(body) {
  body.classList.add("api");
  body.innerHTML = `
    <div class="api-tabs">
      <button class="api-tab active" type="button" data-tab="center">API Center</button>
      <button class="api-tab" type="button" data-tab="query">Consultas</button>
    </div>
    ${PANELS}`;

  const tabsEl = body.querySelector(".api-tabs");
  const centerEl = body.querySelector(".api-center");
  const queryEl = body.querySelector(".api-query");

  const setTab = (name) => {
    tabsEl.querySelectorAll(".api-tab").forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === name),
    );
    centerEl.classList.toggle("active", name === "center");
    queryEl.classList.toggle("active", name === "query");
  };
  const onTabsClick = (e) => {
    const btn = e.target.closest(".api-tab");
    if (btn) setTab(btn.dataset.tab);
  };
  tabsEl.addEventListener("click", onTabsClick);

  const teardownCenter = initApiCenter(centerEl);
  const teardownConsole = initApiConsole(queryEl, { origin: window.location.origin });

  return () => {
    tabsEl.removeEventListener("click", onTabsClick);
    teardownCenter();
    teardownConsole();
  };
}
