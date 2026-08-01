"use strict";

import { MODES } from "../core/modes.js";
import { isDevtoolsOpen } from "../core/devtools.js";
import { createScheduler } from "../core/scheduler.js";
import { createWorkspaces } from "../core/workspace.js";
import { apps } from "./apps/index.js";
import { mountKeybindings } from "./apps/keybindings.js";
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
let foundHandler = null;
let foundOpened = false;

export function runDesktop(fsm, ctx) {
  const sched = createScheduler();
  const mode = ctx.session.mode || "ez";
  const cfg = MODES[mode] ?? MODES.ez;

  if (!wm) {
    workspaces = createWorkspaces();
    wm = new WindowManager(
      document.getElementById("windows"),
      apps,
      workspaces,
      createFloatingLayout(),
    );
    wireLaunchers(wm);

    commands = createCommands({ wm, workspaces, fsm });
    apps.keybindings = () => ({
      title: "keybindings",
      mount: (body, _wm, close) => mountKeybindings(body, commands, close),
    });
    commandMenu = createCommandMenu({ commands });
    leaderKeyTeardown = initLeaderKey({
      fsm,
      commands,
      onMenu: () => commandMenu.showSequential(),
      onKeybindings: () => wm.open("keybindings"),
    });

    topbarTeardown = initTopbar({ workspaces });
    wm.open(cfg.opensWith);

    foundHandler = () => {
      if (foundOpened) return;
      foundOpened = true;
      wm.open("found");
    };
    document.addEventListener("hugohdev:found", foundHandler);
    if (isDevtoolsOpen()) foundHandler();
  }

  if (cfg.hints) {
    const td = document.querySelector("#toast .td");
    if (td) {
      td.innerHTML = `<b>:</b>+letter quick · <b>:Tab</b> menu · <b>:k</b> help · click folders or apps`;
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
    document.removeEventListener("hugohdev:found", foundHandler);
    foundHandler = null;
    foundOpened = false;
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
