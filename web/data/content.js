"use strict";

/* Content as data, separated from the code that renders it.
  Projects and experience live in data/ (single source of truth).
  Each loader tries the API first, falls back to a bundled import. */

/* SYSTEM DETECTION */

const BROWSERS = { Edg: "Edge", OPR: "Opera", Firefox: "Firefox", Chrome: "Chrome" };

export function detectSystem() {
  const ua = navigator.userAgent;
  const browser = Object.entries(BROWSERS).find(([k]) => ua.includes(k))?.[1] ?? "Chromium";

  let os = navigator.platform || "unknown";
  if (ua.includes("Linux")) os = "Arch Linux";
  else if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac")) os = "macOS";

  return {
    os,
    browser,
    cpus: navigator.hardwareConcurrency ?? "?",
    mem: navigator.deviceMemory ? `${navigator.deviceMemory} GB` : "?",
    resolution: `${screen.width}\xd7${screen.height}`,
  };
}

/* DATA LOADERS */

function createLoader(apiPath, fallbackPath) {
  let cache = null;
  return async () => {
    if (cache) return cache;
    try {
      const res = await fetch(apiPath);
      if (!res.ok) throw new Error();
      cache = await res.json();
    } catch {
      cache = await import(fallbackPath, { with: { type: "json" } }).then((m) => m.default);
    }
    return cache;
  };
}

export const loadProjects = createLoader("/api/projects", "../../data/projects.json");
export const loadExperience = createLoader("/api/experience", "../../data/experience.json");
export const loadProfile = createLoader("/api/about", "../../data/profile.json");

/* NEOFETCH DATA — single source of truth for about panel + terminal command */

export function getNeofetchData() {
  const sys = detectSystem();
  return [
    ["OS", "hugohdev OS"],
    ["Host", `${sys.os} (${sys.browser})`],
    ["Resolution", sys.resolution],
    ["Shell", "zsh"],
    ["CPUs", String(sys.cpus)],
    ["RAM", sys.mem],
    ["WM", "BSP Tree"],
    ["Theme", "tokyo-night"],
  ];
}

/* (Terminal commands now live in commands.js; the neofetch data above is
   shared with the about panel.) */
