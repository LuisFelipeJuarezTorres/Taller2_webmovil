from django.db import models
from django.conf import settings


class Notification(models.Model):

    LEVEL_CHOICES = [
        ('info',     'Información'),
        ('warning',  'Advertencia'),
        ('critical', 'Crítico'),
    ]

    # Relaciones 
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
        verbose_name='Destinatario'
    )
    report = models.ForeignKey(
        'reports.Report',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='notifications',
        verbose_name='Reporte relacionado'
    )

    # Contenido 
    message = models.TextField(verbose_name='Mensaje')
    level   = models.CharField(
        max_length=10,
        choices=LEVEL_CHOICES,
        default='info',
        verbose_name='Nivel'
    )

    # Estado 
    is_read    = models.BooleanField(default=False, verbose_name='Leída')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name        = 'Notificación'
        verbose_name_plural = 'Notificaciones'
        ordering            = ['-created_at']

    def __str__(self):
        estado = '✓' if self.is_read else '●'
        return f"{estado} [{self.level}] → {self.recipient.username}: {self.message[:50]}"
