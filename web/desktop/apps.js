"use strict";

import { PROJECTS } from "../data/content.js";
import { startH3D } from "../data/h3d.js";
import { mountTerminal } from "./terminal.js";

export const apps = {
  about: () => ({ title: "about — hugohdev", mount: mountAbout }),
  terminal: () => ({ title: "terminal — zsh", mount: mountTerminal }),
  projects: () => ({ title: "~/projects", mount: mountProjects }),
  experience: () => ({ title: "~/experience", mount: mountExperience }),
  contact: () => ({ title: "contact", mount: mountContact }),
};

/* ─── About ─── */

function buildNeofetch() {
  const browsers = { Edg: "Edge", OPR: "Opera", Firefox: "Firefox", Chrome: "Chrome" };
  const ua = navigator.userAgent;
  const browser = Object.entries(browsers).find(([k]) => ua.includes(k))?.[1] ?? "Chromium";

  let os = navigator.platform || "unknown";
  if (ua.includes("Linux")) os = "Arch Linux";
  else if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac")) os = "macOS";

  const cpus = navigator.hardwareConcurrency ?? "?";
  const mem = navigator.deviceMemory ? `${navigator.deviceMemory} GB` : "?";
  const res = `${screen.width}\xd7${screen.height}`;

  return [
    ["OS", "hugohdev OS"],
    ["Host", `${os} (${browser})`],
    ["Resolution", res],
    ["Terminal", "hxTerm"],
    ["Shell", "zsh"],
    ["CPUs", String(cpus)],
    ["RAM", mem],
    ["WM", "BSP Tree"],
    ["Apps", "4 open"],
    ["Theme", "tokyo-night"],
  ].map(([k, v]) => `<div class="nf-row"><span class="nf-k">${k}</span>${v}</div>`).join("");
}

function mountAbout(body) {
  body.classList.add("about");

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
          <div class="about-intro">
            Hey, I'm Hugo \u2014 a software engineering student<br>
            obsessed with backend logic and understanding<br>
            how things tick. Always looking for the next<br>
            challenge that breaks my brain a little.
          </div>

          <div class="about-h">HOW I WORK</div>
          <div class="about-row">
            I learn things the hard way \u2014 deep dives into<br>
            the rabbit hole until I own the topic. The more<br>
            friction, the better. If a problem looks like it<br>
            will break me, that's exactly where I want to be.<br>
            I'll spend hours, nights, 4am sessions (like right<br>
            now writing this) because it doesn't feel like work<br>
            when curiosity is driving.
          </div>
        </div>

        <div class="about-right">
          <div class="about-h">EDUCATION</div>
          <div class="about-row">\u25b8 HND in Software Engineering, AI & Applied<br>  Computing \u2014 Distinction (100/100)</div>
          <div class="about-row">\u25b8 BSc at Canterbury Christ Church (Sep '26\u2013'27)</div>

          <div class="about-h">MY PHILOSOPHY</div>
          <div class="about-row">
            I ask questions that have no business being asked.<br>
            That curiosity makes me build things \u2014 sometimes<br>
            like a madman (or so I've been told).<br>
            "Is this possible?" \u2192 I build it, design it, or<br>
            find the logic in it. I've fallen plenty of times.<br>
            But that's how you learn \u2014 by breaking things,<br>
            fixing them, or creating something new.
          </div>
        </div>
      </div>

      <div class="about-motto">
        &ldquo;Ask impossible questions. Build improbable things.&rdquo;
      </div>
    </div>`;

  const pre = body.querySelector(".h3d-pre");
  // Pre-fill to prevent layout shift before first rAF
  pre.textContent = Array.from({ length: 16 }, () => " ".repeat(30)).join("\n");
  startH3D(pre);
}

/* ─── Contact ─── */

function mountContact(body) {
  body.classList.add("contact");

  const items = [
    { icon: "\u2709", label: "hugo@hugohdev.com", href: "mailto:hugo@hugohdev.com" },
    { icon: "\u{1F419}", label: "github.com/hugohdev", href: "https://github.com/hugohdev" },
    { icon: "\u{1F4BC}", label: "linkedin.com/in/hugohdev", href: "https://linkedin.com/in/hugohdev" },
  ];

  body.innerHTML = `
    <div class="contact-head">get in touch</div>
    ${items.map((item) => `
      <a class="contact-row" href="${item.href}" target="_blank" rel="noopener">
        <span class="contact-icon">${item.icon}</span>
        <span>${item.label}</span>
      </a>`).join("")}
    <div class="contact-foot">
      <span class="prompt">$</span> ssh hugo.dev
      <span class="caret"></span>
    </div>`;
}

/* ─── Projects ─── */

function mountProjects(body) {
  body.classList.add("projects");
  body.innerHTML = PROJECTS.map(
    (p) =>
      `<div class="proj"><span class="mark">${p.mark}</span> ${p.name} <span class="area">${p.area}</span></div>`,
  ).join("");
}

/* ─── Experience ─── */

function mountExperience(body) {
  body.classList.add("projects");
  body.innerHTML = `<div class="proj"><span class="mark">\u00b7</span> Viewnext / IBM <span class="area">SOC \u00b7 SIEM</span></div>
     <div class="proj"><span class="mark">\u00b7</span> Regnum VR <span class="area">co-founder</span></div>`;
}
