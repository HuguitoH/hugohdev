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

/* TERMINAL COMMANDS */

const boot = performance.now();

const NF_ASCII =
  "       /\\ \n" +
  "      /  \\\n" +
  "     / /\\ \\\n" +
  "    / /__\\ \\\n" +
  "   /______ \\\n" +
  "  /        \\\n" +
  " /          \\\n" +
  "/            \\";

export const COMMANDS = {
  help: function () {
    return "commands: help, whoami, neofetch, date, uname, uptime, ls, ssh, banner, sudo, clear";
  },
  whoami: function () {
    return "hugohdev --- backend engineer & full-stack in progress, Madrid";
  },
  ls: function () {
    return "about.txt  projects/  experience/  contact/";
  },
  ssh: function () {
    return "Connecting to hugo.dev ... (real Go/Wish TUI coming soon)";
  },
  neofetch: function () {
    const data = getNeofetchData();
    const lines = data.map(([k, v]) => `  ${k.padEnd(12)}${v}`).join("\n");
    return NF_ASCII + "\n  ----------------------\n" + lines;
  },
  date: function () {
    return new Date().toString();
  },
  uname: function () {
    return "Portfolio OS v1 hugohdev 6.8.0-arch1-2 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux";
  },
  uptime: function () {
    const sec = (performance.now() - boot) / 1000;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return "up " + m + " min, " + s + " sec";
  },
  banner: function () {
    return '"Ask impossible questions. Build improbable things."';
  },
  sudo: function () {
    return "Nice try. But this is my OS, and I said no.";
  },
};
