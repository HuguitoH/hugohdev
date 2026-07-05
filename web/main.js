"use strict";

import { createFSM } from "./core/fsm.js";
import { showScreen } from "./core/screens.js";
import { runBootloader } from "./boot/bootloader.js";
import { runBoot } from "./boot/boot-sequence.js";
import { runDesktop } from "./desktop/desktop.js";

/* Composition root — the ONE place that knows how the pieces fit together.
   Every module receives what it needs; nothing reaches for a global. */

const session = { mode: "ez" }; // chosen at the bootloader, read by the desktop

const transitions = {
  bootloader: { advance: "boot", skip: "desktop" },
  boot: { advance: "desktop", skip: "desktop" },
  desktop: { bootloader: "bootloader" },
};

const screens = {
  bootloader: runBootloader,
  boot: runBoot,
  desktop: runDesktop,
};

const fsm = createFSM({
  transitions,
  onEnter(state) {
    showScreen(state);
    return screens[state]?.(fsm, { session }); // screens get fsm + context, return teardown
  },
});

function main() {
  document
    .getElementById("skip")
    .addEventListener("click", () => fsm.dispatch("skip"));
  const instant =
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    new URLSearchParams(location.search).has("skip");
  fsm.start(instant ? "desktop" : "bootloader");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", main);
} else {
  main();
}
