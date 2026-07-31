"use strict";

const TOPBAR_HEIGHT = 34;
const MARGIN = 24;
const INITIAL_X = 150;
const INITIAL_Y = 90;
const CASCADE_OFFSET = 40;

function clampRect(r, vw, vh) {
  r.x = Math.max(MARGIN, Math.min(r.x, vw - MARGIN - r.w));
  r.y = Math.max(TOPBAR_HEIGHT + MARGIN, Math.min(r.y, vh - MARGIN - r.h));
  return r;
}

export function createFloatingLayout() {
  return {
    onOpen(win, wm) {
      wm.addToWorkspace(win.id, win.ws);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const offset =
        wm.windowList.filter((w) => w.id !== win.id && w.ws === win.ws).length *
        CASCADE_OFFSET;
      const pos = clampRect(
        {
          x: INITIAL_X + offset,
          y: INITIAL_Y + offset,
          w: win.el.offsetWidth,
          h: win.el.offsetHeight,
        },
        vw,
        vh,
      );
      win.x = pos.x;
      win.y = pos.y;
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
        const maxX = window.innerWidth - win.el.offsetWidth;
        const maxY = window.innerHeight - win.el.offsetHeight;
        win.x = Math.max(0, Math.min(maxX, start.x + (e.clientX - start.px)));
        win.y = Math.max(TOPBAR_HEIGHT, Math.min(maxY, start.y + (e.clientY - start.py)));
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
