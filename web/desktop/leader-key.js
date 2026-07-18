"use strict";

const LEADER_KEY = ":";

export function initLeaderKey({ fsm, commands, onMenu, onKeybindings }) {
  const hintEl = document.getElementById("leader-hint");
  hintEl.innerHTML = `<span class="lh-label">:</span>
    <span><b>+letter</b></span>
    <span>·</span>
    <span><b>Tab</b> menu</span>
    <span>·</span>
    <span><b>k</b> help</span>
    <span>·</span>
    <span>esc</span>`;

  let active = false;
  const handler = (e) => {
    if (fsm.state !== "desktop") return;
    if (
      document.activeElement &&
      document.activeElement.matches("input, textarea")
    ) {
      if (e.key === LEADER_KEY || active) document.activeElement.blur();
      else return;
    }

    if (active) {
      e.preventDefault();
      active = false;
      hintEl.classList.remove("show");
      if (e.key === "Escape") return;
      if (e.key === "Tab") {
        onMenu?.();
        return;
      }
      if (e.key === "k") {
        onKeybindings?.();
        return;
      }
      commands.run(e.key);
      return;
    }
    if (e.key === LEADER_KEY) {
      e.preventDefault();
      active = true;
      hintEl.classList.add("show");
    }
  };

  document.addEventListener("keydown", handler);
  return () => document.removeEventListener("keydown", handler);
}
