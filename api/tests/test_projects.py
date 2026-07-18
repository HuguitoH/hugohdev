"""Tests for the projects endpoint."""


def test_list_projects(client):
    r = client.get("/api/projects")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) > 0


def test_project_by_id(client):
    r = client.get("/api/projects/1")
    assert r.status_code == 200
    p = r.json()
    assert p["id"] == 1
    assert isinstance(p["name"], str)
    assert isinstance(p["tags"], list)


def test_project_not_found(client):
    r = client.get("/api/projects/999")
    assert r.status_code == 404
    assert r.json()["error"] == "Project not found"


def test_filter_by_kind(client):
    r = client.get("/api/projects?kind=research")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    assert all(p["kind"] == "research" for p in data)


def test_filter_by_status(client):
    r = client.get("/api/projects?status=wip")
    assert r.status_code == 200
    data = r.json()
    assert all(p["status"] == "wip" for p in data)


def test_filter_by_tags(client):
    r = client.get("/api/projects?tags=security")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    assert any("security" in p["tags"] for p in data)


def test_filter_by_multiple_tags(client):
    r = client.get("/api/projects?tags=security,ai")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 2


def test_search(client):
    r = client.get("/api/projects?search=quantum")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1


def test_search_in_tags(client):
    r = client.get("/api/projects?search=cryptography")
    assert r.status_code == 200
    assert len(r.json()) >= 1


def test_combined_filters(client):
    r = client.get("/api/projects?kind=research&status=done")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    assert all(p["kind"] == "research" and p["status"] == "done" for p in data)


def test_project_has_required_fields(client):
    r = client.get("/api/projects/1")
    p = r.json()
    required = ["id", "name", "kind", "status", "tags", "hook", "what", "highlights", "stack", "links"]
    for field in required:
        assert field in p, f"Missing field: {field}"
