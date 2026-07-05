"use strict";

import { MODES } from "../core/modes.js";
import { createScheduler } from "../core/scheduler.js";
import { createWorkspaces } from "../core/workspace.js";
import { apps } from "./apps.js";
import { createCommandMenu } from "./command-menu.js";
import { createCommands } from "./commands.js";
import { createFloatingLayout } from "./layouts/floating.js";
import { createTilingLayout } from "./layouts/tiling.js";
import { initLeaderKey } from "./leader-key.js";
import { initTopbar } from "./topbar.js";
import { WindowManager } from "./window-manager.js";

const LAYOUTS = { floating: createFloatingLayout, tiling: createTilingLayout };

let wm = null;
let topbarTeardown = null;
let workspaces = null;
let commandMenu = null;
let commands = null;

export function runDesktop(fsm, ctx) {
  const sched = createScheduler();
  const mode = ctx.session.mode || "ez";
  const cfg = MODES[mode];

  if (!wm) {
    workspaces = createWorkspaces();
    wm = new WindowManager(
      document.getElementById("windows"),
      apps,
      workspaces,
      LAYOUTS[cfg.layout](),
    );
    wireLaunchers(wm);

    const commands = createCommands({ wm, workspaces, fsm, showKeybindings: () => commandMenu.showKeybindings() });
    commandMenu = createCommandMenu({ commands }); // ← menu is a view of it
    initLeaderKey({
      fsm,
      mode,
      wm,
      commands, // ← leader runs from it
      onMenu: () => commandMenu.showSequential(),
      onKeybindings: () => commandMenu.showKeybindings(),
    });

    topbarTeardown = initTopbar({ workspaces, mode });
    document.body.classList.add(`mode-${mode}`);
    wm.open(cfg.opensWith);
  }

  if (cfg.hints) {
    const td = document.querySelector("#toast .td");
    if (td) {
      td.innerHTML =
        mode === "dif"
          ? `<b>:</b>+letter quick · <b>:Tab</b> menu · <b>:k</b> help`
          : `click the dock or desktop icons`;
    }
    sched.after(
      () => document.getElementById("toast").classList.add("show"),
      500,
    );
    sched.after(
      () => document.getElementById("toast").classList.remove("show"),
      6500,
    );
  }

  return () => {
    document.body.classList.remove(`mode-${mode}`);
    sched.clear();
    topbarTeardown?.();
    wm?.layout?.destroy?.();
    commandMenu?.hide();
    document.getElementById("command-menu")?.remove();
    document.getElementById("keybindings")?.remove();
    document.getElementById("windows").innerHTML = "";
    if (launcherHandler) document.removeEventListener("click", launcherHandler);
    launcherHandler = null;
    wm = null;
    topbarTeardown = null;
    workspaces = null;
    commandMenu = null;
    commands = null;
  };
}

let launcherHandler = null;

/* Any element with data-app opens that app on click (declarative wiring). */
function wireLaunchers(wm) {
  if (launcherHandler) document.removeEventListener("click", launcherHandler);
  launcherHandler = (e) => {
    const el = e.target.closest("[data-app]");
    if (el) wm.open(el.dataset.app);
  };
  document.addEventListener("click", launcherHandler);
}
