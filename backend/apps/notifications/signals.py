from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.reports.models import Report
from apps.users.models import CustomUser
from .models import Notification


@receiver(post_save, sender=Report)
def notify_supervisors_on_high_risk(sender, instance, created, **kwargs):
    """
    Se ejecuta automáticamente cada vez que se CREA un reporte.
    Si el riesgo es 'high' o 'critical', genera una notificación
    para cada supervisor registrado en el sistema.
    """
    if not created:
        return  # No notificar en ediciones, solo en creación

    if instance.risk_level not in ('high', 'critical'):
        return  # Solo alertar por riesgos altos

    # Definir nivel y mensaje según el riesgo
    level = 'critical' if instance.risk_level == 'critical' else 'warning'
    risk_label = 'CRÍTICO' if instance.risk_level == 'critical' else 'ALTO'

    mensaje = (
        f"⚠️ Nuevo reporte de riesgo {risk_label} registrado por "
        f"{instance.worker.get_full_name() or instance.worker.username}. "
        f"Zona: {instance.location_desc or 'No especificada'}. "
        f"Descripción: {instance.description[:100]}"
    )

    # Obtener todos los supervisores activos
    supervisores = CustomUser.objects.filter(role='supervisor', is_active=True)

    # Crear una notificación por cada supervisor
    notificaciones = [
        Notification(
            recipient=supervisor,
            report=instance,
            message=mensaje,
            level=level,
        )
        for supervisor in supervisores
    ]

    # bulk_create para no hacer N queries individuales
    if notificaciones:
        Notification.objects.bulk_create(notificaciones)
