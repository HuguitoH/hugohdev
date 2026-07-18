"""About endpoint — serves the profile data."""

import logging

from fastapi import APIRouter

from infra import data

router = APIRouter(prefix="/api/about", tags=["about"])
logger = logging.getLogger("hugohdev.about")


@router.get("")
def get_about() -> dict:
    """Return the full profile (name, bio, education, philosophy, links)."""
    logger.info("GET /api/about")
    return data.profile
