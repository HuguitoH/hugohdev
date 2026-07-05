"use strict";

export function createFloatingLayout() {
  return {
    onOpen(win, wm) {
      const others = wm.windowList.filter(w => w.id !== win.id);
      const offset = others.length * 26;
      win.x = 150 + offset;
      win.y = 90 + offset;
      win.el.style.transform = `translate(${win.x}px, ${win.y}px)`;
      win.el.style.width = "";
      win.el.style.height = "";
    },

    onClose() {},

    bind(win) {
      const bar = win.el.querySelector(".titlebar");
      if (!bar) return;
      let start = null;
      bar.addEventListener("pointerdown", (e) => {
        if (e.target.hasAttribute("data-close")) return;
        start = { px: e.clientX, py: e.clientY, x: win.x, y: win.y };
        bar.setPointerCapture(e.pointerId);
        win.el.classList.add("dragging");
      });
      bar.addEventListener("pointermove", (e) => {
        if (!start) return;
        const TOPBAR = 34;
        const maxX = window.innerWidth - win.el.offsetWidth;
        const maxY = window.innerHeight - win.el.offsetHeight;
        win.x = Math.max(0, Math.min(maxX, start.x + (e.clientX - start.px)));
        win.y = Math.max(TOPBAR, Math.min(maxY, start.y + (e.clientY - start.py)));
        win.el.style.transform = `translate(${win.x}px, ${win.y}px)`;
      });
      const end = () => {
        if (start) {
          start = null;
          win.el.classList.remove("dragging");
        }
      };
      bar.addEventListener("pointerup", end);
      bar.addEventListener("pointercancel", end);
    },
  };
}
