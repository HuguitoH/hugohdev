"use strict";

import { loadProfile } from "../../data/content.js";
import { escapeHtml, safeUrl } from "../../core/escape.js";

export async function mountContact(body) {
  body.classList.add("contact");

  let profile;
  try {
    profile = await loadProfile();
  } catch {
    profile = {};
  }

  const links = profile.links || {};
  const email = profile.email || "hugohdeveloper@gmail.com";
  const location = profile.location || "Madrid, ES";
  const githubUrl = safeUrl(links.github) || "https://github.com/HuguitoH";
  const linkedinUrl = safeUrl(links.linkedin) || "https://www.linkedin.com/in/hugoh-developer/";
  const githubUser = escapeHtml(links.github?.split("/").pop() || "HuguitoH");
  const linkedinPath = escapeHtml(links.linkedin?.split("/in/").pop() || "hugohernandezmoreno");
  const emailEsc = escapeHtml(email);

  body.innerHTML = `
    <div class="ct-info">
      <div class="ct-info-line">hugo@hugohdev \u00b7 ${escapeHtml(location)}</div>
      <div class="ct-info-line">github   <a href="${githubUrl}" target="_blank" rel="noopener">github.com/${githubUser}</a></div>
      <div class="ct-info-line">linkedin <a href="${linkedinUrl}" target="_blank" rel="noopener">/in/${linkedinPath}</a></div>
      <div class="ct-info-line">email    <a href="mailto:${emailEsc}">${emailEsc}</a></div>
    </div>
    <div class="ct-sep"></div>
    <div class="ct-out"></div>
    <div class="ct-line">
      <span class="ct-prompt">contact&gt;</span>
      <textarea class="ct-in" rows="1" autocomplete="off" spellcheck="false" aria-label="contact input"></textarea>
    </div>
    <div class="ct-status"></div>`;

  const out = body.querySelector(".ct-out");
  const input = body.querySelector(".ct-in");
  const promptEl = body.querySelector(".ct-prompt");
  const statusEl = body.querySelector(".ct-status");

  const print = (html) => {
    out.insertAdjacentHTML("beforeend", `<div>${html}</div>`);
    out.scrollTop = out.scrollHeight;
  };
  const setPrompt = (txt) => {
    promptEl.textContent = txt;
  };

  function autoResize() {
    input.style.height = "auto";
    input.style.height = input.scrollHeight + "px";
  }

  function resetInput() {
    input.value = "";
    input.style.height = "";
  }

  print('type: <span class="ct-cmd">contact --send</span>');

  let state = "idle";
  let buffer = {};
  const FIELDS = [
    { key: "name", prompt: "name>", maxlength: "100", validate: (v) => v.length > 0 },
    { key: "email", prompt: "email>", maxlength: "254", validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    { key: "msg", prompt: "msg>", maxlength: "500", validate: (v) => v.length > 0 },
  ];
  let fieldIdx = 0;

  function setFieldMaxlength(idx) {
    input.setAttribute("maxlength", FIELDS[idx].maxlength);
  }

  async function advance(value) {
    const field = FIELDS[fieldIdx];
    if (!field.validate(value)) {
      print(`<span class="err">invalid ${field.key}, try again</span>`);
      return;
    }
    buffer[field.key] = value;
    fieldIdx++;
    if (fieldIdx < FIELDS.length) {
      setPrompt(FIELDS[fieldIdx].prompt);
      setFieldMaxlength(fieldIdx);
      resetInput();
    } else {
      state = "sending";
      setPrompt("contact>");
      resetInput();
      statusEl.textContent = "sending...";
      try {
        const r = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buffer),
        });
        if (!r.ok) throw new Error();
        statusEl.innerHTML = '<span class="ct-ok">\u2713 delivered</span>';
      } catch {
        statusEl.innerHTML = '<span class="err">\u2717 failed, try again later</span>';
      }
      reset();
    }
  }

  function reset() {
    state = "idle";
    buffer = {};
    fieldIdx = 0;
    setPrompt("contact>");
    input.removeAttribute("maxlength");
    resetInput();
  }

  input.addEventListener("input", autoResize);

  const onBodyPointer = () => input.focus();
  const onInputKeydown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const val = input.value.trim();
    resetInput();

    if (state === "idle") {
      if (!val) return;
      statusEl.textContent = "";
      print(
        `<span class="ct-echo"><span class="ct-prompt">contact&gt;</span> ${escapeHtml(val)}</span>`,
      );
      if (val === "contact --send") {
        state = "collecting";
        fieldIdx = 0;
        buffer = {};
        setPrompt(FIELDS[0].prompt);
        setFieldMaxlength(0);
      } else {
        print(`<span class="err">unknown: ${escapeHtml(val)}</span>`);
      }
    } else if (state === "collecting") {
      if (!val) return;
      print(
        `<span class="ct-echo"><span class="ct-prompt">${FIELDS[fieldIdx].prompt}</span> ${escapeHtml(val)}</span>`,
      );
      advance(val);
    }
  };

  body.addEventListener("pointerdown", onBodyPointer);
  input.addEventListener("keydown", onInputKeydown);
  setTimeout(() => input.focus(), 0);

  return () => {
    body.removeEventListener("pointerdown", onBodyPointer);
    input.removeEventListener("keydown", onInputKeydown);
  };
}
