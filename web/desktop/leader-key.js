"use strict";
import { MODES } from "../core/modes.js";

export function initLeaderKey({ fsm, mode, wm, commands, onMenu, onKeybindings }) {
  const cfg = MODES[mode];
  if (!cfg.leaderKey) return () => {};

  const hintEl = document.getElementById("leader-hint");
  hintEl.innerHTML = `<span class="lh-label">:</span>
     <span><b>+letter</b></span>
     <span>·</span>
     <span><b>Tab</b> menu</span>
     <span>·</span>
     <span><b>k</b> help</span>
     <span>·</span>
     <span><b>Shift+arrows</b> nav</span>
     <span>·</span>
     <span>esc</span>`;

  let active = false;
  const handler = (e) => {
    if (fsm.state !== "desktop") return;
    if (
      document.activeElement &&
      document.activeElement.matches("input, textarea")
    ) {
      if (e.key === cfg.leaderKey || active) document.activeElement.blur();
      else return;
    }
    if (cfg.input === "keyboard" && !active) {
      const dirs = {
        ArrowLeft: "left", ArrowRight: "right",
        ArrowUp: "up", ArrowDown: "down",
      };
      const dir = dirs[e.key];
      if (dir && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const focused = wm?.focused;
        if (focused) {
          const target = wm.layout.focusAdjacent(focused, dir);
          if (target) wm.focus(target.id);
        }
        return;
      }
      if (dir && e.shiftKey && e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const focused = wm?.focused;
        if (focused) wm.layout.moveWindow(focused, dir, wm);
        return;
      }
    }

    if (active) {
      e.preventDefault();
      active = false;
      hintEl.classList.remove("show");
      if (e.key === "Escape") return;
      if (e.key === "Tab") {
        onMenu?.();
        return;
      } // :Tab  → sequential menu
      if (e.key === "k") {
        onKeybindings?.();
        return;
      } // :k    → keybindings palette
      commands.run(e.key); // everything else → registry
      return;
    }
    if (e.key === cfg.leaderKey) {
      e.preventDefault();
      active = true;
      hintEl.classList.add("show");
    }
  };

  document.addEventListener("keydown", handler);
  return () => document.removeEventListener("keydown", handler);
}
