"use strict";

/* SNAPSHOT 3 — APT INSTALL */

export function runSnapshot3(fsm, sched) {
  const boot = document.getElementById("boot");
  boot.innerHTML = `<div class="snap-terminal"><pre id="snap-pre"></pre></div>`;
  const pre = document.getElementById("snap-pre");

  const lines = [
    '<span class="prompt">hugo@hugohdev:~$</span> sudo apt update',
    'Hit:1 http://archive.ubuntu.com/ubuntu jammy InRelease',
    'Hit:2 http://archive.ubuntu.com/ubuntu jammy-updates InRelease',
    'Hit:3 http://archive.ubuntu.com/ubuntu jammy-backports InRelease',
    'Reading package lists... Done',
    'Building dependency tree... Done',
    '3 packages can be upgraded. Run "apt list --upgradable" to see them.',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> sodu apt install hugohdev',
    '<span class="err">Command \'sodu\' not found, did you mean:</span>',
    '',
    "  command 'sudo' in deb sudo",
    '',
    '<span class="dim">Correcting typo: sodu \u2192 sudo</span>',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> sudo apt install hugohdev',
    'Reading package lists... Done',
    'Building dependency tree... Done',
    'The following NEW packages will be installed:',
    '  hugohdev',
    '0 upgraded, 1 newly installed, 0 to remove and 3 not upgraded.',
    'Need to get 42.8 kB of archives.',
    'After this operation, 128 kB of additional disk space will be used.',
    'Get:1 http://ppa.hugohdev.dev jammy/main amd64 hugohdev amd64 3.1.0-hugo1 [42.8 kB]',
    'Fetched 42.8 kB in 0.8s (53.5 kB/s)',
    'Selecting previously unselected package hugohdev.',
    '(Reading database ... 284731 files and directories currently installed.)',
    'Unpacking hugohdev (from .../hugohdev_3.1.0-hugo1_amd64.deb)...',
    'Setting up hugohdev (3.1.0-hugo1)...',
    'Processing triggers for man-db (2.10.2-1)...',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> sudo apt install luck',
    "<span class=\"err\">E: Package 'luck' has no installation candidate.</span>",
    '<span class="dim">  Try: sudo apt install determination</span>',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> sudo apt install determination',
    'Reading package lists... Done',
    'Building dependency tree... Done',
    'determination is already the newest version (99.0-hugo1).',
    '0 upgraded, 0 newly installed, 0 to remove and 3 not upgraded.',
    "",
    '<span class="prompt">hugo@hugohdev:~$</span> ./install-gui.sh',
    '[\u2713] Installing tokyo-night theme...',
    '[\u2713] Configuring bspwm...',
    '[\u2713] Setting up floating windows...',
    '<span class="err">E: Dependency not satisfied:</span>',
    '<span class="err">  hugohdev-desktop depends on coffee (>= 2.0); however:',
    '  Package coffee is not installed.</span>',
    "",
    '<span class="dim">Resolving... sudo apt install --fix-broken</span>',
    'Reading package lists... Done',
    'Building dependency tree... Done',
    'The following NEW packages will be installed:',
    '  coffee',
    '0 upgraded, 1 newly installed, 0 to remove and 3 not upgraded.',
    'Unpacking coffee (from .../coffee_2.0_amd64.deb)...',
    '<span class="ok">\u2615 coffee installed successfully</span>',
    '<span class="ok">[\u2713] All dependencies resolved.</span>',
    '<span class="ok">[\u2713] Desktop ready.</span>',
    "",
    '<span class="ascii-flash" id="ascii-flash">',
    '    _   _           _     ____  _           _',
    '   | | | | ___  ___| |_  |  _ \\(_)_ __ ___ (_)',
    '   | |_| |/ _ \\/ __| __| | | | | | \'_ ` _ \\| |',
    '   |  _  | (_) \\__ \\ |_  | |_| | | | | | | | |',
    '   |_| |_|\\___/|___/\\__| |____/|_|_| |_| |_|_|',
    '</span>',
    "",
    "Rebooting...",
  ];

  let asciiShown = false;
  const scrollEl = pre.parentElement;
  lines.forEach((l, i) => {
    sched.after(() => {
      pre.insertAdjacentHTML("beforeend", l + "\n");
      scrollEl.scrollTop = scrollEl.scrollHeight;
      if (l.includes('ascii-flash') && !asciiShown) {
        asciiShown = true;
        const el = document.getElementById("ascii-flash");
        if (el) {
          el.style.opacity = "1";
          sched.after(() => { el.style.opacity = "0"; }, 800);
        }
      }
    }, 180 * i);
  });

  sched.after(() => fsm.dispatch("advance"), 180 * lines.length + 600);
  return () => sched.clear();
}
