"use strict";

import { createScheduler } from "../core/scheduler.js";

/* The OS top bar, composed of independent modules:
  - clock + date : REAL, live
  - network      : REAL (navigator.onLine + online/offline events)
  - battery      : real where the Battery API exists (limited support), else the
                  static HTML icon stays as chrome
  - volume       : chrome — a browser cannot read system volume
  - account      : decorative
  Returns a teardown that clears its timer and listeners. */

export function initTopbar({ workspaces } = {}) {
  const sched = createScheduler();
  const pad = (n) => String(n).padStart(2, "0");

  // CLOCK
  const clockEl = document.getElementById("clock");
  const dateEl = document.getElementById("date");
  const tick = () => {
    const d = new Date();
    if (clockEl)
      clockEl.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    if (dateEl)
      dateEl.textContent = d.toLocaleDateString("en-GB", { weekday: "long" });
  };
  tick();
  sched.every(tick, 10000);

  // NETWORK — toggle the <i>'s class, never set textContent to markup
  const wifi = document.getElementById("wifi-icon");
  const syncNetwork = () => {
    if (!wifi) return;
    const online = navigator.onLine;
    wifi.className = `bi ${online ? "bi-wifi" : "bi-wifi-off"}`;
    wifi.classList.toggle("warn", !online);
  };
  syncNetwork();
  window.addEventListener("online", syncNetwork);
  window.addEventListener("offline", syncNetwork);

  // BATTERY
  const bat = document.getElementById("battery-icon");
  let alive = true;
  let batteryCleanup = null;
  if (bat && navigator.getBattery) {
    navigator
      .getBattery()
      .then((b) => {
        if (!alive) return;
        const sync = () => {
          const pct = Math.round(b.level * 100);
          bat.className =
            "bi " +
            (b.charging
              ? "bi-battery-charging"
              : pct > 66
                ? "bi-battery-full"
                : pct > 33
                  ? "bi-battery-half"
                  : "bi-battery");
          bat.classList.toggle("warn", !b.charging && pct < 20);
        };
        sync();
        b.addEventListener("levelchange", sync);
        b.addEventListener("chargingchange", sync);
        batteryCleanup = () => {
          b.removeEventListener("levelchange", sync);
          b.removeEventListener("chargingchange", sync);
        };
      })
      .catch(() => {});
  }

  // WORKSPACES
  let wsTeardown = null;
  if (workspaces) {
    const wsEl = document.querySelector(".ws");
    wsEl.textContent = "";
    for (let i = 1; i <= workspaces.count; i++) {
      const span = document.createElement("span");
      span.textContent = i;
      span.dataset.ws = i;
      span.style.cursor = "pointer";
      wsEl.appendChild(span);
      if (i < workspaces.count)
        wsEl.appendChild(document.createTextNode(" "));
    }
    const highlight = (n) => {
      for (const child of wsEl.children) {
        const num = parseInt(child.dataset.ws, 10);
        if (num) {
          child.style.color = num === n ? "var(--primary)" : "";
          child.style.fontWeight = num === n ? "700" : "";
        }
      }
    };
    const onWsClick = (e) => {
      const n = parseInt(e.target.dataset.ws, 10);
      if (n) workspaces.switch(n);
    };
    wsEl.addEventListener("click", onWsClick);
    const wsChangeCleanup = workspaces.onChange(highlight);
    wsTeardown = () => {
      wsEl.removeEventListener("click", onWsClick);
      wsChangeCleanup();
    };
    highlight(1);
  }

  return () => {
    alive = false;
    sched.clear();
    window.removeEventListener("online", syncNetwork);
    window.removeEventListener("offline", syncNetwork);
    batteryCleanup?.();
    wsTeardown?.();
  };
}
