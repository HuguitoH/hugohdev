"use strict";

/* The boot menu screen. Same behaviour as before, but it receives the fsm and a
   context object instead of touching globals: it writes the chosen mode into
   ctx.session and asks the fsm to advance. Returns a teardown that removes its
   listeners and timer. */
const BRANCH = { tee: "\u251c", ell: "\u2514" }; // ├  └
const DESCRIPTIONS = {
  ez: "guided \u00b7 click-driven",
  dif: "tiling \u00b7 keyboard-driven",
  win: "please, don't",
};

export function runBootloader(fsm, ctx) {
  const rows = [...document.querySelectorAll("#bl-tree .bl-boot")];
  let idx = 0;
  let countdownId = null;

  const paint = () => {
    rows.forEach((row, i) => {
      const on = i === idx;
      const branch = BRANCH[row.dataset.branch] || BRANCH.ell;
      // gutter: " ├─▸ " when selected, " ├── " otherwise
      row.querySelector(".bl-gut").textContent =
        " " + branch + "\u2500" + (on ? "\u25b8" : "\u2500") + " ";
      row.classList.toggle("sel", on);
    });
    document.getElementById("bl-desc").textContent =
      DESCRIPTIONS[rows[idx].dataset.mode];
  };

  const bootNow = () => {
    const mode = rows[idx].dataset.mode;
    ctx.session.mode = mode === "win" ? "ez" : mode; // "windows" is a joke → ez
    fsm.dispatch("advance");
  };

  const startCountdown = () => {
    clearInterval(countdownId);
    let t = 3;
    const sec = document.getElementById("bl-sec");
    if (sec) sec.textContent = t;
    countdownId = setInterval(() => {
      t--;
      if (sec) sec.textContent = Math.max(t, 0);
      if (t <= 0) {
        clearInterval(countdownId);
        bootNow();
      }
    }, 1000);
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") {
      idx = (idx + 1) % rows.length;
      paint();
      startCountdown();
    } else if (e.key === "ArrowUp") {
      idx = (idx - 1 + rows.length) % rows.length;
      paint();
      startCountdown();
    } else if (e.key === "Enter") {
      bootNow();
    }
  };

  // remember click handlers so teardown can remove them cleanly
  const clickHandlers = rows.map((row, i) => {
    const h = () => {
      idx = i;
      paint();
      startCountdown();
    };
    row.addEventListener("click", h);
    return [row, h];
  });

  document.addEventListener("keydown", onKey);
  paint();
  startCountdown();

  return () => {
    clearInterval(countdownId);
    document.removeEventListener("keydown", onKey);
    clickHandlers.forEach(([row, h]) => row.removeEventListener("click", h));
  };
}
