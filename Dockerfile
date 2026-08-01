FROM python:3.12-slim AS builder

WORKDIR /build
COPY api/pyproject.toml .
RUN pip install --no-cache-dir --prefix=/install .

# ── runtime ───────────────────────────────────────────────────────────────────
FROM python:3.12-slim AS runtime

WORKDIR /app

ENV PYTHONPATH=/app/api

COPY --from=builder /install /usr/local
COPY api/ api/
COPY data/ data/
COPY web/ web/

RUN adduser --disabled-password --no-create-home appuser
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/api/health')"

CMD ["sh", "-c", "uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
