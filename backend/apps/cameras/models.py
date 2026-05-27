from django.db import models


class Camera(models.Model):
    """
    Representa una cámara física instalada en una zona de la mina.
    Cada cámara envía imágenes al microservicio FastAPI para análisis automático.
    """

    name       = models.CharField(max_length=100, verbose_name='Nombre')
    zone       = models.CharField(max_length=100, verbose_name='Zona / Sector')
    location_x = models.DecimalField(max_digits=6, decimal_places=2, default=0,
                                     verbose_name='Posición X en el mapa (%)')
    location_y = models.DecimalField(max_digits=6, decimal_places=2, default=0,
                                     verbose_name='Posición Y en el mapa (%)')
    is_active       = models.BooleanField(default=True, verbose_name='Activa')
    last_capture_at = models.DateTimeField(null=True, blank=True,
                                           verbose_name='Última captura')
    created_at      = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name        = 'Cámara'
        verbose_name_plural = 'Cámaras'
        ordering            = ['zone', 'name']

    def __str__(self):
        estado = '🟢' if self.is_active else '🔴'
        return f"{estado} {self.name} — {self.zone}"


class CameraCapture(models.Model):
    """
    Registro de una imagen analizada automáticamente por el microservicio FastAPI.
    Se crea cada vez que FastAPI envía un resultado de análisis a Django.
    """

    RISK_CHOICES = [
        ('low',      'Bajo'),
        ('medium',   'Medio'),
        ('high',     'Alto'),
        ('critical', 'Crítico'),
    ]

    camera      = models.ForeignKey(
        Camera,
        on_delete=models.CASCADE,
        related_name='captures',
        verbose_name='Cámara'
    )
    image_url   = models.URLField(verbose_name='URL de la imagen analizada')
    ai_result   = models.JSONField(verbose_name='Resultado del análisis IA')
    risk_level  = models.CharField(max_length=10, choices=RISK_CHOICES,
                                   verbose_name='Riesgo detectado')
    confidence  = models.FloatField(default=0.0, verbose_name='Confianza del modelo (%)')
    analyzed_at = models.DateTimeField(auto_now_add=True, verbose_name='Analizado el')

    # Indica si esta captura ya generó una notificación a supervisores
    notification_sent = models.BooleanField(default=False,
                                            verbose_name='Notificación enviada')

    class Meta:
        verbose_name        = 'Captura de cámara'
        verbose_name_plural = 'Capturas de cámaras'
        ordering            = ['-analyzed_at']

    def __str__(self):
        return (f"[{self.get_risk_level_display()}] "
                f"{self.camera.name} — {self.analyzed_at:%d/%m/%Y %H:%M}")
