"""Health check endpoint."""

import logging
from datetime import datetime, timezone

from fastapi import APIRouter

router = APIRouter(prefix="/api/health", tags=["health"])
logger = logging.getLogger("hugohdev.health")


@router.get("")
def get_health() -> dict:
    """Return API status and UTC timestamp."""
    logger.debug("GET /api/health")
    return {"status": "ok", "ts": datetime.now(timezone.utc).isoformat()}
