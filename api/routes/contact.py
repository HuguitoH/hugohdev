"""Contact form endpoints with honeypot, rate limiting, and Resend integration."""

import asyncio
import logging
import re

import resend
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from infra.config import get_settings, limiter
from infra import data
from models.contact import ContactPayload, ContactResponse

router = APIRouter(prefix="/api/contact", tags=["contact"])
logger = logging.getLogger("hugohdev.contact")


def _sanitize(value: str) -> str:
    """Strip CR/LF to prevent email header injection."""
    return re.sub(r"[\r\n]", "", value).strip()


@router.get("")
def get_contact() -> dict:
    """Return public contact information (email, links, location)."""
    logger.info("GET /api/contact")
    return {
        "email": data.profile["email"],
        "links": data.profile["links"],
        "location": data.profile["location"],
    }


@router.post("", response_model=ContactResponse)
@limiter.limit("5/5minutes")
async def send_contact(request: Request, payload: ContactPayload):
    """Send a contact email via Resend.

    Uses a honeypot field to silently discard bot submissions.
    Rate limited to 5 requests per 5 minutes per IP.
    """
    logger.info("POST /api/contact name=%s", payload.name)

    if payload.website:
        logger.info("Honeypot triggered, discarding submission")
        return ContactResponse()

    settings = get_settings()

    if not settings.RESEND_API_KEY or not settings.CONTACT_TO:
        logger.error("RESEND_API_KEY or CONTACT_TO not configured")
        return JSONResponse(status_code=503, content={"error": "Contact service unavailable"})

    safe_subject = _sanitize(f"hugohdev — {payload.name}")

    try:
        await asyncio.to_thread(
            resend.Emails.send,
            {
                "from": settings.CONTACT_SENDER,
                "to": settings.CONTACT_TO,
                "reply_to": payload.email,
                "subject": safe_subject,
                "text": f"From: {_sanitize(payload.name)} <{payload.email}>\n\n{payload.msg}",
            },
        )
    except Exception as e:
        logger.error("Resend failed: %s", e)
        return JSONResponse(status_code=502, content={"error": "Failed to send message"})

    logger.info("Email sent to %s", settings.CONTACT_TO)
    return ContactResponse()
