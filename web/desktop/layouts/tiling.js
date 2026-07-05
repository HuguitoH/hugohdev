"use strict";

const TOPBAR = 34;
const GAP = 8;
const MARGIN = 8;

export function createTilingLayout() {
  let root = null;

  function isLeaf(n) {
    return n.win !== null;
  }

  function leaf(win) {
    return { win, left: null, right: null };
  }

  function split(left, right, vertical) {
    return { win: null, left, right, vertical };
  }

  function findLeaf(node, win) {
    if (!node) return null;
    if (isLeaf(node)) return node.win === win ? node : null;
    return findLeaf(node.left, win) || findLeaf(node.right, win);
  }

  function findParent(node, target) {
    if (!node || isLeaf(node)) return null;
    if (node.left === target || node.right === target) return node;
    return findParent(node.left, target) || findParent(node.right, target);
  }

  function replaceNode(oldNode, newNode) {
    if (oldNode === root) {
      root = newNode;
      return;
    }
    const p = findParent(root, oldNode);
    if (!p) return;
    if (p.left === oldNode) p.left = newNode;
    else p.right = newNode;
  }

  function place(win) {
    win.el.style.transform = `translate(${win.x}px, ${win.y}px)`;
    win.el.style.width = `${win.w}px`;
    win.el.style.height = `${win.h}px`;
  }

  function arrange(node, x, y, w, h) {
    if (!node) return;
    if (isLeaf(node)) {
      node.win.x = x;
      node.win.y = y;
      node.win.w = w;
      node.win.h = h;
      place(node.win);
      return;
    }
    if (node.vertical) {
      const m = w * 0.5;
      arrange(node.left, x, y, m - GAP / 2, h);
      arrange(node.right, x + m + GAP / 2, y, w - m - GAP / 2, h);
    } else {
      const m = h * 0.5;
      arrange(node.left, x, y, w, m - GAP / 2);
      arrange(node.right, x, y + m + GAP / 2, w, h - m - GAP / 2);
    }
  }

  function vp() {
    return {
      x: MARGIN,
      y: TOPBAR + MARGIN,
      w: window.innerWidth - MARGIN * 2,
      h: window.innerHeight - TOPBAR - MARGIN * 2,
    };
  }

  function singleWinRect() {
    const vpw = window.innerWidth - MARGIN * 2;
    const vph = window.innerHeight - TOPBAR - MARGIN * 2;
    const w = Math.min(vpw * 0.7, 800);
    const h = Math.min(vph * 0.75, 610);
    return {
      x: MARGIN + (vpw - w) / 2,
      y: TOPBAR + MARGIN + (vph - h) / 2,
      w,
      h,
    };
  }

  function forEachLeaf(node, fn) {
    if (!node) return;
    if (isLeaf(node)) {
      fn(node);
      return;
    }
    forEachLeaf(node.left, fn);
    forEachLeaf(node.right, fn);
  }

  let resizeHandler = null;

  return {
    onOpen(win, wm) {
      if (!resizeHandler) {
        resizeHandler = () => {
          if (!root) return;
          const r = isLeaf(root) ? singleWinRect() : vp();
          arrange(root, r.x, r.y, r.w, r.h);
        };
        window.addEventListener("resize", resizeHandler);
      }

      if (!root) {
        root = leaf(win);
        const r = singleWinRect();
        arrange(root, r.x, r.y, r.w, r.h);
        return;
      }

      const existing = wm.windowList.filter((w) => w.id !== win.id);
      const target = wm.focused || existing[0];
      const n = findLeaf(root, target);
      if (!n) return;

      const vert = n.win.w >= n.win.h;
      const s = vert ? split(n, leaf(win), true) : split(n, leaf(win), false);
      replaceNode(n, s);

      const r = vp();
      arrange(root, r.x, r.y, r.w, r.h);
    },

    onClose(win) {
      if (!root) return;
      const n = findLeaf(root, win);
      if (!n) return;

      const p = findParent(root, n);
      if (!p) {
        root = null;
        return;
      }

      const sib = p.left === n ? p.right : p.left;
      replaceNode(p, sib);

      if (root) {
        const r = isLeaf(root) ? singleWinRect() : vp();
        arrange(root, r.x, r.y, r.w, r.h);
      }
    },

    bind() {},

    focusAdjacent(win, dir) {
      const cx = win.x + win.w / 2,
        cy = win.y + win.h / 2;
      let best = null,
        bestDist = Infinity;

      forEachLeaf(root, (leaf) => {
        if (leaf.win === win) return;
        const o = leaf.win;
        const ocx = o.x + o.w / 2,
          ocy = o.y + o.h / 2;
        const dx = ocx - cx,
          dy = ocy - cy;
        let dist;

        if (dir === "right" && dx > 0) dist = dx + Math.abs(dy) * 0.1;
        else if (dir === "left" && dx < 0) dist = -dx + Math.abs(dy) * 0.1;
        else if (dir === "down" && dy > 0) dist = dy + Math.abs(dx) * 0.1;
        else if (dir === "up" && dy < 0) dist = -dy + Math.abs(dx) * 0.1;
        else return;

        if (dist < bestDist) {
          bestDist = dist;
          best = leaf;
        }
      });

      return best ? best.win : null;
    },

    destroy() {
      if (resizeHandler) {
        window.removeEventListener("resize", resizeHandler);
        resizeHandler = null;
      }
    },

    moveWindow(win, dir, wm) {
      const targetWin = this.focusAdjacent(win, dir);
      if (!targetWin) return false;

      const src = findLeaf(root, win);
      if (!src) return false;
      const srcP = findParent(root, src);
      if (!srcP) return false;
      const sib = srcP.left === src ? srcP.right : srcP.left;
      replaceNode(srcP, sib);

      const tgt = findLeaf(root, targetWin);
      if (!tgt) return false;
      const vert = tgt.win.w >= tgt.win.h;
      const s = vert
        ? split(tgt, leaf(win), true)
        : split(tgt, leaf(win), false);
      replaceNode(tgt, s);

      wm.setMoveGuard(true);
      const r = vp();
      arrange(root, r.x, r.y, r.w, r.h);
      wm.focus(win.id);
      setTimeout(() => wm.setMoveGuard(false), 0);
      return true;
    },
  };
}
