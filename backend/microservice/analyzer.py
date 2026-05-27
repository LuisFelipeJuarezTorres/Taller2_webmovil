"""
Módulo de análisis de riesgo simulado para imágenes de cámaras de la mina.

En producción real, aquí iría un modelo de visión computacional
(YOLO, ResNet, etc.) que analiza la imagen y detecta peligros.
Por ahora retorna resultados basados en reglas simples + aleatoriedad.
"""
import random


# Categorías de peligros que el sistema puede detectar en cámaras
HAZARD_CATEGORIES = [
    "Equipo de protección personal ausente",
    "Superficie resbaladiza detectada",
    "Obstáculo en zona de tránsito",
    "Cable eléctrico expuesto",
    "Estructura inestable",
    "Fuga de material",
    "Iluminación insuficiente",
    "Señalización dañada o ausente",
    "Persona en zona restringida",
    "Derrumbe parcial detectado",
    "Emanación de gases visible",
]

RECOMMENDATIONS = [
    "Delimitar el área con cinta de seguridad.",
    "Notificar al jefe de turno de inmediato.",
    "Retirar el obstáculo antes de continuar operaciones.",
    "Llamar al equipo de mantenimiento eléctrico.",
    "Evacuar el área y solicitar inspección estructural.",
    "Detener operaciones hasta resolver el problema.",
    "Instalar señalización de advertencia temporal.",
    "Activar protocolo de emergencia minera.",
]


def analyze_camera_image(image_url: str, camera_id: int) -> dict:
    """
    Simula el análisis de una imagen capturada por una cámara de la mina.

    En una implementación real:
    1. Descargaría la imagen desde image_url
    2. La pasaría por un modelo YOLO/ResNet entrenado para minería
    3. Retornaría las detecciones reales con bounding boxes

    Por ahora genera un resultado coherente y aleatorio.
    """
    # Simular confianza del modelo (55% – 98%)
    confidence = round(random.uniform(55.0, 98.0), 2)

    # Simular 0 a 3 peligros detectados (0 = zona segura)
    num_hazards = random.choices([0, 1, 2, 3], weights=[40, 35, 20, 5])[0]
    detected    = random.sample(HAZARD_CATEGORIES, num_hazards) if num_hazards else []

    # Nivel de riesgo basado en cantidad de peligros + confianza
    if num_hazards == 0:
        suggested_risk = "low"
    elif num_hazards == 1 and confidence < 75:
        suggested_risk = "low"
    elif num_hazards >= 3 or confidence > 90:
        suggested_risk = "critical"
    elif num_hazards >= 2:
        suggested_risk = "high"
    else:
        suggested_risk = "medium"

    recommendation = random.choice(RECOMMENDATIONS) if detected else "Sin acción requerida. Zona segura."

    return {
        "camera_id":        camera_id,
        "image_url":        image_url,
        "detected_hazards": detected,
        "suggested_risk":   suggested_risk,
        "confidence":       confidence,
        "recommendation":   recommendation,
        "model_version":    "sim-v2.0",
        "note":             "Resultado simulado. Implementar modelo real en producción.",
    }
