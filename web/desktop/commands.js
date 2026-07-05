"use strict";

export function createCommands({ wm, workspaces, fsm, showKeybindings }) {
  const list = [
    { key: "Enter", label: "Terminal",      group: "Apps",   action: () => wm.open("terminal") },
    { key: "p",     label: "Projects",      group: "Apps",   action: () => wm.open("projects") },
    { key: "a",     label: "About",         group: "Apps",   action: () => wm.open("about") },
    { key: "e",     label: "Experience",    group: "Apps",   action: () => wm.open("experience") },
    { key: "c",     label: "Contact",       group: "Apps",   action: () => wm.open("contact") },
    { key: "q",     label: "Close window",  group: "System", action: () => wm.closeFocused() },
    { key: "n",     label: "Next window",   group: "System", action: () => wm.focusNext() },
    { key: null,    label: "Return to boot", group: "System", action: () => fsm.dispatch("bootloader") },
    { key: null,    label: "About this OS",  group: "System", action: () => wm.open("about") },
    { key: "k",     label: "Keybindings",   group: "Learn",  action: () => showKeybindings() },
  ];
  for (let i = 1; i <= (workspaces?.count ?? 4); i++) {
    list.push({
      key: String(i),
      label: `Workspace ${i}`,
      group: "Workspace",
      action: () => workspaces.switch(i),
    });
  }

  const byKey = {};
  list.forEach((c) => { if (c.key != null) byKey[c.key] = c; });

  return {
    commands: list,
    run(key) {
      byKey[key]?.action();
    },
  };
}
