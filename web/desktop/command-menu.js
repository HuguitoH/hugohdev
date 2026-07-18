"use strict";

export function createCommandMenu({ commands }) {
  /* PALETTE */
  const el = document.createElement("div");
  el.id = "command-menu";
  el.innerHTML = `
    <div class="cm-header-bar">
      <span class="cm-prompt">:</span>
      <input class="cm-input" type="text" spellcheck="false" autocomplete="off" placeholder="filter...">
    </div>
    <div class="cm-body"></div>
    <div class="cm-footer">
      <span class="cm-nav-hint">&uarr;&darr; navigate</span>
      <span class="cm-nav-hint">enter run</span>
      <span class="cm-nav-hint">esc close</span>
    </div>`;
  document.body.appendChild(el);

  const input = el.querySelector(".cm-input");
  const body = el.querySelector(".cm-body");
  const footer = el.querySelector(".cm-footer");

  let visible = false;
  let selectedIdx = 0;
  let filtered = [];
  let mode = "filter";

  /* KEYBINDINGS */
  const kb = document.createElement("div");
  kb.id = "keybindings";
  kb.innerHTML = `<div class="kb-inner">
    <div class="kb-header">
      <span class="kb-title">keybindings</span>
      <span class="kb-close" data-close>&times;</span>
    </div>
    <div class="kb-body"></div>
  </div>`;
  document.body.appendChild(kb);

  /* STATE */
  let seqStack = [];
  let seqItems = [];

  /* HELPERS */
  const matches = (c, q) =>
    !q || c.label.toLowerCase().includes(q) || (c.key || "").toLowerCase().includes(q);

  function groupMap() {
    const m = new Map();
    for (const c of commands.commands) {
      if (!m.has(c.group)) m.set(c.group, []);
      m.get(c.group).push(c);
    }
    return m;
  }

  /* FILTER RENDER */
  function renderFilter() {
    const q = input.value.trim().toLowerCase();
    const groups = new Map();
    for (const c of commands.commands) {
      if (!matches(c, q)) continue;
      if (!groups.has(c.group)) groups.set(c.group, []);
      groups.get(c.group).push(c);
    }
    filtered = [...groups.values()].flat();
    selectedIdx = Math.max(0, Math.min(selectedIdx, filtered.length - 1));

    let html = "";
    let idx = 0;
    for (const [group, items] of groups) {
      html += `<div class="cm-header">${group}</div>`;
      for (const c of items) {
        html += `<div class="cm-item${idx === selectedIdx ? " active" : ""}" data-idx="${idx}">
                  <span class="cm-key">:${c.key || ""}</span>
                  <span class="cm-label">${c.label}</span>
                </div>`;
        idx++;
      }
    }
    body.innerHTML = html || `<div class="cm-empty">no matches</div>`;
    body.querySelector(".active")?.scrollIntoView({ block: "nearest" });
  }

  /* SEQUENTIAL RENDER */
  function renderSequential() {
    const groups = groupMap();
    if (seqStack.length === 0) {
      seqItems = [...groups.keys()].map((name) => ({
        type: "group",
        label: name,
        count: groups.get(name).length,
      }));
    } else {
      const group = seqStack[seqStack.length - 1];
      seqItems = (groups.get(group) || []).map((c) => ({
        type: "cmd",
        label: c.label,
        key: c.key,
        run: c.action,
      }));
    }
    selectedIdx = Math.max(0, Math.min(selectedIdx, seqItems.length - 1));

    let html = "";
    for (let i = 0; i < seqItems.length; i++) {
      const it = seqItems[i];
      const active = i === selectedIdx ? " active" : "";
      if (it.type === "group") {
        html += `<div class="cm-group-item${active}" data-idx="${i}">
                  <span class="cm-group-label">${it.label}</span>
                  <span class="cm-group-arrow">&rarr;</span>
                </div>`;
      } else {
        html += `<div class="cm-item${active}" data-idx="${i}">
                  <span class="cm-label">${it.label}</span>
                </div>`;
      }
    }
    body.innerHTML = html || `<div class="cm-empty">empty</div>`;
    body.querySelector(".active")?.scrollIntoView({ block: "nearest" });
  }

  function runFilterSelected() {
    const cmd = filtered[selectedIdx];
    if (!cmd) return;
    hide();
    cmd.action();
  }

  function runSeqSelected() {
    const it = seqItems[selectedIdx];
    if (!it) return;
    if (it.type === "group") {
      seqStack.push(it.label);
      selectedIdx = 0;
      renderSequential();
    } else {
      hide();
      it.run();
    }
  }

  /* VISIBILITY */
  function hide() {
    visible = false;
    el.classList.remove("show");
    input.blur();
    kb.classList.remove("show");
    seqStack = [];
  }

  function openFilter(placeholder) {
    mode = "filter";
    visible = true;
    selectedIdx = 0;
    input.value = "";
    input.placeholder = placeholder;
    input.style.display = "";
    footer.innerHTML = `<span class="cm-nav-hint">&uarr;&darr; navigate</span>
      <span class="cm-nav-hint">enter run</span>
      <span class="cm-nav-hint">esc close</span>`;
    el.classList.add("show");
    renderFilter();
    input.focus();
  }

  function openSequential() {
    mode = "sequential";
    visible = true;
    selectedIdx = 0;
    seqStack = [];
    input.style.display = "none";
    footer.innerHTML = `<span class="cm-nav-hint">tab/arrows navigate</span>
      <span class="cm-nav-hint">enter select</span>
      <span class="cm-nav-hint">esc back/close</span>`;
    el.classList.add("show");
    renderSequential();
  }

  function openKeybindings() {
    const g = groupMap();
    const buf = document.createDocumentFragment();
    for (const [group, items] of g) {
      const hdr = document.createElement("div");
      hdr.className = "kb-group-header";
      hdr.textContent = group;
      buf.appendChild(hdr);
      for (const c of items) {
        const row = document.createElement("div");
        row.className = "kb-row";
        row.innerHTML = `<span class="kb-key">:${c.key || ""}</span><span class="kb-desc">${c.label}</span>`;
        buf.appendChild(row);
      }
    }
    kb.querySelector(".kb-body").replaceChildren(buf);
    kb.classList.add("show");
  }

  /* EVENTS */
  input.addEventListener("input", () => {
    if (mode !== "filter") return;
    selectedIdx = 0;
    renderFilter();
  });

  const onKeydown = (e) => {
    if (kb.classList.contains("show")) {
      if (e.key === "Escape") { e.preventDefault(); kb.classList.remove("show"); }
      return;
    }
    if (!visible) return;

    if (mode === "sequential") {
      const next = e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey);
      const prev = e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey);
      if (next) {
        e.preventDefault();
        selectedIdx = Math.min(selectedIdx + 1, seqItems.length - 1);
        renderSequential();
      } else if (prev) {
        e.preventDefault();
        selectedIdx = Math.max(selectedIdx - 1, 0);
        renderSequential();
      } else if (e.key === "Enter") {
        e.preventDefault();
        runSeqSelected();
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (seqStack.length > 0) {
          seqStack.pop();
          selectedIdx = 0;
          renderSequential();
        } else {
          hide();
        }
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIdx = Math.min(selectedIdx + 1, filtered.length - 1);
      renderFilter();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIdx = Math.max(selectedIdx - 1, 0);
      renderFilter();
    } else if (e.key === "Enter") {
      e.preventDefault();
      runFilterSelected();
    } else if (e.key === "Escape") {
      e.preventDefault();
      hide();
    }
  };
  document.addEventListener("keydown", onKeydown);

  body.addEventListener("click", (e) => {
    const item = e.target.closest("[data-idx]");
    if (!item) return;
    selectedIdx = parseInt(item.dataset.idx, 10);
    if (mode === "sequential") runSeqSelected();
    else runFilterSelected();
  });

  kb.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close") || e.target === kb) kb.classList.remove("show");
  });

  return {
    show: () => openFilter("filter commands..."),
    showSequential: openSequential,
    showKeybindings: openKeybindings,
    hide,
    destroy() {
      document.removeEventListener("keydown", onKeydown);
      el.remove();
      kb.remove();
    },
    isVisible: () => visible,
  };
}
