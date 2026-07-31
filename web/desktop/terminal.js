"use strict";

import { COMMANDS } from "../data/commands.js";
import { buildFs, formatPath, resolveNode } from "../data/fs.js";
import { escapeHtml } from "../core/escape.js";

/* The terminal app: a shell that navigates a light virtual FS and opens apps.
   Mounts into a window body provided by the WM (wm lets commands open apps). */
export function mountTerminal(body, wm, close) {
  body.classList.add("term");
  body.innerHTML = `<div class="term-out"></div>
     <div class="term-line"><span class="prompt">hugo@curiosity</span>:<span class="cwd">~</span>$
       <input class="term-in" autocomplete="off" spellcheck="false" aria-label="terminal input"></div>`;
  const out = body.querySelector(".term-out");
  const input = body.querySelector(".term-in");
  const cwdEl = body.querySelector(".cwd");
  const print = (html) => {
    if (html) out.insertAdjacentHTML("beforeend", `<div>${html}</div>`);
    body.scrollTop = body.scrollHeight;
  };
  const spacer = () => {
    out.insertAdjacentHTML("beforeend", "<div>&nbsp;</div>");
    body.scrollTop = body.scrollHeight;
  };

  const state = {
    fs: buildFs(),
    cwd: [],
    history: [],
  };

  state.ctx = {
    fs: () => state.fs,
    cwd: () => [...state.cwd],
    setCwd: (parts) => {
      state.cwd = parts;
      cwdEl.textContent = formatPath(parts);
    },
    open: (appId) => wm.open(appId),
    close: () => close?.(),
    clear: () => {
      out.innerHTML = "";
    },
    history: () => state.history,
  };

  async function execute(name, args) {
    if (COMMANDS[name]) return COMMANDS[name].run(state.ctx, args);
    const target = name.startsWith("./") ? name.slice(2) : name;
    const node = resolveNode(await state.fs, state.cwd, target);
    if (node) {
      if (node.type === "file") {
        state.ctx.open(node.app);
        return `<span class="acc">opening ${escapeHtml(node.name)}…</span>`;
      }
      return `<span class="err">${escapeHtml(name)}: Is a directory</span>`;
    }
    return `<span class="err">command not found: ${escapeHtml(name)}</span>`;
  }

  function applyCompletion(matches, replaceFrom) {
    if (matches.length === 1) {
      input.value =
        input.value.slice(0, replaceFrom) +
        matches[0].name +
        (matches[0].type === "dir" ? "/" : "");
      return;
    }
    if (matches.length > 1) {
      out.insertAdjacentHTML(
        "beforeend",
        `<div class="dim">${matches.map((m) => escapeHtml(m.name)).join("   ")}</div>`,
      );
      body.scrollTop = body.scrollHeight;
    }
  }

  async function complete() {
    const text = input.value;
    const tokens = text.split(/\s+/);
    const fs = await state.fs;

    if (tokens.length <= 1) {
      const cwd = resolveNode(fs, state.cwd, ".");
      const names = [
        ...Object.keys(COMMANDS),
        ...(cwd?.children ?? []).map((c) => c.name),
      ].filter((n) => n.startsWith(text));
      const unique = [...new Set(names)];
      if (unique.length === 1) input.value = unique[0];
      else if (unique.length > 1) {
        out.insertAdjacentHTML(
          "beforeend",
          `<div class="dim">${unique.map((n) => escapeHtml(n)).join("   ")}</div>`,
        );
        body.scrollTop = body.scrollHeight;
      }
      return;
    }

    const last = tokens[tokens.length - 1];
    const parts = last.split("/");
    const base = parts.pop() ?? "";
    const parent = resolveNode(fs, state.cwd, parts.join("/") || ".");
    if (!parent || parent.type !== "dir") return;
    applyCompletion(
      parent.children.filter((c) => c.name.startsWith(base)),
      text.length - base.length,
    );
  }

  let histIndex = -1;
  const onInputKeydown = (e) => {
    if (e.key === "Enter") {
      const raw = input.value;
      input.value = "";
      histIndex = -1;
      const cmd = raw.trim();
      if (!cmd) return;
      state.history.push(cmd);
      print(`<span class="prompt">$</span> ${escapeHtml(cmd)}`);
      const [name, ...args] = cmd.split(/\s+/);
      execute(name, args)
        .then((line) => {
          print(line);
          spacer();
        })
        .catch((err) => {
          print(`<span class="err">${escapeHtml(String(err?.message ?? err))}</span>`);
          spacer();
        });
      return;
    }
    if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = "";
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!state.history.length) return;
      histIndex = histIndex === -1 ? state.history.length - 1 : Math.max(0, histIndex - 1);
      input.value = state.history[histIndex];
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIndex === -1) return;
      histIndex += 1;
      if (histIndex < state.history.length) input.value = state.history[histIndex];
      else {
        input.value = "";
        histIndex = -1;
      }
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      complete();
    }
  };

  const onBodyPointer = () => input.focus();

  print(`<span class="dim">type 'help' to get started.</span>`);
  spacer();
  body.addEventListener("pointerdown", onBodyPointer);
  input.addEventListener("keydown", onInputKeydown);
  setTimeout(() => input.focus(), 0);

  return () => {
    body.removeEventListener("pointerdown", onBodyPointer);
    input.removeEventListener("keydown", onInputKeydown);
  };
}
