"use strict";

import { loadProjects } from "../../data/content.js";
import { escapeHtml, safeUrl } from "../../core/escape.js";

const MARKERS = {
  flagship: "*",
  research: ">",
  systems: "$",
  ml: "~",
  game: "#",
};

const LINK_ICONS = {
  repo: "github",
  demo: "box-arrow-up-right",
  analysis: "journal",
};

const REQUIRED = ["name", "kind", "hook", "what", "highlights", "stack", "links"];

export async function mountProjects(body) {
  body.classList.add("projects");

  let PROJECTS;
  try {
    PROJECTS = await loadProjects();
  } catch {
    body.innerHTML = `<div class="proj-err">Failed to load projects. API unreachable.</div>`;
    return;
  }

  if (!Array.isArray(PROJECTS) || PROJECTS.length === 0) {
    body.innerHTML = `<div class="proj-err">No projects found.</div>`;
    return;
  }

  const list = document.createElement("div");
  list.className = "proj-list";
  list.innerHTML = PROJECTS.map(
    (p, i) =>
      `<div class="proj-item${p.status === "wip" ? " wip" : ""}" data-idx="${i}">
        <span class="mark kind-${escapeHtml(p.kind)}">${MARKERS[p.kind] || "\u00b7"}</span>
        <span class="name">${escapeHtml(p.name)}</span>
        <span class="tag">${(p.tags || []).slice(0, 2).map(escapeHtml).join(" \u00b7 ")}</span>
      </div>`,
  ).join("");

  const detail = document.createElement("div");
  detail.className = "proj-detail";

  body.append(list, detail);

  function showDetail(idx) {
    const p = PROJECTS[idx];
    list
      .querySelectorAll(".proj-item")
      .forEach((el, i) => el.classList.toggle("active", i === idx));

    const missing = REQUIRED.filter((k) => p[k] == null);
    if (missing.length) {
      detail.innerHTML = `<div class="proj-err">Incomplete project entry (missing: ${missing.join(", ")}).</div>`;
      return;
    }

    const linksHtml = Object.entries(p.links)
      .map(([k, v]) => {
        const url = safeUrl(v);
        return url
          ? `<a class="proj-link" href="${url}" target="_blank" rel="noopener"><i class="bi bi-${LINK_ICONS[k] || "link-45deg"}"></i> ${escapeHtml(k)}</a>`
          : "";
      })
      .join("");

    detail.innerHTML = `
      <div class="proj-detail-name kind-${escapeHtml(p.kind)}">${escapeHtml(p.name)}</div>
      <div class="proj-hook">${escapeHtml(p.hook)}</div>
      <div class="proj-what">${escapeHtml(p.what)}</div>
      <div class="proj-highlights">${p.highlights
        .map(
          (h, i) =>
            `<div class="proj-highlight"><span class="proj-hl-n">${i + 1}.</span> ${escapeHtml(h)}</div>`,
        )
        .join("")}</div>
      <div class="proj-stack">${p.stack
        .map((s) => `<span class="proj-badge kind-${escapeHtml(p.kind)}">${escapeHtml(s)}</span>`)
        .join("")}</div>
      ${linksHtml ? `<div class="proj-links">${linksHtml}</div>` : ""}`;
  }

  const onListClick = (e) => {
    const item = e.target.closest(".proj-item");
    if (item) showDetail(Number(item.dataset.idx));
  };

  list.addEventListener("click", onListClick);
  showDetail(0);

  return () => {
    list.removeEventListener("click", onListClick);
  };
}
