# hugohdev

![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-teal?logo=fastapi&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)
[![CI](https://github.com/HuguitoH/hugohdev/actions/workflows/ci.yml/badge.svg)](https://github.com/HuguitoH/hugohdev/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/Live-hugohhm.dev-FF4B4B)](https://hugohhm.dev)

A personal portfolio built as a small Linux-style operating system: boot it, unlock it,
and explore the desktop. Vanilla JS frontend, no build step, and a FastAPI backend that
powers it — served from a single container.

**100–150ms TTFB · 35 pytest tests · 1.9MB → 174KB wallpaper · zero-build vanilla JS**
Boot → login → desktop, with a real terminal, an API explorer, and easter eggs in the DevTools.

---

## Live

**[https://hugohhm.dev](https://hugohhm.dev/)** — the web desktop, served by the API.

One source of truth, two presentations: a browser desktop anyone can use, and a real
`ssh hugo.dev` TUI for engineers (planned).

---

## Architecture: one source, three projections

Project and profile data live in **one** place (`data/`). The **API** serves it. The
**web** desktop and the **SSH TUI** are two independent presentations that both read the
same API — no data is authored twice.

```mermaid
graph TD
    subgraph src[data/ — authored once]
        PJ[projects.json]
        PF[profile.json]
        EX[experience.json]
    end
    PJ --> API[FastAPI]
    PF --> API
    EX --> API
    API -->|serves /api/* + static web/| WEB[web — browser desktop]
    API -->|serves /api/*| TUI[tui — ssh hugo.dev]
    WEB -->|api explorer · terminal| API
```

### Boot flow

The boot sequence is a finite state machine with a skip hatch available from any state
([ADR-0003](docs/architecture.md)):

```mermaid
stateDiagram-v2
    [*] --> bootloader
    bootloader --> boot: auto-boot · enter
    boot --> desktop: unlock
    boot --> bootloader: back
    desktop --> bootloader: b
    desktop --> [*]
```

---

## What's inside (the desktop)

- **Boot modes** — five bootloader entries: `ez` (systemd-style boot → desktop), `s1`/`s2`/`s3`
  (installer/setup vignettes, `s3` auto-advances) and `win` (a blue-screen homage). Everything
  skips with reduced-motion.
- **Real terminal** — a zsh-like REPL with a virtual filesystem (folders + apps, project names
  sourced from `data/`), `↑`/`↓` history, and the same command model as the leader-key menu.
- **API Explorer** — two tabs: **API Center** (live status, latency sparkline, `/api/meta`
  metrics) and **Consultas** (a Postman-like console; live GETs with demo fallback, POST
  `/api/contact` is demo-only).
- **Easter egg** — open the DevTools and a `~/.secret` window appears. Try `hugo()` and
  `sudo()` in the console.

---

## Project Structure

```
hugohdev/
├── api/                          # FastAPI service
│   ├── main.py                   # Composition root: app, middleware, lifespan, static mount
│   ├── infra/
│   │   ├── config.py             # pydantic-settings: env vars, typed config, rate limiter
│   │   ├── data.py               # JSON data loading at import time
│   │   └── gzip_middleware.py    # GZip with binary-media exclusion
│   ├── models/contact.py         # Validated ContactPayload
│   ├── routes/                   # projects, about, experience, contact, health, meta
│   └── tests/                    # 35 pytest tests
├── web/                          # The desktop — vanilla JS, zero build
│   ├── boot/                     # bootloader FSM + snapshots
│   ├── core/                     # fsm, workspace, screens, modes, devtools
│   ├── data/                     # fs, commands, api-endpoints, content
│   └── desktop/                  # window manager, terminal, apps
├── data/                         # Single source of truth (JSON)
├── tui/                          # Go + Wish + Bubble Tea SSH terminal (planned)
├── docs/                         # Architecture decisions (ADRs)
└── Dockerfile                    # Serves API + web from one container
```

### Why this structure?

**`api/` and `web/` are decoupled by contract** — the frontend talks to `/api/*`, never
to files. Swap the presentation (TUI) or the backend and the other side doesn't care.

**`data/` is authored once** — projects, profile and experience are plain JSON. No data
is duplicated between web, API and TUI.

**`tests/`** — 35 unit/integration tests via `TestClient`, including rate limiting
(429s), CORS, gzip exclusion of binary media, and a no-recipient contact guard.

---

## Highlights

Performance wins that went into production (see [CHANGELOG.md](CHANGELOG.md)):

| Change                                  | Before            | After              |
| --------------------------------------- | ----------------- | ------------------ |
| Desktop wallpaper (3840×2160 → 1920×1080) | 1,033,920 B       | **178,556 B** (83%) |
| gzip on text responses (HTML/CSS/JS/JSON) | ~2s TTFB          | **100–150ms TTFB**  |
| Cache-Control on static assets           | re-fetched each hit | `max-age=3600`      |
| gzip excludes binary media               | CPU wasted compressing images | skipped          |

Warm latency dropped from ~2s to **100–150ms** on the free Render tier. The wallpaper
compression alone cut the biggest payload by 83% — no CPU spent gzipping images that
don't compress anyway.

---

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/meta` | GET | Runtime metrics (version, uptime, request counts) |
| `/api/projects` | GET | List projects (filterable) |
| `/api/projects/:id` | GET | Single project |
| `/api/about` | GET | Profile info |
| `/api/experience` | GET | Work experience |
| `/api/contact` | GET | Contact info |
| `/api/contact` | POST | Send message (rate-limited) |

Full API documentation at `/docs` (Swagger UI) when the server is running.

See [`api/README.md`](api/README.md) for detailed API docs.

---

## Stack

- Python 3.12 + FastAPI + uvicorn
- pydantic / pydantic-settings — typed, env-aware config
- slowapi — rate limiting on `POST /api/contact`
- resend — transactional email for the contact form
- Vanilla JS + CSS — zero build step
- Docker — one container serves API + static web
- pytest + httpx — 35 tests

---

## Run Locally

### Web only (no API)

Serve the repo root over HTTP — ES modules and the `data/` fallback don't work from `file://`:

```bash
python -m http.server 8080
```

Open `http://localhost:8080/web/`. The desktop reads `data/` directly as fallback.

### Full stack (API + web)

```bash
cd api
uv sync                        # install deps (or: python -m venv .venv && .venv/bin/activate && uv pip install -e .)
cp .env.example .env           # edit with your Resend API key
uvicorn main:app --host 0.0.0.0 --port 8000
```

> [!TIP]
> Add `--reload-include "*.json"` if you edit `data/` while the dev server runs —
> by default `--reload` only watches `.py` files, and `data/` is loaded once at import time.

Open `http://localhost:8000` — the API serves both the endpoints and the web desktop.

### Docker

```bash
docker compose up --build
```

### Tests

```bash
cd api && pytest tests/ -v
```

---

## Roadmap / Next

- **`ssh hugo.dev`** — the TUI is the next interaction: a real SSH server (Go + Wish + Bubble
  Tea) serving the same data through the API ([`tui/`](tui/README.md)).
- **Whiteboard** — a drawing app (canvas) inside the desktop.

---

## Known Limitations

> [!WARNING]
> `POST /api/contact` is demo-only in the API Explorer — the portfolio never emails itself.
> The real endpoint works only when `RESEND_API_KEY` and `CONTACT_TO` are set.

> [!WARNING]
> Deployed on the Render **free tier**: the instance spins down after 15 minutes idle,
> so the first visit after inactivity waits for a cold start (~1 min). Warm traffic is
> fast (100–150ms TTFB).

- Contact rate limit is per client IP; behind a proxy set `TRUST_PROXY_HEADERS=true`
- Boot is reduced-motion friendly, but the desktop itself is desktop-first (not a mobile PWA)
- The SSH TUI exists as a spec ([`tui/README.md`](tui/README.md)) — not yet implemented

---

## Key decisions

- **Linux/Omarchy idiom**, not a Windows or Mac clone — authentic, differentiated.
- **Boot is a finite state machine** (`bootloader → boot → desktop`) that auto-boots after a
  countdown and honours `prefers-reduced-motion`.
- **Desktop is a legible layer** — folders for data, app icons for tools, auto-opening About —
  with keyboard shortcuts as a power-user flavour on top.
- **Projects organised by area, tagged by flag, ranked by depth of treatment.** Everything
  present; attention directed. Nothing faked.
- **Web is vanilla + zero-build for now**; a bundler (Vite) and components arrive when the
  window manager earns them.
- **API Explorer is demo-first** — live GETs with graceful fallback to expected responses;
  POST `/api/contact` is demo-only so the portfolio never emails itself.
- **pydantic-settings** for API config, **lifespan** for startup/shutdown, **slowapi** for
  rate limiting.

---

## License

[MIT](LICENSE)
