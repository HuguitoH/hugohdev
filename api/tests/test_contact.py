"""Tests for the contact endpoint."""

from unittest.mock import patch

import pytest

VALID_PAYLOAD = {"name": "Test", "email": "test@example.com", "msg": "Hello"}

MOCK_SETTINGS = type("S", (), {
    "RESEND_API_KEY": "re_test",
    "CONTACT_TO": "to@test.com",
    "CONTACT_SENDER": "hugohdev contact <onboarding@resend.dev>",
})()


@pytest.fixture
def mock_settings():
    with patch("routes.contact.get_settings", return_value=MOCK_SETTINGS):
        yield


def test_get_contact(client):
    r = client.get("/api/contact")
    assert r.status_code == 200
    data = r.json()
    assert "email" in data
    assert "links" in data
    assert "github" in data["links"]
    assert "linkedin" in data["links"]
    assert "location" in data


def test_post_contact_valid(client, mock_settings):
    with patch("routes.contact.resend.Emails.send", return_value={"id": "test-id"}):
        r = client.post("/api/contact", json=VALID_PAYLOAD)
    assert r.status_code == 200
    assert r.json()["ok"] is True


def test_post_contact_invalid_email(client):
    r = client.post("/api/contact", json={**VALID_PAYLOAD, "email": "not-an-email"})
    assert r.status_code == 422


def test_post_contact_empty_name(client):
    r = client.post("/api/contact", json={**VALID_PAYLOAD, "name": ""})
    assert r.status_code == 422


def test_post_contact_empty_msg(client):
    r = client.post("/api/contact", json={**VALID_PAYLOAD, "msg": ""})
    assert r.status_code == 422


def test_post_contact_name_too_long(client):
    r = client.post("/api/contact", json={**VALID_PAYLOAD, "name": "x" * 101})
    assert r.status_code == 422


def test_post_contact_msg_too_long(client):
    r = client.post("/api/contact", json={**VALID_PAYLOAD, "msg": "x" * 501})
    assert r.status_code == 422


def test_post_contact_honeypot_discarded(client, mock_settings):
    """Bot fills the hidden honeypot field — silently returns ok, no email sent."""
    with patch("routes.contact.resend.Emails.send") as mock_send:
        r = client.post("/api/contact", json={**VALID_PAYLOAD, "website": "http://spam.com"})
    assert r.status_code == 200
    assert r.json()["ok"] is True
    mock_send.assert_not_called()


def test_post_contact_header_injection_guard(client, mock_settings):
    """Name with \\r\\n should be sanitized — no header injection."""
    with patch("routes.contact.resend.Emails.send", return_value={"id": "test-id"}) as mock_send:
        r = client.post("/api/contact", json={
            **VALID_PAYLOAD,
            "name": "Evil\r\nSubject: hacked",
        })
    assert r.status_code == 200
    call_args = mock_send.call_args[0][0]
    assert "\r" not in call_args["subject"]
    assert "\n" not in call_args["subject"]


def test_post_contact_no_api_key(client):
    """When RESEND_API_KEY is missing, return 503."""
    no_key_settings = type("S", (), {"RESEND_API_KEY": "", "CONTACT_TO": "to@test.com"})()
    with patch("routes.contact.get_settings", return_value=no_key_settings):
        r = client.post("/api/contact", json=VALID_PAYLOAD)
    assert r.status_code == 503
    assert "unavailable" in r.json()["error"].lower()


def test_post_contact_no_recipient(client):
    """When CONTACT_TO is missing, return 503."""
    no_to_settings = type("S", (), {"RESEND_API_KEY": "re_test", "CONTACT_TO": ""})()
    with patch("routes.contact.get_settings", return_value=no_to_settings):
        r = client.post("/api/contact", json=VALID_PAYLOAD)
    assert r.status_code == 503
    assert "unavailable" in r.json()["error"].lower()


def test_post_contact_rate_limited(client, mock_settings):
    """More than 5 POSTs in 5 minutes returns 429."""
    with patch("routes.contact.resend.Emails.send", return_value={"id": "test-id"}):
        for _ in range(5):
            assert client.post("/api/contact", json=VALID_PAYLOAD).status_code == 200
        r = client.post("/api/contact", json=VALID_PAYLOAD)
    assert r.status_code == 429
    assert "too many requests" in r.json()["error"].lower()
