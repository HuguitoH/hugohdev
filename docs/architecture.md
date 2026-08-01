# Architecture decision records

> Every ADR records the **context** (why this exists), the **decision** (what was chosen over
> the alternatives), and the **consequences** (what it trades). Read them to understand *why
> the code looks the way it does* — including choices that were rejected or changed along the way.

## Index

| ADR | Decision |
|-----|----------|
| [ADR-0001](#adr-0001-linux-style-os-not-a-windowsmac-clone) | Linux/Omarchy idiom, not a Windows/Mac clone |
| [ADR-0002](#adr-0002-two-doors-one-source) | Two doors, one source |
| [ADR-0003](#adr-0003-boot-as-finite-state-machine) | Boot as finite state machine |
| [ADR-0004](#adr-0004-legible-layer-first-tiling-as-flavour) | Legible layer first, tiling as flavour |
| [ADR-0005](#adr-0005-content-model--area--flags--treatment) | Content model — area + flags + treatment |
| [ADR-0006](#adr-0006-design-tokens-as-css-variables) | Design tokens as CSS variables |
| [ADR-0007](#adr-0007-vanilla--zero-build-until-earned) | Vanilla + zero-build until earned |
| [ADR-0008](#adr-0008-api-serves-static-files--one-container) | API serves static files — one container |
| [ADR-0009](#adr-0009-pydantic-settings-for-config) | pydantic-settings for config |
| [ADR-0010](#adr-0010-contact-form-security-model) | Contact form security model |
| [ADR-0011](#adr-0011-api-explorer--demo-first-post-demo-only) | API Explorer — demo-first, POST demo-only |
| [ADR-0012](#adr-0012-real-time-metrics-via-apimeta) | Real-time metrics via /api/meta |
| [ADR-0013](#adr-0013-devtools-easter-egg--live-viewport-detection) | DevTools easter egg — live viewport detection |
| [ADR-0014](#adr-0014-terminal-as-a-real-shell-repl--virtual-fs) | Terminal as a real shell (REPL + virtual FS) |
| [ADR-0015](#adr-0015-window-placement-cascade--focus-model) | Window placement cascade + focus model |
| [ADR-0016](#adr-0016-postman-style-console-with-keyvalue-params) | Postman-style console with key/value params |
| [ADR-0017](#adr-0017-boot-modes--snapshot-sequence) | Boot modes — snapshot sequence |
| [ADR-0018](#adr-0018-caching-strategy--in-memory--etag) | Caching strategy — in-memory + ETag |
| [ADR-0019](#adr-0019-tooling--uv-scoped-to-api) | Tooling — uv scoped to api |

---

# ADR-0001: Linux-style OS, not a Windows/Mac clone

**Status:** Accepted

## Context

Browser OS-clones are saturated. A riced Linux desktop reads "real systems person" and
differentiates from the typical portfolio.

## Decision

Build the portfolio as a Linux-style operating system with bootloader, boot sequence,
desktop, and terminal.

## Consequences

- Authentic to the represented identity (homelab, Docker, terminal)
- Differentiated from Windows/Mac browser clones
- More complex to build but higher signal for engineering roles

---

# ADR-0002: Two doors, one source

**Status:** Accepted

## Context

Need to serve both a recruiter-friendly web interface and an engineer-facing terminal.

## Decision

Web desktop (accessible to everyone) and SSH TUI (proof for engineers) are two
projections of the same API + data. The web proves taste; the SSH proves backend.

## Consequences

- A frontend physically cannot fake a running Go server answering `ssh hugo.dev`
- Single API serves both presentations
- Data is authored once in `data/`

---

# ADR-0003: Boot as finite state machine

**Status:** Accepted

## Context

Boot sequence needs to be skippable from any state without impossible state combinations.

## Decision

Model boot as a transition table: `bootloader → boot → desktop`, with `skip` available
from every state. Implemented as a minimal FSM in `web/core/fsm.js`.

## Consequences

- Impossible states are eliminated by construction
- Skip hatch is structural, not a hack
- Easy to add new states (e.g., installer, recovery)

---

# ADR-0004: Legible layer first, tiling as flavour

**Status:** Accepted

## Context

Recruiters should never need to learn keyboard shortcuts to find the CV. Engineers who
press Super+K should be rewarded.

## Decision

Primary navigation is universally legible (folders, dock, auto-opening About). Workspaces
and keyboard shortcuts are a power-user layer on top.

## Consequences

- Zero learning curve for casual visitors
- Power users get vim-like keybindings and workspaces
- Two audiences served without compromise

---

# ADR-0005: Content model — area + flags + treatment

**Status:** Accepted

## Context

Projects need to be organized without duplication across categories.

## Decision

Each project has ONE canonical area (its folder) and MANY flags (filter tags). Treatment
depth (case-study vs card vs WIP) is independent of area.

## Consequences

- Nothing duplicated across folders
- Everything present, attention directed, nothing faked

---

# ADR-0006: Design tokens as CSS variables

**Status:** Accepted

## Context

Theme consistency across all components.

## Decision

Colour, type, spacing, motion live once as CSS custom properties in `:root`. Re-theming
is one file change.

## Consequences

- Single source of truth for visual design
- Easy to retheme (e.g., light mode)
- Components are decoupled from specific values

---

# ADR-0007: Vanilla + zero-build until earned

**Status:** Accepted

## Context

Premature abstraction is worse than no abstraction.

## Decision

Plain HTML/CSS/JS now. A bundler (Vite) and components arrive when the window manager
becomes genuinely stateful.

## Consequences

- Zero build step, instant iteration
- No node_modules until genuinely needed
- Complexity added when earned, not before

---

# ADR-0008: API serves static files — one container

**Status:** Accepted

## Context

Portfolio needs simple deployment, not microservice complexity.

## Decision

FastAPI mounts `web/` as static files at `/`. Single Docker container serves both API
(`/api/*`) and web desktop (`/`).

## Consequences

- One deploy unit, one container
- Trade-off: web and API share deployment (acceptable for portfolio)
- No separate CDN or static hosting needed

---

# ADR-0009: pydantic-settings for config

**Status:** Accepted

## Context

`os.getenv()` is fragile — no validation, no type safety.

## Decision

Typed `Settings` class via pydantic-settings validates env vars at startup, fails fast
if required vars are missing.

## Consequences

- IDE completion for config keys
- Validation at startup, not at first use
- Professional standard for FastAPI

---

# ADR-0010: Contact form security model

**Status:** Accepted

## Context

Public contact form needs protection against spam, abuse, and injection attacks
without requiring authentication.

## Decision

Three-layer defense:
1. **Honeypot field** (`website`) — bots fill hidden fields, submissions silently discarded
2. **Rate limiting** — slowapi, 5 requests per 5 minutes per IP
3. **Header injection guard** — `re.sub(r'[\r\n]', '', name)` prevents email header injection

Raw exception messages are never sent to the client (generic "Failed to send message"
instead). The Resend API key is validated at startup with a warning if missing.

## Consequences

- No CAPTCHA needed (honeypot is invisible to humans)
- Rate limit protects against abuse
- Header injection prevented at the sanitization layer
- Client never sees internal error details

---

# ADR-0011: API Explorer — demo-first, POST demo-only

**Status:** Accepted

## Context

The portfolio needs to show the API working, but a public console that fires live POST
requests would spam the owner's inbox and burn the Resend quota.

## Decision

Two tabs inside the API Explorer app:

1. **API Center** — live dashboard (health status, latency sparkline, `/api/meta` metrics).
2. **Consultas** — a Postman-like console. GETs run live on demand and fall back to a
   bundled demo response when the backend is unreachable; `POST /api/contact` is
   **demo-only** (the play button is disabled and only the copy-curl action reflects the
   method).

## Consequences

- The explorer proves the API without ever sending a real email
- Demo fallback keeps the UI usable offline or while the backend is down
- Endpoints are declared once in `web/data/api-endpoints.js` and shared by the catalog
  and the console

---

# ADR-0012: Real-time metrics via /api/meta

**Status:** Accepted

## Context

The API Center needs live uptime and request counts without adding a metrics server.

## Decision

A lightweight middleware in `main.py` counts every `/api/*` request (total, by method,
by path) into `app.state.request_stats`; `GET /api/meta` exposes them. Paths are counted
by **route template** (resolved from the matched route after routing), so
`/api/projects/3` counts as `/api/projects/{project_id}` and the map stays bounded.

## Consequences

- No external metrics dependency; counts reset on restart by design
- Per-path map cannot grow unbounded with dynamic IDs
- An in-flight request is not counted against itself (counts complete requests only)

---

# ADR-0013: DevTools easter egg — live viewport detection

**Status:** Accepted

## Context

A console easter egg (`window.hugo()`, `window.sudo()`, ASCII banner) should reward
curious developers without re-firing on every page load or breaking the boot if storage
is blocked. It must also *not* appear on a plain refresh when the panel is closed —
persisting a "found" flag in `sessionStorage` (which survives refreshes) caused the
`~/.secret` window to open with DevTools closed.

## Decision

`web/core/devtools.js` logs the banner on load and registers the helpers. Detection of an
open dev panel uses a `resize` listener (docked DevTools narrows the viewport) instead of
a long-lived `setInterval`. `isDevtoolsOpen()` is the single source of truth and is
re-checked live when the desktop mounts, so the window only appears when the panel is
actually open. No storage is involved: a module-level `wasOpen` flag fires the
`hugohdev:found` event on the closed→open transition only.

## Consequences

- No perpetual timer running in the background
- No storage dependency — privacy modes can't break the boot
- Hard refresh with DevTools closed shows nothing; the window appears only while the
  panel is open (docked to the side). Bottom-docked or undocked DevTools is not detected
  — a deliberate trade-off to avoid false positives

---

# ADR-0014: Terminal as a real shell (REPL + virtual FS)

**Status:** Accepted

## Context

A terminal that only prints neofetch is a mock. Engineers expect a usable shell.

## Decision

The terminal is a real REPL with a virtual filesystem (`web/data/fs.js`: directories and
entries that mirror the desktop folders, project names sourced from `data/` via the API).
Commands live in `web/data/commands.js` (groups, usage, examples, `run(ctx, args)`), and
`history()` feeds the `↑`/`↓` browse — the same command model powers the leader-key menu.

## Consequences

- Terminal behavior is testable and data-driven, not hardcoded
- Projects stay authored once and appear in the FS automatically
- The command contract is shared with the desktop keybindings

---

# ADR-0015: Window placement cascade + focus model

**Status:** Accepted

## Context

Multiple windows need deterministic placement and a clear, scriptable focus.

## Decision

Windows open with a cascading offset so new windows are always visible, and focus is a
single explicit model in the window manager (`focus(id)`, `focusNext()`,
`closeFocused()`) that drives z-index and the `focused` class. Workspaces switch focus to
windows visible in the target workspace.

## Consequences

- New windows never spawn hidden behind existing ones
- Keybindings (`:w`, cycling) are built on one focus primitive
- Workspace switching and focus stay consistent

---

# ADR-0016: Postman-style console with key/value params

**Status:** Accepted

## Context

Endpoints with query params (`?kind=research`, `?search=…`) need to be exercised from
the UI, but a full form per endpoint does not scale.

## Decision

The Consultas tab renders a key/value param table that edits a **live URL bar** in real
time. The endpoint catalog lives in a collapsible drawer; selecting an entry resets the
console and closes the drawer. A hidden table signals "no params" for endpoints that
declare none.

## Consequences

- Any endpoint is exercisable with arbitrary params without new UI per endpoint
- The URL bar is always a truthful preview of the request
- Switching endpoints mid-request cancels stale responses (race-guarded)

---

# ADR-0017: Boot modes — snapshot sequence

**Status:** Accepted

## Context

The bootloader offers five entries (`ez`, `s1`, `s2`, `s3`, `win`) but not all of them reach
the desktop. `MODES` in the desktop only defines two configs, so a mode that advances without
one would crash `MODES[mode]` at runtime.

## Decision

The bootloader sets `session.mode`; the desktop resolves its config defensively with
`MODES[mode] ?? MODES.ez` (ADR-0003, fallback = the normal boot). `ez` and `s3` reach the
desktop (`s3` auto-advances after its sequence); `s1`, `s2` and `win` are self-contained
vignettes that return to the bootloader.

## Consequences

- Adding a new boot mode needs a config entry — and if one is forgotten, the desktop still
  boots instead of throwing
- The `session.mode` context carries over from boot to desktop as a single source of truth
- Vignettes stay isolated: they never share desktop state

---

# ADR-0018: Caching strategy — in-memory + ETag

**Status:** Accepted

## Context

A portfolio should feel instant without adding infrastructure it does not need yet.

## Decision

Three layers, no external cache:

1. **Frontend loaders** cache API responses at module level per page load (each dataset is
   fetched once, never per render).
2. **API** keeps data in memory at import time (a single file read, then O(1) lookups).
3. **Static files** are served with ETag/Last-Modified so browsers revalidate instead of
   refetching.

`/api/meta` is live telemetry and is sent `Cache-Control: no-store` so it is never reused.
No Redis, CDN or Service Worker layer.

## Consequences

- Zero extra moving parts and no cold-cache surprise on first paint
- Data edits in `data/` need a restart (or `uv run uvicorn --reload-include "*.json"`)
- When traffic or edit frequency justifies it, a cache layer can be added without touching
  the data model

---

# ADR-0019: Tooling — uv scoped to api

**Status:** Accepted

## Context

Three language surfaces: the Python API, the vanilla web frontend, and (roadmap) a Go TUI.
Only one of them needs a package manager today.

## Decision

- `api/` is the only Python surface → `pyproject.toml` + `uv.lock` live there, and `uv` is
  the single tool to run/test/lint it.
- The web layer is zero-build vanilla JS/CSS: no `package.json`, no bundler (ADR-0007).
- The TUI will carry its own `go.mod` (Go + Wish + Bubble Tea).
- Known HTTP quirk: FastAPI `GET` routes answer `HEAD` with `404` (no implicit `HEAD`
  handler), so health checks use `GET /api/health`.

## Consequences

- Tooling maps 1:1 to each language surface; no root-level package manager to keep in sync
- A future Python-only repo (e.g. a dedicated API service) would justify a uv workspace
- Anyone touching the TUI never needs a Python environment, and vice versa
