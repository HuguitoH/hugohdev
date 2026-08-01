"""Application configuration via environment variables."""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict
from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parent.parent / ".env",
    )

    RESEND_API_KEY: str = ""
    CONTACT_TO: str = "hugohdeveloper@gmail.com"
    CONTACT_SENDER: str = "hugohdev contact <onboarding@resend.dev>"
    ALLOWED_ORIGINS: str = "http://localhost:8080,http://localhost:3000"
    TRUST_PROXY_HEADERS: bool = False

    @property
    def allowed_origins(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


def _client_ip(request: Request) -> str:
    """Resolve the client IP, honoring X-Forwarded-For when behind a trusted proxy."""
    if get_settings().TRUST_PROXY_HEADERS:
        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return get_remote_address(request)


limiter = Limiter(key_func=_client_ip)
