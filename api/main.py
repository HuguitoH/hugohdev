"""hugohdev-api — FastAPI composition root.

Assembles routes, middleware, CORS, rate limiting, and static file serving.
"""

import logging
import time
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from tomllib import load as load_toml

import resend
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from slowapi.errors import RateLimitExceeded
from starlette.middleware.gzip import GZipMiddleware

from infra.config import get_settings, limiter
from routes import about, contact, experience, health, meta, projects

logger = logging.getLogger("hugohdev")

settings = get_settings()


def _app_version() -> str:
    """Single source of truth for the version lives in pyproject.toml."""
    pyproject = Path(__file__).resolve().parent / "pyproject.toml"
    with pyproject.open("rb") as f:
        return load_toml(f)["project"]["version"]


# LIFESPAN


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    if settings.RESEND_API_KEY:
        resend.api_key = settings.RESEND_API_KEY
        logger.info("Resend API key loaded")
    else:
        logger.warning("RESEND_API_KEY not set — contact form will not work")

    app.state.started_at = time.monotonic()
    app.state.started_at_iso = datetime.now(timezone.utc).isoformat()
    app.state.request_stats = {"total": 0, "by_path": {}, "by_method": {}}

    logger.info("hugohdev-api started (CORS: %s)", settings.allowed_origins)
    yield
    logger.info("hugohdev-api shutting down")


# LOGGING
logging.basicConfig(
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
    level=logging.INFO,
)

# APP
app = FastAPI(title="hugohdev-api", version=_app_version(), lifespan=lifespan)

app.state.limiter = limiter


# GLOBAL ERROR HANDLERS


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"error": "Too many requests. Try again later."},
    )


@app.exception_handler(404)
async def not_found(request: Request, exc):
    return JSONResponse(status_code=404, content={"error": "Not found"})


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    logger.info(
        "Validation failed for %s %s: %s",
        request.method,
        request.url.path,
        exc.errors(),
    )
    return JSONResponse(status_code=422, content={"error": "Validation failed"})


@app.exception_handler(Exception)
async def unhandled_exception(request: Request, exc: Exception):
    logger.error("Unhandled exception: %s", exc, exc_info=True)
    return JSONResponse(status_code=500, content={"error": "Internal server error"})

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.add_middleware(GZipMiddleware, minimum_size=500)


# MIDDLEWARE


@app.middleware("http")
async def request_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4())[:8])
    request.state.request_id = request_id
    response = await call_next(request)
    stats = getattr(request.app.state, "request_stats", None)
    if stats and request.url.path.startswith("/api/"):
        stats["total"] += 1
        route = request.scope.get("route")
        template = route.path if route is not None else request.url.path
        stats["by_path"][template] = stats["by_path"].get(template, 0) + 1
        method = request.method
        stats["by_method"][method] = stats["by_method"].get(method, 0) + 1
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    if request.method == "GET" and not request.url.path.startswith("/api/"):
        response.headers.setdefault(
            "Cache-Control",
            "no-cache" if request.url.path == "/" else "public, max-age=3600",
        )
    if request.url.path == "/api/meta":
        response.headers["Cache-Control"] = "no-store"
    return response

# ROUTES
app.include_router(health.router)
app.include_router(meta.router)
app.include_router(projects.router)
app.include_router(about.router)
app.include_router(experience.router)
app.include_router(contact.router)

# STATIC FILES
WEB_DIR = Path(__file__).resolve().parent.parent / "web"
app.mount("/", StaticFiles(directory=str(WEB_DIR), html=True), name="static")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
