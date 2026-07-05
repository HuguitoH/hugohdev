"use strict";

import { createScheduler } from "../core/scheduler.js";

/* The boot screen: restarts the logo fill, streams the boot log, then runs an
   [auth] progress phase before advancing to the desktop. All timers live in a
   local scheduler; the returned teardown cancels anything still pending. */
export function runBoot(fsm) {
  const sched = createScheduler();

  const fill = document.getElementById("logo-fill");
  fill.style.animation = "none";
  void fill.offsetWidth;
  fill.style.animation = ""; // restart the pixel fill

  const el = document.getElementById("bootlog");
  el.innerHTML = "";
  const append = (html) => {
    el.innerHTML += html;
    el.scrollTop = el.scrollHeight;
  };

  const phaseOne = [
    ['<span class="ok">[  OK  ]</span>', "reached target basic system"],
    ['<span class="ok">[  OK  ]</span>', "started docker.service"],
    ['<span class="ok">[  OK  ]</span>', "started ssh.service on :22"],
    [
      '<span class="warn">[ WARN ]</span>',
      "coffee.service not found \u2014 running on determination",
    ],
    ['<span class="ok">[  OK  ]</span>', "mounted /home/hugo"],
  ];
  phaseOne.forEach((ln, i) =>
    sched.after(
      () => append(`<div>${ln[0]} <span class="dim">${ln[1]}</span></div>`),
      170 * i,
    ),
  );

  sched.after(
    () => {
      append(`
      <div class="progress-line">
        <span class="tag-auth">[auth]</span>
        <span class="progress-text">verifying session</span>
        <div class="progress-bar"><i id="boot-auth-fill"></i></div>
      </div>`);
      const authFill = document.getElementById("boot-auth-fill");
      const authLines = [
        ['<span class="ok">[  OK  ]</span>', "checking workspace"],
        ['<span class="ok">[  OK  ]</span>', "loading session data"],
        ['<span class="warn">[  ..  ]</span>', "initializing desktop"],
      ];
      authLines.forEach((ln, i) =>
        sched.after(() => {
          append(
            `<div><span class="tag-auth">[auth]</span> ${ln[0]} <span class="dim">${ln[1]}</span></div>`,
          );
          authFill.style.width = `${Math.min(100, (i + 1) * 33)}%`;
        }, 220 * i),
      );
      sched.after(
        () => (authFill.style.width = "100%"),
        220 * authLines.length + 260,
      );
      sched.after(() => fsm.dispatch("advance"), 220 * authLines.length + 980);
    },
    170 * phaseOne.length + 260,
  );

  return () => sched.clear();
}
