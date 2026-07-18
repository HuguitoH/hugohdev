"use strict";

import { createScheduler } from "../../core/scheduler.js";
import { runWindows } from "./windows.js";
import { runSnapshot1 } from "./snapshot1.js";
import { runSnapshot2 } from "./snapshot2.js";
import { runSnapshot3 } from "./snapshot3.js";
import { runNormalBoot } from "./normal.js";

export function runBoot(fsm, ctx) {
  const sched = createScheduler();
  const mode = ctx?.session?.mode || "ez";

  const bootEl = document.getElementById("boot");
  bootEl.innerHTML = `
    <div class="corner" id="boot-corner">tty1</div>
    <div class="logo-boot">
      <span class="base">HUGOHDEV</span><span class="fill" id="logo-fill">HUGOHDEV</span>
    </div>
    <div class="bootlog" id="bootlog"></div>`;

  if (mode === "win") return runWindows(fsm, sched);
  if (mode === "s1") return runSnapshot1(fsm, sched);
  if (mode === "s2") return runSnapshot2(fsm, sched);
  if (mode === "s3") return runSnapshot3(fsm, sched);
  return runNormalBoot(fsm, sched);
}
