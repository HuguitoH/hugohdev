# hugohdev

A personal portfolio built as a small Linux-style operating system: boot it, unlock it,
and explore the desktop. Two doors to the same content — a web front door anyone can use,
and a real `ssh hugo.dev` TUI for engineers.

## Architecture: one source, three projections

Project and profile data live in **one** place (`data/`). The **API** serves it. The
**web** desktop and the **SSH TUI** are two independent presentations that both read the
same API — no data is authored twice.

```
web (browser desktop) ─┐
                        ├─► API (FastAPI) ─► data (single source of truth)
ssh TUI (Go / Wish) ───┘
```

## Layout

| Path    | What it is                                                          | Status   |
| ------- | ------------------------------------------------------------------- | -------- |
| `web/`  | The desktop front door. Boot → login → desktop, folders, apps.      | building |
| `api/`  | FastAPI service. Endpoints, OpenAPI at `/docs`, rate limiting.      | building |
| `tui/`  | Go + Wish + Bubble Tea. The real `ssh hugo.dev` terminal.           | planned  |
| `data/` | Projects, profile, experience. The single source of truth.          | done     |
| `docs/` | Architecture decisions (ADRs).                                      | —        |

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
> by default `--reload` only watches `.py` files, and `data/` is loaded once at startup.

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
- **pydantic-settings** for API config, **lifespan** for startup/shutdown, **slowapi** for
  rate limiting.

## License

[MIT](LICENSE)
