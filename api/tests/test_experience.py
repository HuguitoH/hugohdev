"""Tests for the experience endpoint."""


def test_get_experience(client):
    r = client.get("/api/experience")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data["company"], str)
    assert isinstance(data["role"], str)
    assert "paragraphs" in data
    assert len(data["paragraphs"]) >= 1
    assert "achievements" in data
    assert len(data["achievements"]) >= 1
    assert "incident" in data
    assert "stack" in data
    assert "then" in data["stack"]
    assert "now" in data["stack"]
