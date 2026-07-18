"use strict";

import { COMMANDS } from "../data/content.js";

/* The terminal app: a tiny REPL. Mounts into a window body provided by the WM. */
export function mountTerminal(body) {
  body.classList.add("term");
  body.innerHTML = `<div class="term-out"></div>
     <div class="term-line"><span class="prompt">hugo@curiosity</span>:<span class="cwd">~</span>$
       <input class="term-in" autocomplete="off" spellcheck="false" aria-label="terminal input"></div>`;
  const out = body.querySelector(".term-out");
  const input = body.querySelector(".term-in");
  const print = (html) => {
    out.innerHTML += `<div>${html}</div>`;
    body.scrollTop = body.scrollHeight;
  };

  print("type 'help' to get started.");

  const onBodyPointer = () => input.focus();
  const onInputKeydown = (e) => {
    if (e.key !== "Enter") return;
    const cmd = input.value.trim();
    input.value = "";
    if (cmd) print(`<span class="prompt">$</span> ${cmd}`);
    if (cmd === "clear") {
      out.innerHTML = "";
      return;
    }
    if (cmd === "") return;
    const fn = COMMANDS[cmd.split(" ")[0]];
    print(fn ? fn() : `<span class="err">command not found: ${cmd}</span>`);
  };

  body.addEventListener("pointerdown", onBodyPointer);
  input.addEventListener("keydown", onInputKeydown);
  setTimeout(() => input.focus(), 0);

  return () => {
    body.removeEventListener("pointerdown", onBodyPointer);
    input.removeEventListener("keydown", onInputKeydown);
  };
}
