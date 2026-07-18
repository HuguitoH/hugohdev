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
