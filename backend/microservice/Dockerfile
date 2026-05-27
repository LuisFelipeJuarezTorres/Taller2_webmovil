# ── FastAPI Microservicio — Imagen de producción ──────────────────────────────
FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8001

# Render inyecta $PORT; uvicorn lo usa con --port
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT:-8001}
