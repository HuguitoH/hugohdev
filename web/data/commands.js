"use strict";

import { escapeHtml } from "../core/escape.js";
import { formatPath, resolveNode, resolveParts } from "./fs.js";

/* Terminal commands. Each entry: { group, usage, desc, examples?, run(ctx, args) }.
   run returns a string (or Promise<string>) printed as HTML — escape anything
   data- or user-supplied. ctx exposes:
     fs()        -> Promise<root node>
     cwd()       -> array of path segments
     setCwd()    -> update cwd
     open(appId) -> open a desktop app window
     clear()     -> clear the screen
     history()   -> array of past commands */

const esc = escapeHtml;

const GROUP_ORDER = ["Apps", "Navigation", "Easter eggs", "Shell"];

function openFile(ctx, name) {
  ctx.open(name);
  return `<span class="acc">opening ${esc(name)}…</span>`;
}

function renderEntry(c) {
  return c.type === "dir"
    ? `<span class="dir">${esc(c.name)}/</span>`
    : `<span class="ok">${esc(c.name)}</span>`;
}

export const COMMANDS = {
  /* ── Apps ─────────────────────────────────────────────── */
  about: {
    group: "Apps",
    usage: "about",
    desc: "open the about window",
    run: (ctx) => openFile(ctx, "about"),
  },
  projects: {
    group: "Apps",
    usage: "projects",
    desc: "open the projects window",
    run: (ctx) => openFile(ctx, "projects"),
  },
  experience: {
    group: "Apps",
    usage: "experience",
    desc: "open the experience window",
    run: (ctx) => openFile(ctx, "experience"),
  },
  contact: {
    group: "Apps",
    usage: "contact",
    desc: "open the contact window",
    run: (ctx) => openFile(ctx, "contact"),
  },
  cat: {
    group: "Apps",
    usage: "cat <file>",
    desc: "run a file (opens its app)",
    examples: "cat about/about.exe · cat projects/pqc-benchmarks.txt",
    run: async (ctx, args) => {
      if (!args[0]) return "usage: cat <file>";
      const node = resolveNode(await ctx.fs(), ctx.cwd(), args[0]);
      if (!node) return `<span class="err">cat: ${esc(args[0])}: No such file or directory</span>`;
      if (node.type === "dir") return `<span class="err">cat: ${esc(args[0])}: Is a directory</span>`;
      return openFile(ctx, node.app);
    },
  },

  /* ── Navigation ───────────────────────────────────────── */
  pwd: {
    group: "Navigation",
    usage: "pwd",
    desc: "show the current directory",
    run: (ctx) => formatPath(ctx.cwd()),
  },
  ls: {
    group: "Navigation",
    usage: "ls [path]",
    desc: "list directory contents",
    examples: "ls · ls projects",
    run: async (ctx, args) => {
      const target = args[0] ?? ".";
      const node = resolveNode(await ctx.fs(), ctx.cwd(), target);
      if (!node) return `<span class="err">ls: ${esc(target)}: No such file or directory</span>`;
      if (node.type === "file") return esc(node.name);
      if (!node.children.length) return `<span class="dim">(empty)</span>`;
      return node.children.map(renderEntry).join("   ");
    },
  },
  cd: {
    group: "Navigation",
    usage: "cd <path>",
    desc: "change directory (.., ~, absolute/relative)",
    examples: "cd projects · cd pqc-benchmarks · cd .. · cd ~",
    run: async (ctx, args) => {
      if (!args[0]) {
        ctx.setCwd([]);
        return "";
      }
      const parts = resolveParts(ctx.cwd(), args[0]);
      const node = resolveNode(await ctx.fs(), ctx.cwd(), args[0]);
      if (!node) return `<span class="err">cd: ${esc(args[0])}: No such file or directory</span>`;
      if (node.type === "file") return `<span class="err">cd: ${esc(args[0])}: Not a directory</span>`;
      ctx.setCwd(parts);
      return "";
    },
  },
  tree: {
    group: "Navigation",
    usage: "tree [path]",
    desc: "show the directory tree",
    run: async (ctx, args) => {
      const target = args[0] ?? ".";
      const node = resolveNode(await ctx.fs(), ctx.cwd(), target);
      if (!node) return `<span class="err">tree: ${esc(target)}: No such file or directory</span>`;
      if (node.type === "file") return esc(node.name);
      const lines = [`<span class="dir">${esc(node.name)}</span>`];
      const render = (n, prefix, isLast) => {
        const branch = isLast ? "└── " : "├── ";
        lines.push(prefix + branch + renderEntry(n));
        if (n.type !== "dir") return;
        n.children.forEach((c, i) =>
          render(c, prefix + (isLast ? "    " : "│   "), i === n.children.length - 1),
        );
      };
      node.children.forEach((c, i) => render(c, "", i === node.children.length - 1));
      return lines.join("\n");
    },
  },

  /* ── Easter eggs ──────────────────────────────────────── */
  whoami: {
    group: "Easter eggs",
    usage: "whoami",
    desc: "who are you, really",
    run: () =>
      "hugo — backend engineer & full-stack in progress, Madrid. And apparently the only human on this desktop.",
  },
  sudo: {
    group: "Easter eggs",
    usage: "sudo <cmd>",
    desc: "try to run as root",
    run: (ctx, args) =>
      args.length
        ? `sudo: ${esc(args[0])}: permission denied. Nice try. This is my OS, and I said no. Even root can't override personality.`
        : "usage: sudo <cmd>. Nice try, though.",
  },
  rm: {
    group: "Easter eggs",
    usage: "rm -rf /",
    desc: "the nuclear option",
    run: (ctx, args) =>
      args.join(" ").trim() === "-rf /"
        ? "Not today. This museum stays open."
        : `<span class="err">rm: this is a read-only museum.</span>`,
  },
  exit: {
    group: "Easter eggs",
    usage: "exit",
    desc: "close this terminal",
    run: (ctx) => {
      ctx.close?.();
      return "";
    },
  },

  /* ── Shell ────────────────────────────────────────────── */
  clear: {
    group: "Shell",
    usage: "clear",
    desc: "clear the screen (Ctrl+L)",
    run: (ctx) => {
      ctx.clear();
      return "";
    },
  },
  history: {
    group: "Shell",
    usage: "history",
    desc: "show previous commands (↑/↓ to browse)",
    run: (ctx) => {
      const h = ctx.history();
      if (!h.length) return `<span class="dim">(no history yet)</span>`;
      return h
        .map((c, i) => `<span class="ok">${String(i + 1).padStart(3)}</span>  ${esc(c)}`)
        .join("\n");
    },
  },
  help: {
    group: "Shell",
    usage: "help",
    desc: "show this list",
    run: () => {
      const blocks = GROUP_ORDER.map((group) => {
        const rows = Object.entries(COMMANDS)
          .filter(([, c]) => c.group === group)
          .map(
            ([name, c]) =>
              `<span class="ok">${esc(name.padEnd(14))}</span><span class="dim">${esc(c.desc)}</span>`,
          );
        if (!rows.length) return "";
        return [`<span class="hd">${esc(group)}</span>`, ...rows].join("\n");
      }).filter(Boolean);
      return blocks.join("\n\n");
    },
  },
  man: {
    group: "Shell",
    usage: "man <cmd>",
    desc: "show details for a command",
    run: (ctx, args) => {
      const name = args[0];
      const c = name && COMMANDS[name];
      if (!c) {
        return name
          ? `<span class="err">no manual entry for '${esc(name)}'</span>`
          : "usage: man <cmd>";
      }
      const lines = [
        `<span class="hd">${esc(name)}</span>`,
        `  usage    <span class="ok">${esc(c.usage)}</span>`,
        `  purpose  ${esc(c.desc)}`,
      ];
      if (c.examples) lines.push(`  e.g.     <span class="dim">${esc(c.examples)}</span>`);
      return lines.join("\n");
    },
  },
};
