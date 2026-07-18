# Changelog

All notable changes to this project will be documented in this file.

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
