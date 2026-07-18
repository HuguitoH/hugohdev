"use strict";

/* WINDOWS — BSOD Easter egg */

export function runWindows(fsm, sched) {
  const boot = document.getElementById("boot");
  boot.innerHTML = `
    <div class="corner" id="boot-corner">windows 1.0 · tty1</div>
    <div class="logo-boot win">
      <span class="base">WINDOWS</span><span class="fill" id="logo-fill">WINDOWS</span>
    </div>
    <div class="bootlog" id="win-log"></div>`;

  const fill = document.getElementById("logo-fill");
  fill.style.animation = "none";
  void fill.offsetWidth;
  fill.style.animation = "";

  const log = document.getElementById("win-log");
  const append = (html) => {
    log.innerHTML += html;
    log.scrollTop = log.scrollHeight;
  };

  const tag = (t) => t === "ok"
    ? '<span class="ok">[  OK  ]</span>'
    : '<span class="warn">[ WARN ]</span>';

  const phaseOne = [
    ["ok",  "Starting Windows Manager..."],
    ["ok",  "Loading C:\\Windows\\System32\\config\\system"],
    ["ok",  "Mounted \\Device\\HarddiskVolume1"],
    ["ok",  "Starting Plug and Play Service..."],
    ["ok",  "Initializing network stack..."],
  ];
  phaseOne.forEach(([t, msg], i) =>
    sched.after(() => append(`<div>${tag(t)} <span class="dim">${msg}</span></div>`), 160 * i),
  );

  const phaseTwo = [
    ["warn","Windows Defender: definition update failed — retrying"],
    ["ok",  "Loaded driver: ndis.sys"],
    ["ok",  "Loaded driver: tcpip.sys"],
    ["ok",  "Starting Explorer Shell..."],
    ["ok",  "Applied user profile: C:\\Users\\hugo"],
    ["ok",  "Loading desktop composition..."],
    ["warn","Desktop Window Manager: GPU not responding (871ms)"],
    ["ok",  "Display adapter: Intel UHD 630"],
    ["ok",  "Resolution: 1920×1080 @ 60Hz"],
    ["ok",  "Audio: Realtek HD Audio initialized"],
    ["warn","Windows Update: service taking longer than expected"],
    ["ok",  "Windows Defender: real-time protection enabled"],
    ["ok",  "Ready."],
  ];
  sched.after(() => {
    log.innerHTML = "";
    phaseTwo.forEach(([t, msg], i) =>
      sched.after(() => append(`<div>${tag(t)} <span class="dim">${msg}</span></div>`), 140 * i),
    );
  }, 160 * phaseOne.length + 300);

  sched.after(() => {
    boot.innerHTML = `
      <div class="bsod">
        <div class="bsod-content">
          <div class="bsod-left">
            <div class="bsod-face">:(</div>
            <div class="bsod-msg">Your PC ran into a problem and needs to restart.</div>
            <div class="bsod-stop">Stop code: 0x0000007E SYSTEM_THREAD_EXCEPTION_NOT_HANDLED</div>
            <div class="bsod-stop">What failed: hugohdev.sys</div>
          </div>
          <div class="bsod-right">
            <div class="bsod-qr" id="bsod-qr"></div>
          </div>
        </div>
        <div class="bsod-action">press <span class="k">x</span> to return to bootloader</div>
      </div>`;
    if (typeof QRCode !== "undefined") {
      new QRCode(document.getElementById("bsod-qr"), {
        text: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        width: 160,
        height: 160,
        colorDark: "#ffffff",
        colorLight: "#0000aa",
        correctLevel: QRCode.CorrectLevel.H,
      });
    }
  }, 3400);

  const onKey = (e) => {
    if (e.key === "x" || e.key === "X") fsm.dispatch("back");
  };
  document.addEventListener("keydown", onKey);
  return () => {
    sched.clear();
    document.removeEventListener("keydown", onKey);
  };
}
