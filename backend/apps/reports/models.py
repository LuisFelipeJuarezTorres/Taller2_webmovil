from django.db import models
from django.conf import settings


class Report(models.Model):

    # Niveles de riesgo 
    RISK_CHOICES = [
        ('low',      'Bajo'),
        ('medium',   'Medio'),
        ('high',     'Alto'),
        ('critical', 'Crítico'),
    ]

    # Estados del reporte 
    STATUS_CHOICES = [
        ('pending',   'Pendiente'),
        ('in_review', 'En revisión'),
        ('resolved',  'Resuelto'),
        ('rejected',  'Rechazado'),
    ]

    # Relaciones 
    worker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reports',
        verbose_name='Trabajador'
    )

    # Ubicación 
    # Coordenadas en porcentaje sobre el mapa de la mina (0.00 – 100.00)
    location_x    = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    location_y    = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    location_desc = models.CharField(max_length=200, blank=True)

    # Datos del hallazgo 
    description = models.TextField(verbose_name='Descripción del peligro')
    image       = models.ImageField(
        upload_to='reports/',
        blank=True,
        null=True,
        verbose_name='Imagen del hallazgo'
    )

    # Clasificación 
    risk_level = models.CharField(
        max_length=10,
        choices=RISK_CHOICES,
        default='low',
        verbose_name='Nivel de riesgo'
    )
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='pending',
        verbose_name='Estado'
    )

    # Nota del supervisor (justificación de cambios)
    supervisor_notes = models.TextField(blank=True, verbose_name='Nota del supervisor')

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name        = 'Reporte'
        verbose_name_plural = 'Reportes'
        ordering            = ['-created_at']   # más recientes primero

    def __str__(self):
        return f"[{self.get_risk_level_display()}] {self.description[:50]} — {self.worker}"


class RiskAnalysis(models.Model):
    """Resultado del microservicio FastAPI para un reporte."""

    report = models.OneToOneField(
        Report,
        on_delete=models.CASCADE,
        related_name='analysis',
        verbose_name='Reporte'
    )
    ai_result   = models.JSONField(verbose_name='Resultado IA')   # dict con el análisis
    confidence  = models.FloatField(default=0.0, verbose_name='Confianza (%)')
    analyzed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name        = 'Análisis de riesgo'
        verbose_name_plural = 'Análisis de riesgo'

    def __str__(self):
        return f"Análisis reporte #{self.report_id} — {self.confidence:.0f}%"
