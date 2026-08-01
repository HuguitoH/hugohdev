from pathlib import Path
from tomllib import load as load_toml


def _expected_version() -> str:
    with (Path(__file__).resolve().parent.parent / "pyproject.toml").open("rb") as f:
        return load_toml(f)["project"]["version"]


def test_meta_shape(client):
    r = client.get("/api/meta")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert data["version"] == _expected_version()
    assert data["uptime_s"] >= 0
    assert data["started_at"]
    assert set(data["requests"]) == {"total", "by_path", "by_method"}


def test_meta_counts_increment(client):
    client.get("/api/health")
    client.get("/api/health")
    r = client.get("/api/meta")
    data = r.json()
    assert data["requests"]["total"] == 2
    assert data["requests"]["by_path"]["/api/health"] == 2
    assert data["requests"]["by_method"]["GET"] == 2


def test_meta_excludes_static(client):
    client.get("/index.html")
    r = client.get("/api/meta")
    data = r.json()
    assert "/index.html" not in data["requests"]["by_path"]
    assert data["requests"]["total"] == 0


def test_meta_counts_completed_only(client):
    """An in-flight request is not counted against itself."""
    assert client.get("/api/meta").json()["requests"]["total"] == 0
    assert client.get("/api/meta").json()["requests"]["total"] == 1


def test_meta_by_path_uses_template(client):
    client.get("/api/projects/1")
    r = client.get("/api/meta")
    by_path = r.json()["requests"]["by_path"]
    assert "/api/projects/{project_id}" in by_path
    assert "/api/projects/1" not in by_path
