"use strict";

/* Secret window — opens when the user gets caught with DevTools open.
   The "FOUND ME" art decrypts in with a glitch effect and stays written.
   Skips the animation when the user prefers reduced motion. */

const ART = [
  " ___ ___  _   _ _  _ ___    __  __ ___ ",
  "| __/ _ \\| | | | \\| |   \\  |  \\/  | __|",
  "| _| (_) | |_| | .` | |) | | |\\/| | _| ",
  "|_| \\___/ \\___/|_|\\_|___/  |_|  |_|___|",
].join("\n");

const GLITCH = "!<>-_\\/[]{}=+*^?#@$%&";
const TICK_MS = 30;
const DECRYPT_MS = 3200;

export function mountFound(body) {
  body.classList.add("found");
  body.innerHTML = `
    <pre class="fd-art">${ART}</pre>
    <div class="fd-quote">curiosity brought you here... <br> it brought me here too...</div>
    <div class="fd-hint">check the devtools banner again. try <code>hugoh()</code> or <code>sudo()</code>.</div>
  `;

  const art = body.querySelector(".fd-art");
  const clean = art.textContent;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduced || clean.length === 0) return () => {};

  const total = clean.length;
  let idx = 0;
  let timer = null;

  const step = () => {
    idx += Math.max(1, Math.round(total / (DECRYPT_MS / TICK_MS)));
    if (idx > total) idx = total;
    let out = "";
    for (let i = 0; i < total; i++) {
      const ch = clean[i];
      if (ch === "\n" || i < idx) {
        out += ch;
      } else if (Math.random() < 0.6) {
        out += GLITCH[Math.floor(Math.random() * GLITCH.length)];
      } else {
        out += " ";
      }
    }
    art.textContent = out;
    if (idx >= total) {
      clearInterval(timer);
    }
  };

  timer = setInterval(step, TICK_MS);

  return () => clearInterval(timer);
}
