# hugohdev API

FastAPI backend serving the hugohdev portfolio data. Powers both the web desktop and the future SSH TUI.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Liveness check (status + timestamp) |
| `GET` | `/api/meta` | Runtime metrics (version, uptime, per-path/method request counts) |
| `GET` | `/api/projects` | List all projects (supports `?kind`, `?status`, `?tags`, `?search`) |
| `GET` | `/api/projects/:id` | Get a project by numeric ID |
| `GET` | `/api/about` | Profile info (name, bio, education, links) |
| `GET` | `/api/experience` | Work experience data |
| `GET` | `/api/contact` | Contact info (email, social links) |
| `POST` | `/api/contact` | Send a contact message (rate-limited, honeypot-protected) |

### Query parameters (`GET /api/projects`)

| Param | Type | Example | Description |
|-------|------|---------|-------------|
| `kind` | string | `?kind=research` | Filter by kind (research, flagship, systems, game, ml) |
| `status` | string | `?status=done` | Filter by status (done, wip) |
| `tags` | string | `?tags=security,ai` | Filter by tags (comma-separated) |
| `search` | string | `?search=quantum` | Full-text search in name, hook, what, tags |

## Setup

### Prerequisites

- Python 3.12+
- [uv](https://docs.astral.sh/uv/) (recommended) or pip

### Install

```bash
cd api
python -m venv .venv
source .venv/bin/activate
pip install -e .
pip install pytest httpx  # dev dependencies
```

### Configure

```bash
cp .env.example .env
# Edit .env with your values
```

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `RESEND_API_KEY` | Yes (for contact) | — | Resend API key for sending emails |
| `CONTACT_TO` | No | `hugohdeveloper@gmail.com` | Email address to receive contact messages |
| `CONTACT_SENDER` | No | `hugohdev contact <onboarding@resend.dev>` | Sender identity for outgoing emails |
| `ALLOWED_ORIGINS` | No | `http://localhost:8080,http://localhost:3000` | Comma-separated CORS origins |
| `TRUST_PROXY_HEADERS` | No | `false` | Read `X-Forwarded-For` for rate limiting (set `true` only behind a trusted proxy) |

### Run

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

OpenAPI docs available at `http://localhost:8000/docs`.

## Tests

```bash
pytest tests/ -v
```

## Docker

```bash
# From project root
docker compose up --build
```

## Architecture

```
api/
├── main.py              # Composition root: app, middleware, lifespan, static mount
├── infra/
│   ├── config.py        # pydantic-settings: env vars, typed config, rate limiter
│   └── data.py          # JSON data loading at import time
├── models/
│   └── contact.py       # ContactPayload (validated), ContactResponse
├── routes/
│   ├── projects.py      # GET /api/projects, GET /api/projects/:id
│   ├── about.py         # GET /api/about
│   ├── experience.py    # GET /api/experience
│   ├── contact.py       # GET + POST /api/contact
│   ├── health.py        # GET /api/health
│   └── meta.py          # GET /api/meta (runtime metrics)
└── tests/               # pytest + httpx
```

### Design decisions

- **pydantic-settings** for config: typed, validated, env-aware. No raw `os.getenv()`.
- **Lifespan context manager** for startup/shutdown hooks (graceful, not module-level side effects).
- **Version in one place**: read from `pyproject.toml` at import (source of truth).
- **Rate limiting** via slowapi on `POST /api/contact` (5 requests per 5 minutes per IP).
  Behind a trusted proxy, set `TRUST_PROXY_HEADERS=true` so the limit tracks the real client IP.
- **Honeypot field** (`website`) silently discards bot submissions.
- **Header injection guard**: CR/LF stripped from name/subject before email send.
- **Data loaded at import time** from `data/` directory (single source of truth shared with web and TUI).
- **`/api/meta` `by_path`** counts requests by route template (e.g. `/api/projects/3` counts as
  `/api/projects/{project_id}`), so the map stays bounded.
- **`/api/meta`** has a typed `response_model` (navigable schema in Swagger) and is served
  `Cache-Control: no-store` — it is live telemetry, never reused.
- **HEAD quirk**: FastAPI `GET` routes answer `HEAD` with `404` (no implicit handler). Use
  `GET /api/health` for health checks, not HEAD.
