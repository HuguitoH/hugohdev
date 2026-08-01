# hugohdev

A personal portfolio built as a small Linux-style operating system: boot it, unlock it,
and explore the desktop. Two doors to the same content — a web front door anyone can use,
and a real `ssh hugo.dev` TUI for engineers.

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

## Layout

| Path    | What it is                                                          | Status   |
| ------- | ------------------------------------------------------------------- | -------- |
| `web/`  | The desktop front door. Boot → login → desktop, folders, apps.      | live     |
| `api/`  | FastAPI service. Endpoints, OpenAPI at `/docs`, rate limiting.      | live     |
| `tui/`  | Go + Wish + Bubble Tea. The real `ssh hugo.dev` terminal.           | planned  |
| `data/` | Projects, profile, experience. The single source of truth.          | done     |
| `docs/` | Architecture decisions (ADRs).                                      | —        |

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

## Roadmap / Next

- **`ssh hugo.dev`** — the TUI is the next interaction: a real SSH server (Go + Wish + Bubble
  Tea) serving the same data through the API ([`tui/`](tui/README.md)).
- **Whiteboard** — a drawing app (canvas) inside the desktop.

## Prerequisites

- Python 3.12+
- [uv](https://docs.astral.sh/uv/) (recommended)
- Docker (optional, for containerized deployment)

## Quick start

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

> Tip: add `--reload-include "*.json"` if you edit `data/` while the dev server runs —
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

## License

[MIT](LICENSE)
