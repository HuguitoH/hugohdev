"use strict";

/* Content as data, separated from the code that renders it. When the API lands,
   these become `await fetch(...)` calls — the render code won't change. */

export const ASCII = String.raw`
  _  _
 | || |
 | __ |
 |_||_|
 hugohdev`;

export const PROJECTS = [
  { name: "yotelollevo", area: "backend", mark: "\u2605" },
  { name: "pqc-benchmarks", area: "security", mark: "\u2605" },
  { name: "rc-shared-autonomy", area: "systems", mark: "\u26a1" },
  { name: "gold-forecast", area: "ml", mark: "\u00b7" },
  { name: "reservoir-forecast", area: "ml", mark: "\u00b7" },
  { name: "homelab", area: "infra", mark: "\u00b7" },
];

const boot = performance.now();

var NF_ASCII =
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
    var ua = navigator.userAgent;
    var browser = "Chromium";
    if (ua.indexOf("Edg") !== -1) browser = "Edge";
    else if (ua.indexOf("OPR") !== -1) browser = "Opera";
    else if (ua.indexOf("Firefox") !== -1) browser = "Firefox";
    else if (ua.indexOf("Chrome") !== -1) browser = "Chrome";

    var os = navigator.platform || "unknown";
    var cpus = navigator.hardwareConcurrency || "?";
    var mem = navigator.deviceMemory ? navigator.deviceMemory + " GB" : "?";

    return NF_ASCII +
      "\n  ----------------------" +
      "\n  OS        hugohdev OS" +
      "\n  Host      " + os + " (" + browser + ")" +
      "\n  Resolution " + screen.width + "x" + screen.height +
      "\n  Shell     zsh" +
      "\n  CPUs      " + cpus +
      "\n  RAM       " + mem +
      "\n  WM        BSP Tree" +
      "\n  Theme     tokyo-night";
  },
  date: function () {
    return new Date().toString();
  },
  uname: function () {
    return "Portfolio OS v1 hugohdev 6.8.0-arch1-2 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux";
  },
  uptime: function () {
    var sec = (performance.now() - boot) / 1000;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return "up " + m + " min, " + s + " sec";
  },
  banner: function () {
    return '"Ask impossible questions. Build improbable things."';
  },
  sudo: function () {
    return "Nice try. But this is my OS, and I said no.";
  },
};
