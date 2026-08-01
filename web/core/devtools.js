"use strict";

/* DevTools easter egg — FOUND ME art, hidden window.* commands and a live
   detection that fires `hugohdev:found` when the dev panel is opened
   (docked to the side, detected via the viewport width change). */

const GREEN = "color:#9ece6a;font-family:monospace";
const CYAN = "color:#7aa2f7;font-family:monospace";
const DIM = "color:#565f89;font-family:monospace";

const ART = [
  " ___ ___  _   _ _  _ ___    __  __ ___ ",
  "| __/ _ \\| | | | \\| |   \\  |  \\/  | __|",
  "| _| (_) | |_| | .` | |) | | |\\/| | _| ",
  "|_| \\___/ \\___/|_|\\_|___/  |_|  |_|___|",
].join("\n");

const FOUND_EVENT = "hugohdev:found";

const print = (text, style = GREEN) => console.log("%c" + text, style);

export function isDevtoolsOpen() {
  return Math.abs(window.outerWidth - window.innerWidth) >= 120;
}

export function initDevtools() {
  print(
    ART + "\n\nsurprise.. who are u?\n\ntry: hugoh(), sudo(), hack(), rickroll()",
  );

  if (!window.hugoh) {
    window.hugoh = () => {
      print("$ whoami --brief", CYAN);
      print("goh - backend engineer & full-stack in progress", GREEN);
      print("madrid, es", DIM);
      print("this whole site is a window manager. click around.", GREEN);
    };
  }

  if (!window.sudo) {
    window.sudo = () => {
      print("$ sudo", CYAN);
      print("root", GREEN);
      print("...wait, you shouldn't be root. good luck.", DIM);
      return "access granted (probably a terrible idea)";
    };
  }

  if (!window.hack) {
    window.hack = () => {
      print("$ hack --target mainframe", CYAN);
      print("[##########..........] accessing mainframe...", GREEN);
      print("[####################] downloading secrets...", GREEN);
      print("access denied. wrong human.", DIM);
    };
  }

  if (!window.rickroll) {
    window.rickroll = () => {
      print("$ rickroll", CYAN);
      print("never gonna give you up...", GREEN);
      window.open("https://www.youtube.com/watch?v=dQw4w9WgXcQ", "_blank");
    };
  }

  let wasOpen = false;
  window.addEventListener("resize", () => {
    const open = isDevtoolsOpen();
    if (open && !wasOpen) document.dispatchEvent(new CustomEvent(FOUND_EVENT));
    wasOpen = open;
  });
}
