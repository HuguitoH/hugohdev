"use strict";

/* Read-only keybindings reference — rendered inside a real desktop window.
   Flat layout: the `:` + key formula up top, then groups in columns. */

const BASE = [
  { key: "Tab", desc: "menu" },
  { key: "Esc", desc: "cancel / close" },
  { key: "\u2191\u2193", desc: "navigate" },
];

function keycap(colon, key) {
  const kc = document.createElement("span");
  kc.className = "kb-kc";
  if (colon) {
    const l = document.createElement("span");
    l.className = "kc-l";
    l.textContent = colon;
    kc.appendChild(l);
  }
  const k = document.createElement("span");
  k.className = "kc-k";
  k.textContent = key;
  kc.appendChild(k);
  return kc;
}

function groupEl(title, items) {
  const section = document.createElement("section");
  section.className = "kb-group";
  const hdr = document.createElement("div");
  hdr.className = "kb-group-header";
  hdr.textContent = title;
  section.appendChild(hdr);
  for (const c of items) {
    const row = document.createElement("div");
    row.className = "kb-row";
    const desc = document.createElement("span");
    desc.className = "kb-desc";
    desc.textContent = c.label || c.desc;
    row.append(keycap("label" in c ? ":" : null, c.key), desc);
    section.appendChild(row);
  }
  return section;
}

export function mountKeybindings(body, commands) {
  body.classList.add("keybindings");

  const byGroup = new Map();
  for (const c of commands.commands) {
    if (!byGroup.has(c.group)) byGroup.set(c.group, []);
    byGroup.get(c.group).push(c);
  }

  const cols = [
    { groups: [["Base", BASE], ["Learn", byGroup.get("Learn") ?? []]] },
    { groups: [["Apps", byGroup.get("Apps") ?? []]] },
    { groups: [["System", byGroup.get("System") ?? []]] },
    { groups: [["Workspace", byGroup.get("Workspace") ?? []]] },
  ];

  const buf = document.createDocumentFragment();

  const lead = document.createElement("div");
  lead.className = "kb-lead";
  const capColon = keycap(null, ":");
  capColon.classList.add("kc-colon");
  const plus = document.createElement("span");
  plus.className = "kb-plus";
  plus.textContent = "+";
  const capKey = keycap(null, "key");
  const arrow = document.createElement("span");
  arrow.className = "kb-arrow";
  arrow.textContent = "\u2192";
  lead.append(capColon, plus, capKey, arrow, " does something");
  buf.appendChild(lead);

  const colsWrap = document.createElement("div");
  colsWrap.className = "kb-cols";
  for (const col of cols) {
    const colEl = document.createElement("div");
    colEl.className = "kb-col";
    for (const [title, items] of col.groups) {
      if (!items.length) continue;
      colEl.appendChild(groupEl(title, items));
    }
    colsWrap.appendChild(colEl);
  }
  buf.appendChild(colsWrap);

  body.replaceChildren(buf);
  return () => {};
}
