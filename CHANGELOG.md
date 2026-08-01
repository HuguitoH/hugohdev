# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-08-01

### Added
- **Keybindings as a real window** (`:k`): purple formula keycaps `[:] + [key] → …`
  grouped in Base+Learn / Apps / System / Workspace columns
- Found window (`:found`) art decrypts in with a glitch effect and stays written
- `window.hugoh()` + `window.sudo()` DevTools easter egg (renamed from `hugo()`)
- First production deploy: Docker runtime on Render, health check at `/api/health`

### Changed
- Version bumped to **1.0.0**
- `ALLOWED_ORIGINS` is now a comma-separated string with an `allowed_origins`
  property — pydantic-settings no longer tries to JSON-decode the env value
- `Dockerfile` CMD honors `$PORT` (Render), falling back to 8000

### Fixed
- Container startup crash: `SettingsError` parsing `ALLOWED_ORIGINS` from env

## [0.5.0] - 2026-07-31

### Added
- Terminal is a real shell: REPL, virtual filesystem (`web/data/fs.js`), command model
  in `web/data/commands.js`, `↑`/`↓` history browse
- **API Explorer** app with two tabs:
  - **API Center**: live dashboard (health status, latency sparkline, `/api/meta`
    metrics, content strip) with 15s self-chaining polling that pauses when hidden
  - **Consultas**: Postman-like console — method chip, live URL bar, key/value params,
    endpoint catalog drawer, copy-curl / copy-JSON, highlighted JSON response
- `GET /api/meta` runtime metrics endpoint (uptime, version, per-path/method counts)
- DevTools easter egg (`window.hugo()`, `window.sudo()`, `hugohdev:found` event)
- Window focus model, cascading window placement, workspace switching
- `TRUST_PROXY_HEADERS` setting — rate limit tracks real client IP behind a proxy
- ADRs 0011-0016 (API Explorer, `/api/meta`, easter egg, terminal shell, placement, console)
- Mermaid diagrams in README (architecture + boot FSM)

### Changed
- Version bumped to 0.5.0 and read from `pyproject.toml` (single source of truth)
- `api-tool.js` split into `api-common.js` / `api-center.js` / `api-console.js` + thin shell
- `/api/meta` counts paths by route template (`/api/projects/{project_id}`) — bounded map
- `Optional[X]` → `str | None` in route signatures
- Default toast hint corrected to `:` (was "space")
- `data/` docs clarify data loads at import time, not lifespan startup

### Fixed
- XSS: unescaped output in contact app and snapshot1 installer inputs
- DevTools interval replaced with a resize listener (no perpetual timer); storage access
  guarded for blocked `sessionStorage`
- Race in the API console: switching endpoints mid-request no longer paints stale responses
- Rate limiter storage reset between tests; added 429 test
- `projects/{id}` used `p.get("id")` instead of a hardcoded key
- Validation errors no longer leak internal `details` to the client
- Removed dead code: `lastFocused`, `.bsod-pct`, stale comments, internal-only `fs.js` exports

## [0.4.0] - 2026-07-18

### Changed
- Renamed `deps/` to `infra/` (cleaner naming)
- `ALLOWED_ORIGINS` now parsed as `list[str]` inside Settings class
- Contact form sender address configurable via `CONTACT_SENDER` env var
- Missing API key now returns 503 instead of 500
- Exception messages no longer leaked to client (generic error instead)

### Added
- `loadProfile()` in frontend — API-first, JSON fallback (single source of truth)
- `detectSystem()` shared utility — deduplicates browser/OS detection
- Error states for projects and experience windows
- Responsive CSS (mobile breakpoints at 700px)
- SVG favicon and OG meta tags
- Return type annotations on all route handlers
- Docstrings on all route handlers and modules
- `.editorconfig` for consistent formatting
- `CHANGELOG.md`

### Removed
- Dead models: `Project`, `Profile`, `Experience`, `ContactInfo` (never used by routes)
- Dead `EXPERIENCE` constant and `ASCII` export from `content.js`
- Dead `WindowManager` methods: `replaceWindow`, `wsOf`, `removeFromWorkspace`, `getWindowIdsInWorkspace`
- Dead `MODES` properties: `layout`, `input`, `leaderKey`
- Dead CSS: `.caret`, `@keyframes blink`, `--font-boot`
- `sys.path.insert` hack in test conftest
- Unused `import os` in tests

### Fixed
- `.dockerignore` no longer excludes `web/` and `data/` (Docker build was broken)
- `getBattery()` now has `.catch()` handler
- Contact form uses `async/await` consistently
- Hardcoded `#0a0a0e` backgrounds replaced with `var(--bg)`
- Tests use structural assertions instead of hardcoded values
- Mock setup extracted to shared fixture in contact tests

## [0.3.0] - 2026-07-15

### Added
- Docker support (Dockerfile, docker-compose.yml)
- Contact form with Resend integration
- Rate limiting (slowapi)
- Security: honeypot, header injection guard
- 24 tests passing
- Error states and responsive CSS for frontend

## [0.2.0] - 2026-06-28

### Added
- Web desktop with boot sequence, bootloader, workspaces
- Terminal app with neofetch
- Projects and experience windows
- API endpoints: health, projects, about, experience, contact

## [0.1.0] - 2026-05-20

### Added
- Initial project setup
- Data layer (projects.json, profile.json)
