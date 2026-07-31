"use strict";

import { loadExperience } from "../../data/content.js";
import { escapeHtml } from "../../core/escape.js";

const REQUIRED = ["company", "role", "date", "type", "paragraphs", "achievements", "incident", "stack"];

export async function mountExperience(body) {
  body.classList.add("experience");

  let e;
  try {
    e = await loadExperience();
  } catch {
    body.innerHTML = `<div class="exp-err">Failed to load experience. API unreachable.</div>`;
    return;
  }

  const missing = REQUIRED.filter((k) => e[k] == null);
  if (missing.length || !Array.isArray(e.paragraphs) || !Array.isArray(e.achievements)) {
    body.innerHTML = `<div class="exp-err">Experience data is incomplete (missing: ${missing.join(", ")}).</div>`;
    return;
  }

  const badges = (items) =>
    (items || []).map((t) => `<span class="exp-badge">${escapeHtml(t)}</span>`).join("");

  const chapters = [
    {
      label: "ARRIVAL",
      body: `
        <p>${escapeHtml(e.paragraphs[0])}</p>
        <div class="exp-stack-heading">STACK</div>
        <div class="exp-stack-toggle">
          <button class="exp-toggle-btn active" data-stack="then">THEN</button>
          <button class="exp-toggle-btn" data-stack="now">NOW</button>
        </div>
        <div class="exp-stack-badges">
          <div class="exp-stack-items active" data-stack="then">${badges(e.stack.then)}</div>
          <div class="exp-stack-items" data-stack="now">${badges(e.stack.now)}</div>
        </div>`,
    },
    {
      label: "WHAT I BUILT",
      body: `
        <p>${escapeHtml(e.paragraphs[1])}</p>
        <div class="exp-logros">
          ${e.achievements
            .map(
              (a) => `
            <div class="exp-logro">
              <span class="exp-logro-n">${escapeHtml(a.n)}.</span>
              <span class="exp-logro-t">${escapeHtml(a.title)}</span>
              <span class="exp-logro-d">${escapeHtml(a.desc)}</span>
            </div>`,
            )
            .join("")}
        </div>`,
    },
    {
      label: "INCIDENT",
      body: `
        <div class="exp-incident">
          ${e.incident
            .split("\n\n")
            .map((p) => `<p>${escapeHtml(p.trim())}</p>`)
            .join("")}
        </div>`,
    },
  ];

  body.innerHTML = `
    <div class="exp-header">
      <div class="exp-company">${escapeHtml(e.company)}</div>
      <div class="exp-meta">${escapeHtml(e.role)} · ${escapeHtml(e.date)} · ${escapeHtml(e.type)}</div>
    </div>

    <div class="exp-chapters" id="exp-chapters">
      ${chapters
        .map(
          (ch, i) => `
        <div class="exp-chapter" data-index="${i}">
          <div class="exp-chapter-title">${ch.label}</div>
          <div class="exp-chapter-body">${ch.body}</div>
        </div>`,
        )
        .join("")}
    </div>

    <div class="exp-dots">
      ${chapters
        .map(
          (_, i) => `
        <span class="exp-dot${i === 0 ? " active" : ""}" data-index="${i}"></span>`,
        )
        .join("")}
    </div>`;

  const chaptersEl = body.querySelector("#exp-chapters");
  const dots = body.querySelectorAll(".exp-dot");

  const dotClicks = [];
  dots.forEach((dot) => {
    const handler = () => {
      const idx = Number(dot.dataset.index);
      chaptersEl.scrollTo({
        left: idx * chaptersEl.clientWidth,
        behavior: "smooth",
      });
    };
    dot.addEventListener("click", handler);
    dotClicks.push([dot, handler]);
  });

  let ticking = false;
  const onScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const idx = Math.round(chaptersEl.scrollLeft / chaptersEl.clientWidth);
        dots.forEach((d, i) => d.classList.toggle("active", i === idx));
        ticking = false;
      });
      ticking = true;
    }
  };
  chaptersEl.addEventListener("scroll", onScroll);

  let accum = 0;
  let accumDir = 0;
  const onWheel = (e) => {
    if (e.deltaY === 0 && e.deltaX === 0) return;
    e.preventDefault();

    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    const delta = absX > absY ? e.deltaX : e.deltaY;
    const dir = delta > 0 ? 1 : -1;

    if (dir !== accumDir) {
      accum = 0;
      accumDir = dir;
    }
    accum += Math.abs(delta);

    const cw = chaptersEl.clientWidth;
    const threshold = cw * 0.3;
    if (accum >= threshold) {
      const current = Math.round(chaptersEl.scrollLeft / cw);
      const maxIdx = chaptersEl.children.length - 1;
      const target = Math.max(0, Math.min(maxIdx, current + dir));
      if (target !== current)
        chaptersEl.scrollTo({ left: target * cw, behavior: "smooth" });
      accum = 0;
    }
  };
  chaptersEl.addEventListener("wheel", onWheel, { passive: false });

  const toggleBtns = body.querySelectorAll(".exp-toggle-btn");
  const stackItems = body.querySelectorAll(".exp-stack-items");

  const toggleClicks = [];
  toggleBtns.forEach((btn) => {
    const handler = () => {
      const stack = btn.dataset.stack;
      toggleBtns.forEach((b) => b.classList.toggle("active", b === btn));
      stackItems.forEach((el) =>
        el.classList.toggle("active", el.dataset.stack === stack),
      );
    };
    btn.addEventListener("click", handler);
    toggleClicks.push([btn, handler]);
  });

  return () => {
    dotClicks.forEach(([el, h]) => el.removeEventListener("click", h));
    chaptersEl.removeEventListener("scroll", onScroll);
    chaptersEl.removeEventListener("wheel", onWheel);
    toggleClicks.forEach(([el, h]) => el.removeEventListener("click", h));
  };
}
