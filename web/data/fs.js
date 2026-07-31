"use strict";

import { loadProjects } from "./content.js";

/* Light virtual filesystem for the terminal: directories + entry names only
   (no file contents — opening a file runs its app). Mirrors the desktop
   folders. Project names come from the API/data (single source of truth). */

export function dir(name, children = []) {
  return { type: "dir", name, children };
}

export function file(name, app) {
  return { type: "file", name, app };
}

export async function buildFs() {
  const projects = await loadProjects();
  return dir("~", [
    dir("about", [file("about.exe", "about")]),
    dir("experience", [file("experience.exe", "experience")]),
    dir("contact", [file("contact.exe", "contact")]),
    dir(
      "projects",
      projects.map((p) => file(`${p.name}.txt`, "projects")),
    ),
  ]);
}

export function formatPath(parts) {
  return parts.length ? `~/${parts.join("/")}` : "~";
}

/* Resolve a target path against the cwd (array of path segments).
   Supports absolute (/x/y), relative, ~ (home), ., and .. — returns
   the normalized segments (does not check the target exists). */
export function resolveParts(cwd, target) {
  const t = String(target);
  const base = t.startsWith("/") || t === "~" || t.startsWith("~/") ? [] : [...cwd];
  const parts = [...base];
  for (const part of t.split("/")) {
    if (!part || part === "." || part === "~") continue;
    if (part === "..") {
      parts.pop();
      continue;
    }
    parts.push(part);
  }
  return parts;
}

/* Resolve a target path to its node, or null if it does not exist. */
export function resolveNode(root, cwd, target) {
  const segments = resolveParts(cwd, target);
  let node = root;
  for (const seg of segments) {
    if (node.type !== "dir") return null;
    const next = node.children.find((c) => c.name === seg);
    if (!next) return null;
    node = next;
  }
  return node;
}
