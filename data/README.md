# data/

Single source of truth for all portfolio content. The API loads these files at import
time and serves them over HTTP. The web frontend fetches from the API (with bundled JSON
fallback for offline mode).

## Schema

### projects.json

Array of project objects:

```json
{
  "id": 1,
  "name": "project-name",
  "kind": "research | flagship | systems | game | ml",
  "status": "done | wip",
  "tags": ["backend", "security"],
  "hook": "One-line pitch",
  "what": "Longer description",
  "highlights": ["Achievement 1", "Achievement 2"],
  "stack": ["Python", "FastAPI"],
  "links": {
    "repo": "https://github.com/...",
    "demo": "https://..."
  }
}
```

Notes:
- `tags`: keep to **2** — the web project list shows the first two.
- `links` keys are free-form; the UI maps known keys to icons (`repo`, `demo`,
  `analysis`) and any other key renders with a generic link icon.

### profile.json

```json
{
  "name": "Hugo",
  "location": "Madrid, ES",
  "bio": "backend engineer & full-stack in progress",
  "email": "hugohdeveloper@gmail.com",
  "links": {
    "github": "https://github.com/HuguitoH",
    "linkedin": "https://www.linkedin.com/in/hugoh-developer/"
  },
  "education": ["HND in Software Engineering..."],
  "philosophy": "Ask impossible questions. Build improbable things.",
  "intro": "Hey, I'm Hugo — a software engineering student...",
  "howIWork": "I learn things the hard way...",
  "aboutPhilosophy": "I ask questions that have no business being asked..."
}
```

### experience.json

```json
{
  "company": "Viewnext / IBM",
  "role": "SIEM Engineer @ SOC",
  "date": "7 months",
  "type": "Internship",
  "paragraphs": ["..."],
  "achievements": [{ "n": 1, "title": "...", "desc": "..." }],
  "incident": "...",
  "stack": { "then": ["Python"], "now": ["Go", "Docker"] }
}
```

## Adding a project

1. Append a new object to `projects.json` with the next sequential `id`
2. Restart the API (or run uvicorn with `--reload-include "*.json"`) — data is loaded at
   import time, not per request (see ADR-0018)
3. The web frontend picks it up on next page load
