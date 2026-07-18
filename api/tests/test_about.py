"""Tests for the about endpoint."""


def test_get_about(client):
    r = client.get("/api/about")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data["name"], str)
    assert isinstance(data["location"], str)
    assert "email" in data
    assert "links" in data
    assert "education" in data
    assert "philosophy" in data
