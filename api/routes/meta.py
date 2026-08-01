"""Meta endpoint — real runtime metrics (uptime, request counters)."""

import logging
import time

from fastapi import APIRouter, Request
from pydantic import BaseModel

router = APIRouter(prefix="/api/meta", tags=["meta"])
logger = logging.getLogger("hugohdev.meta")


class RequestsStats(BaseModel):
    total: int
    by_path: dict[str, int]
    by_method: dict[str, int]


class MetaResponse(BaseModel):
    status: str
    version: str
    uptime_s: float | None
    started_at: str | None
    requests: RequestsStats


@router.get("", response_model=MetaResponse)
def get_meta(request: Request) -> MetaResponse:
    """Return runtime metrics: version, uptime, and per-path/method request counts."""
    started_at = getattr(request.app.state, "started_at", None)
    stats = getattr(request.app.state, "request_stats", {})
    logger.debug("GET /api/meta")
    return MetaResponse(
        status="ok",
        version=request.app.version,
        uptime_s=round(time.monotonic() - started_at, 1) if started_at is not None else None,
        started_at=getattr(request.app.state, "started_at_iso", None),
        requests=RequestsStats(
            total=stats.get("total", 0),
            by_path=dict(stats.get("by_path", {})),
            by_method=dict(stats.get("by_method", {})),
        ),
    )
