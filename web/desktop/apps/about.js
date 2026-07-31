"use strict";

import { loadProfile, getNeofetchData } from "../../data/content.js";
import { startH3D } from "../../data/h3d.js";
import { escapeHtml } from "../../core/escape.js";

function buildNeofetch() {
  return getNeofetchData()
    .map(
      ([k, v]) =>
        `<div class="nf-row"><span class="nf-k">${k}</span>${v}</div>`,
    )
    .join("");
}

export async function mountAbout(body) {
  body.classList.add("about");

  let profile;
  try {
    profile = await loadProfile();
  } catch {
    profile = {};
  }

  const education = (profile.education || [])
    .map((e) => `<div class="about-row">\u25b8 ${escapeHtml(e)}</div>`)
    .join("");

  body.innerHTML = `
    <div class="about-top">
      <div class="about-col">
        <pre class="h3d-pre"></pre>
      </div>
      <div class="about-col">
        <div class="about-neofetch">
          <div class="nf-title">hugo@curiosity</div>
          <div class="nf-sep">\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500</div>
          ${buildNeofetch()}
        </div>
      </div>
    </div>
    <div class="about-sep"></div>
    <div class="about-scroll">
      <div class="about-cols">
        <div class="about-left">
          <div class="about-intro">${escapeHtml(profile.intro || "")}</div>

          <div class="about-h">HOW I WORK</div>
          <div class="about-row">${escapeHtml(profile.howIWork || "")}</div>
        </div>

        <div class="about-right">
          <div class="about-h">EDUCATION</div>
          ${education}

          <div class="about-h">MY PHILOSOPHY</div>
          <div class="about-row">${escapeHtml(profile.aboutPhilosophy || "")}</div>
        </div>
      </div>

      <div class="about-motto">
        &ldquo;${escapeHtml(profile.philosophy || "")}&rdquo;
      </div>
    </div>`;

  const pre = body.querySelector(".h3d-pre");
  
  // prevents layout shift before first rAF
  pre.textContent = Array.from({ length: 16 }, () => " ".repeat(30)).join("\n");
  startH3D(pre);
}
