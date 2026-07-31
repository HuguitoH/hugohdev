"use strict";

import { MODES } from "../core/modes.js";
import { createScheduler } from "../core/scheduler.js";
import { createWorkspaces } from "../core/workspace.js";
import { apps } from "./apps/index.js";
import { createCommandMenu } from "./command-menu.js";
import { createCommands } from "./commands.js";
import { createFloatingLayout } from "./layouts/floating.js";
import { initLeaderKey } from "./leader-key.js";
import { initTopbar } from "./topbar.js";
import { WindowManager } from "./window-manager.js";

let wm = null;
let topbarTeardown = null;
let leaderKeyTeardown = null;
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
      createFloatingLayout(),
    );
    wireLaunchers(wm);

    commands = createCommands({ wm, workspaces, fsm, showKeybindings: () => commandMenu.showKeybindings() });
    commandMenu = createCommandMenu({ commands });
    leaderKeyTeardown = initLeaderKey({
      fsm,
      commands,
      onMenu: () => commandMenu.showSequential(),
      onKeybindings: () => commandMenu.showKeybindings(),
    });

    topbarTeardown = initTopbar({ workspaces });
    wm.open(cfg.opensWith);
  }

  if (cfg.hints) {
    const td = document.querySelector("#toast .td");
    if (td) {
      td.innerHTML = `<b>:</b>+letter quick · <b>:Tab</b> menu · <b>:k</b> help · click dock or desktop icons`;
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
    sched.clear();
    leaderKeyTeardown?.();
    topbarTeardown?.();
    commandMenu?.destroy();
    const toastEl = document.getElementById("toast");
    if (toastEl) {
      clearTimeout(toastEl._nt);
      toastEl.classList.remove("show");
    }
    document.getElementById("windows").innerHTML = "";
    if (launcherHandler) document.removeEventListener("click", launcherHandler);
    launcherHandler = null;
    wm = null;
    topbarTeardown = null;
    leaderKeyTeardown = null;
    workspaces = null;
    commandMenu = null;
    commands = null;
  };
}

let launcherHandler = null;

function wireLaunchers(wm) {
  if (launcherHandler) document.removeEventListener("click", launcherHandler);
  launcherHandler = (e) => {
    const el = e.target.closest("[data-app]");
    if (el) wm.open(el.dataset.app);
  };
  document.addEventListener("click", launcherHandler);
}
