import pytest
from fastapi.testclient import TestClient

from infra.config import limiter
from main import app


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def reset_rate_limits():
    yield
    limiter.reset()
