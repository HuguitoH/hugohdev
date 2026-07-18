"""JSON data loader — single source of truth for portfolio data.

Loads projects, profile, and experience from data/ at import time.
"""

import json
import logging
from pathlib import Path
from typing import Any

logger = logging.getLogger("hugohdev.data")

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"


def _load(filename: str) -> Any:
    path = DATA_DIR / filename
    try:
        raw = path.read_text(encoding="utf-8")
        data = json.loads(raw)
        logger.info("Loaded %s (%d bytes)", path.name, len(raw))
        return data
    except FileNotFoundError:
        logger.error("Data file not found: %s", path)
        raise
    except json.JSONDecodeError as e:
        logger.error("Invalid JSON in %s: %s", path, e)
        raise


projects: list[dict] = _load("projects.json")
profile: dict = _load("profile.json")
experience: dict = _load("experience.json")
