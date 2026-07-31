"use strict";

/* The boot menu screen. Same behaviour as before, but it receives the fsm and a
   context object instead of touching globals: it writes the chosen mode into
   ctx.session and asks the fsm to advance. Returns a teardown that removes its
   listeners, timer, and any open overlay. */

import { detectSystem } from "../data/content.js";
import { escapeHtml } from "../core/escape.js";

const BRANCH = { tee: "\u251c", ell: "\u2514" };
const DESCRIPTIONS = {
  ez: "guided \u00b7 click-driven",
  s1: "installer config",
  s2: "kernel panic",
  s3: "gui installed \u00b7 reboot to desktop",
  win: "please, don\u2019t",
};

const GRUB_HELP = [
  "hugohdev GRUB version 2.12",
  "available commands:",
  "  boot            boot the default entry (hugohdev)",
  "  ez, s1, s2, s3, win   boot a specific snapshot",
  "  help            show this text",
  "press ESC to return to the menu",
].join("\n");

export function runBootloader(fsm, ctx) {
  const rows = [...document.querySelectorAll("#bl-tree .bl-boot")];
  let idx = 0;
  let view = "menu"; // "menu" | "setup" | "grub"
  let countdownId = null;
  let overlay = null;
  let interacted = false;

  const paint = () => {
    rows.forEach((row, i) => {
      const on = i === idx;
      const branch = BRANCH[row.dataset.branch] || BRANCH.ell;
      // gutter: selected → ▸, default → ─
      row.querySelector(".bl-gut").textContent =
        " " + branch + "\u2500" + (on ? "\u25b8" : "\u2500") + " ";
      row.classList.toggle("sel", on);
    });
    document.getElementById("bl-desc").textContent =
      DESCRIPTIONS[rows[idx].dataset.mode];
  };

  const bootNow = (mode) => {
    ctx.session.mode = mode;
    fsm.dispatch("advance");
  };

  const stopCountdown = () => {
    clearInterval(countdownId);
    countdownId = null;
  };

  const cancelAutoBoot = () => {
    interacted = true;
    stopCountdown();
    const cd = document.querySelector(".bl-cd");
    if (cd) cd.textContent = "auto-boot cancelled";
  };

  const startCountdown = () => {
    stopCountdown();
    if (interacted) return;
    let t = 3;
    const sec = document.getElementById("bl-sec");
    if (sec) sec.textContent = t;
    countdownId = setInterval(() => {
      t--;
      if (sec) sec.textContent = Math.max(t, 0);
      if (t <= 0) {
        stopCountdown();
        bootNow(rows[idx].dataset.mode);
      }
    }, 1000);
  };

  const closeOverlay = () => {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    view = "menu";
    startCountdown();
  };

  const openSetup = () => {
    stopCountdown();
    view = "setup";
    const sys = detectSystem();
    const entry = escapeHtml(rows[idx].dataset.mode);
    const rowsHtml = [
      ["host", "hugohdev"],
      ["os", `${sys.os} (${sys.browser})`],
      ["resolution", sys.resolution],
      ["cpu cores", String(sys.cpus)],
      ["memory", sys.mem],
      ["selected entry", entry],
    ]
      .map(
        ([k, v]) =>
          `<div class="bl-setup-row"><span>${k}</span><b>${escapeHtml(v)}</b></div>`,
      )
      .join("");
    overlay = document.createElement("div");
    overlay.className = "bl-overlay";
    overlay.innerHTML = `
      <div class="bl-overlay-title">firmware setup</div>
      <div class="bl-overlay-body">
        <div class="bl-setup">
          <div class="bl-setup-head">hugohdev BIOS v1.0</div>
          ${rowsHtml}
        </div>
      </div>
      <div class="bl-overlay-hint">press <span class="k">ESC</span> to return</div>`;
    document.getElementById("bootloader").appendChild(overlay);
  };

  const openGrub = () => {
    stopCountdown();
    view = "grub";
    overlay = document.createElement("div");
    overlay.className = "bl-overlay bl-overlay--console";
    overlay.innerHTML = `
      <div class="bl-overlay-body">
        <div class="bl-grub">
          <div class="bl-grub-out"></div>
          <div class="bl-grub-in">
            <span class="bl-grub-prompt">grub&gt;</span>
            <span class="bl-grub-cursor"></span>
            <input class="bl-grub-input" autocomplete="off" spellcheck="false" />
          </div>
        </div>
      </div>
      <div class="bl-overlay-hint">press <span class="k">ESC</span> to return</div>`;
    const root = document.getElementById("bootloader");
    root.appendChild(overlay);

    const out = overlay.querySelector(".bl-grub-out");
    out.textContent = GRUB_HELP + "\n";

    const input = overlay.querySelector(".bl-grub-input");
    const cursor = overlay.querySelector(".bl-grub-cursor");
    const onCursor = () => {
      cursor.style.display = input.value ? "none" : "";
    };
    const onInput = (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const cmd = input.value.trim().toLowerCase();
      input.value = "";
      if (cmd === "help") {
        out.textContent += "help\n" + GRUB_HELP + "\n";
      } else if (cmd === "boot") {
        bootNow("ez");
      } else if (["ez", "s1", "s2", "s3", "win"].includes(cmd)) {
        bootNow(cmd);
      } else if (cmd === "") {
        return;
      } else {
        out.textContent += `error: unknown command '${cmd}'\n`;
      }
      out.scrollTop = out.scrollHeight;
    };
    input.addEventListener("keydown", onInput);
    input.addEventListener("input", onCursor);
    input.focus();
  };

  const onKey = (e) => {
    if (view === "setup" || view === "grub") {
      if (e.key === "Escape") closeOverlay();
      return;
    }
    if (e.key === "Enter") {
      bootNow(rows[idx].dataset.mode);
      return;
    }
    cancelAutoBoot();
    if (e.key === "ArrowDown") {
      idx = (idx + 1) % rows.length;
      paint();
    } else if (e.key === "ArrowUp") {
      idx = (idx - 1 + rows.length) % rows.length;
      paint();
    } else if (e.key.toLowerCase() === "s") {
      openSetup();
    } else if (e.key.toLowerCase() === "b") {
      openGrub();
    }
  };

  // remember click handlers so teardown can remove them cleanly
  const clickHandlers = rows.map((row, i) => {
    const h = () => {
      cancelAutoBoot();
      idx = i;
      paint();
    };
    row.addEventListener("click", h);
    return [row, h];
  });

  document.addEventListener("keydown", onKey);
  paint();
  startCountdown();

  return () => {
    stopCountdown();
    document.removeEventListener("keydown", onKey);
    clickHandlers.forEach(([row, h]) => row.removeEventListener("click", h));
    if (overlay) overlay.remove();
  };
}
