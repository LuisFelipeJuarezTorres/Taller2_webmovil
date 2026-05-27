"""
Microservicio FastAPI — Análisis de imágenes de seguridad minera.
Puerto: 8001 (Django corre en 8000)

Endpoints:
  GET  /health/             → estado del servicio
  POST /analyze/camera/     → analiza imagen de cámara y notifica a Django
  GET  /docs                → Swagger UI automático (cumple req. documentación)
  GET  /redoc               → ReDoc alternativo
"""
import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from analyzer import analyze_camera_image

app = FastAPI(
    title="Seguridad Minera — Microservicio IA",
    description=(
        "Microservicio independiente para análisis automático de imágenes "
        "de cámaras instaladas en zonas de la mina. "
        "Detecta peligros, asigna nivel de riesgo y notifica a Django."
    ),
    version="2.0.0",
    docs_url="/docs",    # Swagger UI
    redoc_url="/redoc",  # ReDoc
)

# CORS: solo Django necesita llamar a este servicio
_django_url = os.getenv("DJANGO_URL", "http://localhost:8000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[_django_url, "http://localhost:8000"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Clave interna compartida con Django (debe coincidir con INTERNAL_API_KEY en .env)
_internal_key = os.getenv("INTERNAL_API_KEY", "dev-internal-key")


# ── Modelos de datos ──────────────────────────────────────────────────────────

class CameraAnalyzeRequest(BaseModel):
    camera_id: int
    image_url: str


class CameraAnalyzeResponse(BaseModel):
    status:     str
    camera_id:  int
    risk_level: str
    confidence: float
    hazards:    list[str]
    django_notified: bool


class HealthResponse(BaseModel):
    status:  str
    service: str
    version: str


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get(
    "/health/",
    response_model=HealthResponse,
    summary="Estado del servicio",
    tags=["Sistema"]
)
def health_check():
    """Verifica que el microservicio esté activo y operativo."""
    return {
        "status":  "ok",
        "service": "Analizador de Imágenes — Seguridad Minera",
        "version": "2.0.0",
    }


@app.post(
    "/analyze/camera/",
    response_model=CameraAnalyzeResponse,
    summary="Analizar imagen de cámara y notificar a Django",
    tags=["Análisis IA"]
)
async def analyze_camera(request: CameraAnalyzeRequest):
    """
    Recibe la URL de una imagen capturada por una cámara de la mina y:

    1. Analiza la imagen con el módulo de IA (simulado).
    2. Determina nivel de riesgo y peligros detectados.
    3. Llama al endpoint interno de Django `POST /api/cameras/capture/`
       para registrar el resultado y generar alertas automáticas.

    **Flujo completo:**
    ```
    Cámara → [image_url + camera_id] → FastAPI
                                         ↓ analyze
                                       resultado
                                         ↓ callback
                                       Django → BD + Notificaciones
    ```
    """
    if not request.image_url:
        raise HTTPException(status_code=400, detail="Se requiere image_url.")
    if request.camera_id <= 0:
        raise HTTPException(status_code=400, detail="camera_id debe ser mayor a 0.")

    # ── Analizar imagen ───────────────────────────────────────────────────────
    result = analyze_camera_image(request.image_url, request.camera_id)

    # ── Enviar resultado a Django ─────────────────────────────────────────────
    django_callback_url = f"{_django_url}/api/cameras/capture/"
    payload = {
        "camera_id":  request.camera_id,
        "image_url":  request.image_url,
        "ai_result":  {
            "detected_hazards": result["detected_hazards"],
            "suggested_risk":   result["suggested_risk"],
            "recommendation":   result["recommendation"],
            "model_version":    result["model_version"],
            "note":             result["note"],
        },
        "risk_level": result["suggested_risk"],
        "confidence": result["confidence"],
    }

    django_notified = False
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                django_callback_url,
                json=payload,
                headers={"X-Internal-Key": _internal_key},
            )
            django_notified = resp.status_code == 201
    except (httpx.ConnectError, httpx.TimeoutException):
        # Si Django no responde, el análisis igual se retorna al caller
        django_notified = False

    return {
        "status":          "ok",
        "camera_id":       request.camera_id,
        "risk_level":      result["suggested_risk"],
        "confidence":      result["confidence"],
        "hazards":         result["detected_hazards"],
        "django_notified": django_notified,
    }
