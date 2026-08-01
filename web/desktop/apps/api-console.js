"use strict";

import { ENDPOINTS, buildUrl, prettyJson, buildCurl } from "../../data/api-endpoints.js";
import { escapeHtml } from "../../core/escape.js";
import { renderJson, fmtSize, copyText, flashCopy } from "./api-common.js";

/* Consultas tab — Postman-like console: method chip + live URL bar,
   key/value param table, play/copy actions, highlighted JSON response.
   GETs run live on demand and fall back to the demo; POST /api/contact is
   demo-only (never sends a real email). */

export function initApiConsole(queryEl, { origin }) {
  const drawerEl = queryEl.querySelector(".api-drawer");
  const drawerHeadEl = queryEl.querySelector("[data-drawer]");
  const listEl = queryEl.querySelector(".api-list");
  const methodEl = queryEl.querySelector("[data-method]");
  const urlEl = queryEl.querySelector("[data-url]");
  const ptWrapEl = queryEl.querySelector(".api-pt-wrap");
  const ptBody = queryEl.querySelector("[data-pt]");
  const ptHint = queryEl.querySelector("[data-pt-hint]");
  const lockEl = queryEl.querySelector("[data-lock]");
  const chipEl = queryEl.querySelector("[data-chip]");
  const resMetaEl = queryEl.querySelector("[data-resmeta]");
  const copyJsonBtn = queryEl.querySelector('[data-copy="json"]');
  const jsonEl = queryEl.querySelector(".api-json");

  let current = 0;
  let lastRaw = "";
  let runSeq = 0;

  function addRow(key, value) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input class="pt-key" placeholder="param" value="${escapeHtml(key)}" spellcheck="false"></td>
      <td><input class="pt-val" placeholder="value" value="${escapeHtml(value)}" spellcheck="false"></td>
      <td><button class="pt-del" type="button" title="remove" aria-label="remove param">&times;</button></td>`;
    ptBody.appendChild(tr);
  }

  function renderParams(ep) {
    ptBody.innerHTML = "";
    if (!ep.params) {
      ptWrapEl.hidden = true;
      return;
    }
    ptWrapEl.hidden = false;
    for (const p of ep.params) addRow(p.key, p.default ?? "");
    syncHint();
  }

  function syncHint() {
    ptHint.hidden = ptBody.rows.length > 0;
    if (!ptHint.hidden) ptHint.textContent = "no params — add one to include it";
  }

  function valuesFromInputs() {
    const values = {};
    for (const tr of ptBody.rows) {
      const k = tr.querySelector(".pt-key").value.trim();
      if (!k) continue;
      values[k] = tr.querySelector(".pt-val").value.trim();
    }
    return values;
  }

  function updateUrl() {
    const ep = ENDPOINTS[current];
    urlEl.textContent = `${origin}${buildUrl(ep, valuesFromInputs())}`;
  }

  function render() {
    const ep = ENDPOINTS[current];
    methodEl.textContent = ep.method;
    methodEl.className = `m m-${ep.method === "GET" ? "get" : "post"}`;
    const runBtn = queryEl.querySelector("[data-run]");
    runBtn.disabled = ep.live === false;
    runBtn.title = ep.live === false ? "demo only — no live requests" : "ejecutar";
    lockEl.hidden = ep.live !== false;
    renderParams(ep);
    updateUrl();
    showDemo();
  }

  function setResponse({ html, raw, chip, chipCls, meta }) {
    jsonEl.innerHTML = html;
    lastRaw = raw;
    chipEl.textContent = chip;
    chipEl.className = `api-chip ${chipCls}`;
    resMetaEl.textContent = meta;
    copyJsonBtn.hidden = false;
  }

  function showDemo() {
    const ep = ENDPOINTS[current];
    setResponse({
      html: renderJson(ep.demo),
      raw: prettyJson(ep.demo),
      chip: "demo",
      chipCls: "dim",
      meta: "expected response",
    });
  }

  async function runLive() {
    const ep = ENDPOINTS[current];
    if (ep.live === false) {
      showDemo();
      return;
    }
    const myRun = ++runSeq;
    const url = buildUrl(ep, valuesFromInputs());
    resMetaEl.textContent = `GET ${url} …`;
    const t0 = performance.now();
    try {
      const res = await fetch(url);
      const ms = Math.round(performance.now() - t0);
      const data = await res.json();
      const raw = prettyJson(data);
      const reqId = escapeHtml(res.headers.get("X-Request-ID") || "-");
      const bytes = fmtSize(new TextEncoder().encode(raw).length);
      if (myRun !== runSeq) return;
      setResponse({
        html: renderJson(data),
        raw,
        chip: `HTTP ${res.status}`,
        chipCls: res.ok ? "ok" : "err",
        meta: `${ms}ms · ${bytes} · req ${reqId}`,
      });
      if (!res.ok) {
        resMetaEl.textContent += " → demo";
        jsonEl.innerHTML = renderJson(ep.demo);
        lastRaw = prettyJson(ep.demo);
      }
    } catch {
      if (myRun !== runSeq) return;
      const ms = Math.round(performance.now() - t0);
      setResponse({
        html: renderJson(ep.demo),
        raw: prettyJson(ep.demo),
        chip: "fail",
        chipCls: "err",
        meta: `${ms}ms → demo`,
      });
    }
  }

  async function onCopy(kind, btn) {
    const text =
      kind === "json"
        ? lastRaw
        : buildCurl(ENDPOINTS[current], valuesFromInputs(), origin);
    if (!text) return;
    const ok = await copyText(text);
    if (ok) flashCopy(btn);
    else btn.classList.add("err");
  }

  listEl.innerHTML = ENDPOINTS.map(
    (ep, i) =>
      `<div class="api-ep" data-i="${i}">
        <span class="m m-${ep.method === "GET" ? "get" : "post"}">${ep.method}</span>
        <span class="api-ep-path">${escapeHtml(ep.path)}</span>
        <span class="api-ep-desc">${escapeHtml(ep.desc)}</span>
      </div>`,
  ).join("");

  const setDrawer = (open) => {
    drawerEl.classList.toggle("open", open);
    drawerHeadEl.setAttribute("aria-expanded", String(open));
  };

  const onQueryClick = (e) => {
    if (e.target.closest("[data-drawer]")) {
      setDrawer(!drawerEl.classList.contains("open"));
      return;
    }
    const row = e.target.closest(".api-ep");
    if (row) {
      runSeq++;
      current = Number(row.dataset.i);
      listEl.querySelectorAll(".api-ep").forEach((el, i) =>
        el.classList.toggle("active", i === current),
      );
      render();
      setDrawer(false);
      return;
    }
    if (e.target.closest(".api-add")) {
      addRow("", "");
      syncHint();
      updateUrl();
      return;
    }
    if (e.target.closest(".pt-del")) {
      e.target.closest("tr").remove();
      syncHint();
      updateUrl();
      return;
    }
    const run = e.target.closest("[data-run]");
    if (run && !run.disabled) {
      runLive();
      return;
    }
    if (e.target.closest(".api-demo")) {
      showDemo();
      return;
    }
    const copy = e.target.closest("[data-copy]");
    if (copy) onCopy(copy.dataset.copy, copy);
  };

  const onQueryInput = (e) => {
    if (e.target.matches(".pt-key, .pt-val")) {
      syncHint();
      updateUrl();
    }
  };

  queryEl.addEventListener("click", onQueryClick);
  queryEl.addEventListener("input", onQueryInput);

  listEl.querySelector(".api-ep").classList.add("active");
  render();

  return () => {
    queryEl.removeEventListener("click", onQueryClick);
    queryEl.removeEventListener("input", onQueryInput);
  };
}
