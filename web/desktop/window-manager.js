"use strict";

/* Single source of truth for open windows. Knows nothing about what's inside a
   window — apps provide their own content (Open/Closed + Dependency Inversion). */

const TOPICS = {
  about: 1,
  experience: 1,
  projects: 1,
  contact: 1,
  terminal: 2,
  api: 2,
  keybindings: 3,
  found: 4,
};
const WS_LABELS = { 1: "content", 2: "dev", 3: "misc", 4: "extra" };

export class WindowManager {
  #windows = new Map();
  #wsMap = new Map();
  #topZ = 30;
  #focused = null;

  constructor(root, appRegistry, workspaces, layout) {
    if (!root)
      throw new Error("WindowManager: #windows root not found in the DOM");
    this.root = root;
    this.apps = appRegistry;
    this.workspaces = workspaces;
    this.layout = layout;
    for (let i = 1; i <= workspaces.count; i++) {
      this.#wsMap.set(i, new Set());
    }
    workspaces.onChange((n) => this.#switchWorkspace(n));
  }

  get windowList() {
    return Array.from(this.#windows.values());
  }

  get focused() {
    return this.#focused ? this.#windows.get(this.#focused) : null;
  }

  open(appId) {
    for (const w of this.#windows.values()) {
      if (w.appId !== appId) continue;
      if (
        w.ws !== this.workspaces.current &&
        this.#wsMap.get(w.ws)?.has(w.id)
      ) {
        this.workspaces.switch(w.ws);
        notify(`→ workspace ${WS_LABELS[w.ws] || w.ws}`);
      }
      return this.focus(w.id);
    }
    const factory = this.apps[appId];
    if (!factory) return;
    const spec = factory();
    const id = `win-${appId}-${Date.now()}`;
    const targetWS = TOPICS[appId] || 2;
    const win = {
      id,
      appId,
      el: null,
      teardown: null,
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      tiling: false,
      ws: targetWS,
    };
    win.el = this.#build(win, spec);
    this.root.appendChild(win.el);
    this.#windows.set(id, win);

    this.layout.onOpen(win, this);
    this.layout.bind(win, this);

    if (
      targetWS !== this.workspaces.current &&
      this.#wsMap.get(targetWS)?.has(id)
    ) {
      this.workspaces.switch(targetWS);
      notify(`→ workspace ${WS_LABELS[targetWS] || targetWS}`);
    }

    this.focus(id);
  }

  close(id) {
    const w = this.#windows.get(id);
    if (!w) return;
    if (typeof w.teardown === "function") w.teardown();
    w.el.remove();
    this.#windows.delete(id);
    for (const set of this.#wsMap.values()) {
      set.delete(id);
    }
    if (this.#focused === id) {
      this.#focused = null;
      const next = this.windowList.find((w) => w.el.style.display !== "none");
      if (next) this.focus(next.id);
    }
    this.layout.onClose(w, this);
  }

  focus(id) {
    const w = this.#windows.get(id);
    if (!w) return;
    w.el.style.zIndex = ++this.#topZ;
    this.#focused = id;
    for (const other of this.#windows.values())
      other.el.classList.toggle("focused", other.id === id);
  }

  addToWorkspace(id, ws) {
    this.#wsMap.get(ws)?.add(id);
  }

  closeFocused() {
    if (this.#focused) this.close(this.#focused);
  }

  focusNext() {
    const visible = Array.from(this.#windows.values()).filter(
      (w) => w.el.style.display !== "none",
    );
    if (visible.length < 2) return;
    const idx = visible.findIndex((w) => w.id === this.#focused);
    if (idx === -1) {
      this.focus(visible[0].id);
      return;
    }
    this.focus(visible[(idx + 1) % visible.length]);
  }

  #switchWorkspace(n) {
    for (const win of this.#windows.values()) {
      const visible = this.#wsMap.get(n)?.has(win.id) ?? false;
      win.el.style.display = visible ? "" : "none";
    }
    for (const win of this.#windows.values()) {
      if (this.#wsMap.get(n)?.has(win.id)) {
        this.focus(win.id);
        return;
      }
    }
  }

  #build(win, spec) {
    const el = document.createElement("section");
    el.className = "window";
    el.innerHTML = `<div class="titlebar">
        <span class="dot red" data-close></span>
        <span class="dot amber"></span>
        <span class="dot green"></span>
        <span class="t">${spec.title}</span>
      </div>
      <div class="wbody"></div>`;
    win.el = el;
    const mounted = spec.mount(
      el.querySelector(".wbody"),
      this,
      () => this.close(win.id),
    );
    win.teardown = typeof mounted === "function" ? mounted : null;
    // focus when grabbing or hovering the titlebar — body clicks or body
    // hovering never steal focus; use :n to cycle windows if one is buried.
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".titlebar") && !e.target.closest("[data-close]")) {
        this.focus(win.id);
      }
    });
    el.addEventListener("pointerenter", (e) => {
      if (e.target.closest(".titlebar")) this.focus(win.id);
    });
    el.querySelector("[data-close]").addEventListener("click", (e) => {
      e.stopPropagation();
      this.close(win.id);
    });
    return el;
  }
}

/* TOAST */

function notify(title, desc, ms = 3000) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.querySelector(".tt").textContent = title;
  if (desc) el.querySelector(".td").innerHTML = desc;
  el.classList.add("show");
  clearTimeout(el._nt);
  el._nt = setTimeout(() => el.classList.remove("show"), ms);
}
