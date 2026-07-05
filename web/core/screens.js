"use strict";

/* Shows one screen, hides the rest. The skip button is hidden on the desktop. */
export function showScreen(id) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.getElementById("skip").style.display =
    id === "desktop" ? "none" : "block";
}
