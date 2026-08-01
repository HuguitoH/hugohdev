"use strict";

/* SNAPSHOT 1 — TUI INSTALLER */

export function runSnapshot1(fsm, sched) {
  const boot = document.getElementById("boot");
  boot.innerHTML = `<div class="snap-terminal"><pre id="snap-pre"></pre></div>`;
  const pre = document.getElementById("snap-pre");

  const FIELDS = [
    { key: "hostname", label: "hostname", type: "text",  value: "hugohdev", options: null },
    { key: "user",     label: "user",     type: "text",  value: "hugo",     options: null },
    { key: "shell",    label: "shell",    type: "select", value: "zsh",    options: ["zsh", "bash", "fish"] },
    { key: "wm",       label: "wm",       type: "select", value: "bspwm",  options: ["bspwm", "i3", "sway"] },
    { key: "theme",    label: "theme",    type: "select", value: "tokyo-night", options: ["tokyo-night", "catppuccin", "dracula"] },
  ];

  let cursor = 0;
  let optIdx = {};
  let editing = false;
  let typingBuf = "";
  let confirmed = [];
  let phase = "config";

  FIELDS.forEach((f, i) => { optIdx[i] = f.options ? f.options.indexOf(f.value) : 0; });

  const BOX_W = 52;

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function visLen(s) {
    return s.replace(/<[^>]*>/g, "").length;
  }

  function pad(s, w) {
    while (visLen(s) < w) s += " ";
    return s;
  }

  function render() {
    let out = "";
    out += "\u250c\u2500 hugohdev installer ";
    out += "\u2500".repeat(BOX_W - 22) + "\u2510\n";
    out += "\u2502" + " ".repeat(BOX_W - 2) + "\u2502\n";

    FIELDS.forEach((f, i) => {
      const active = i === cursor && phase === "config";
      const done = confirmed.includes(i);
      const marker = active ? "\u25b8 " : "  ";
      const check = done ? '<span class="ok">\u2713</span>' : " ";
      let display;
      if (f.type === "select") {
        const opt = f.options[optIdx[i]];
        display = `<span class="tui-label">${pad(f.label, 10)}</span> [${esc(opt)}]`;
      } else {
        const val = (editing && active) ? typingBuf + "\u2588" : f.value;
        display = `<span class="tui-label">${pad(f.label, 10)}</span> [${esc(val)}]`;
      }
      const row = `  ${check} ${marker}${display}`;
      out += "\u2502 " + pad(row, BOX_W - 3) + "\u2502\n";
    });

    out += "\u2502" + " ".repeat(BOX_W - 2) + "\u2502\n";
    out += "\u2514" + "\u2500".repeat(BOX_W - 2) + "\u2518\n";

    if (phase === "config") {
      out += '\n  <span class="dim">\u2191\u2193 navigate  \u2190\u2192 cycle  enter confirm  esc cancel</span>\n';
      if (editing) {
        out += '  <span class="warn">typing mode \u2014 esc to exit, enter to confirm</span>\n';
      }
    }

    pre.innerHTML = out;
  }

  function handleKey(e) {
    if (phase === "done") {
      if (e.key === "x" || e.key === "X") fsm.dispatch("back");
      return;
    }
    if (phase === "install") return;

    if (editing) {
      if (e.key === "Escape") {
        editing = false;
        typingBuf = "";
        render();
      } else if (e.key === "Enter") {
        if (typingBuf.trim()) FIELDS[cursor].value = typingBuf.trim();
        editing = false;
        typingBuf = "";
        confirmed.push(cursor);
        if (confirmed.length === FIELDS.length) {
          startInstall();
        } else {
          cursor = (cursor + 1) % FIELDS.length;
        }
        render();
      } else if (e.key === "Backspace") {
        typingBuf = typingBuf.slice(0, -1);
        render();
      } else if (e.key.length === 1) {
        typingBuf += e.key;
        render();
      }
      return;
    }

    switch (e.key) {
      case "ArrowUp":
        cursor = (cursor - 1 + FIELDS.length) % FIELDS.length;
        render();
        break;
      case "ArrowDown":
        cursor = (cursor + 1) % FIELDS.length;
        render();
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const f = FIELDS[cursor];
        if (f.type === "select") {
          const dir = e.key === "ArrowRight" ? 1 : -1;
          optIdx[cursor] = (optIdx[cursor] + dir + f.options.length) % f.options.length;
          f.value = f.options[optIdx[cursor]];
          render();
        }
        break;
      }
      case "Enter": {
        const f = FIELDS[cursor];
        if (f.type === "text") {
          editing = true;
          typingBuf = f.value;
          render();
        } else {
          confirmed.push(cursor);
          if (confirmed.length === FIELDS.length) {
            startInstall();
          } else {
            cursor = (cursor + 1) % FIELDS.length;
          }
          render();
        }
        break;
      }
      case "Escape":
        break;
    }
  }

  function startInstall() {
    phase = "install";
    render();
    const lines = [
      '<span class="ok">[\u2713]</span> Configuring hostname: ' + FIELDS[0].value,
      '<span class="ok">[\u2713]</span> Creating user: ' + FIELDS[1].value,
      '<span class="ok">[\u2713]</span> Shell set to: ' + FIELDS[2].value,
      '<span class="ok">[\u2713]</span> Window manager: ' + FIELDS[3].value,
      '<span class="ok">[\u2713]</span> Theme: ' + FIELDS[4].value,
      '<span class="ok">[\u2713]</span> Installing base system...',
      '<span class="ok">[\u2713]</span> Base system installed',
      '<span class="ok">[\u2713]</span> User created: ' + FIELDS[1].value + ' (uid=1000)',
      '<span class="warn">[!]</span> Run ./install-gui.sh to continue',
      "",
      '  <span class="dim">press x to return to bootloader</span>',
    ];
    let out = "\u250c\u2500 hugohdev installer ";
    out += "\u2500".repeat(BOX_W - 22) + "\u2510\n";
    out += "\u2502" + " ".repeat(BOX_W - 2) + "\u2502\n";
    FIELDS.forEach((f) => {
      const row = `  <span class="ok">\u2713</span>   <span class="tui-label">${pad(f.label, 10)}</span> [${esc(f.value)}]`;
      out += "\u2502 " + pad(row, BOX_W - 3) + "\u2502\n";
    });
    out += "\u2502" + " ".repeat(BOX_W - 2) + "\u2502\n";
    out += "\u2514" + "\u2500".repeat(BOX_W - 2) + "\u2518\n\n";

    pre.innerHTML = out;
    let lineIdx = 0;
    function addLine() {
      if (lineIdx < lines.length) {
        pre.innerHTML += "  " + lines[lineIdx] + "\n";
        lineIdx++;
        sched.after(addLine, 600);
      } else {
        phase = "done";
      }
    }
    sched.after(addLine, 400);
  }

  render();
  document.addEventListener("keydown", handleKey);
  return () => { sched.clear(); document.removeEventListener("keydown", handleKey); };
}
