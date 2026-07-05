"use strict";

/* Single source of truth for open windows. Knows nothing about what's inside a
   window — apps provide their own content (Open/Closed + Dependency Inversion). */
export class WindowManager {
  #windows = new Map();
  #wsMap = new Map();
  #topZ = 30;
  #focused = null;
  #moveGuard = false;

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
      if (w.appId === appId) return this.focus(w.id);
    }
    const factory = this.apps[appId];
    if (!factory) return;
    const spec = factory();
    const id = `win-${appId}-${Date.now()}`;
    const win = { id, appId, el: null, x: 0, y: 0, w: 0, h: 0 };
    win.el = this.#build(win, spec);
    this.root.appendChild(win.el);
    this.#windows.set(id, win);
    this.#wsMap.get(this.workspaces.current).add(id);
    this.layout.onOpen(win, this);
    this.focus(id);
  }

  close(id) {
    const w = this.#windows.get(id);
    if (!w) return;
    w.el.remove();
    this.#windows.delete(id);
    for (const set of this.#wsMap.values()) {
      set.delete(id);
    }
    if (this.#focused === id) {
      this.#focused = null;
      const next = this.windowList.find(w => w.el.style.display !== 'none');
      if (next) this.focus(next.id);
    }
    this.layout.onClose(w, this);
  }

  focus(id) {
    const w = this.#windows.get(id);
    if (!w) return;
    w.el.style.zIndex = ++this.#topZ; // monotonic counter → raise to top
    this.#focused = id;
    for (const other of this.#windows.values())
      other.el.classList.toggle("focused", other.id === id);
  }

  setMoveGuard(v) { this.#moveGuard = v; }

  closeFocused() {
    if (this.#focused) this.close(this.#focused);
  }

  focusNext() {
    const visible = Array.from(this.#windows.values()).filter(
      (w) => w.el.style.display !== "none",
    );
    if (visible.length < 2) return;
    const idx = visible.findIndex((w) => w.id === this.#focused);
    if (idx === -1) { this.focus(visible[0].id); return; }
    this.focus(visible[(idx + 1) % visible.length].id);
  }

  #switchWorkspace(n) {
    for (const win of this.#windows.values()) {
      const visible = this.#wsMap.get(n)?.has(win.id) ?? false;
      win.el.style.display = visible ? '' : 'none';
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
    spec.mount(el.querySelector(".wbody"), this);
    el.addEventListener("pointerdown", () => this.focus(win.id));
    el.addEventListener("pointerenter", () => {
      if (document.body.classList.contains("mode-dif") && !this.#moveGuard) this.focus(win.id);
    });
    el.querySelector("[data-close]").addEventListener("click", (e) => {
      e.stopPropagation();
      this.close(win.id);
    });
    this.layout.bind(win, this);
    return el;
  }
}
