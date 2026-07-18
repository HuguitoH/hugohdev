def test_404_unknown_route(client):
    r = client.get("/api/nonexistent")
    assert r.status_code == 404
    assert r.json()["error"] == "Not found"


def test_request_id_header(client):
    r = client.get("/api/health")
    assert "X-Request-ID" in r.headers
    assert len(r.headers["X-Request-ID"]) > 0


def test_request_id_passthrough(client):
    r = client.get("/api/health", headers={"X-Request-ID": "my-id-123"})
    assert r.headers["X-Request-ID"] == "my-id-123"


def test_security_headers(client):
    r = client.get("/api/health")
    assert r.headers["X-Content-Type-Options"] == "nosniff"
    assert r.headers["X-Frame-Options"] == "DENY"
    assert r.headers["Referrer-Policy"] == "strict-origin-when-cross-origin"
