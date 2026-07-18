"""Experience endpoint — serves work experience data."""

import logging

from fastapi import APIRouter

from infra import data

router = APIRouter(prefix="/api/experience", tags=["experience"])
logger = logging.getLogger("hugohdev.experience")


@router.get("")
def get_experience() -> dict:
    """Return work experience (company, role, achievements, stack)."""
    logger.info("GET /api/experience")
    return data.experience
