"""Projects endpoint — list and filter projects."""

import logging
from typing import Optional

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from infra import data

router = APIRouter(prefix="/api/projects", tags=["projects"])
logger = logging.getLogger("hugohdev.projects")


@router.get("")
def list_projects(
    kind: Optional[str] = Query(None, description="Filter by kind (research, flagship, systems, game, ml)"),
    status: Optional[str] = Query(None, description="Filter by status (done, wip)"),
    tags: Optional[str] = Query(None, description="Filter by tags, comma-separated"),
    search: Optional[str] = Query(None, description="Search in name, hook, what, tags"),
) -> list[dict]:
    """List projects with optional filters for kind, status, tags, and full-text search."""
    logger.info("GET /api/projects kind=%s status=%s tags=%s search=%s", kind, status, tags, search)
    results = data.projects

    if kind:
        results = [p for p in results if p.get("kind") == kind]
    if status:
        results = [p for p in results if p.get("status") == status]
    if tags:
        tag_list = [t.strip() for t in tags.split(",")]
        results = [
            p for p in results
            if any(t in p.get("tags", []) for t in tag_list)
        ]
    if search:
        search_term = search.lower()
        results = [
            p for p in results
            if search_term in p.get("name", "").lower()
            or search_term in p.get("hook", "").lower()
            or search_term in p.get("what", "").lower()
            or any(search_term in t.lower() for t in p.get("tags", []))
        ]

    return results


@router.get("/{project_id}")
def get_project(project_id: int) -> dict:
    """Get a single project by its integer ID."""
    logger.info("GET /api/projects/%d", project_id)
    for p in data.projects:
        if p["id"] == project_id:
            return p
    return JSONResponse(status_code=404, content={"error": "Project not found"})
