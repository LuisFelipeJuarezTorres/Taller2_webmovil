from django.conf import settings
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.notifications.models import Notification
from apps.users.models import CustomUser
from apps.users.permissions import IsSupervisor, IsSupervisorOrAdmin
from .models import Camera, CameraCapture
from .serializers import (
    CameraSerializer,
    CameraCaptureSerializer,
    CameraCaptureIncomingSerializer,
)


# CRUD Cámaras 

class CameraListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/cameras/  → listar todas las cámaras
    POST /api/cameras/  → registrar nueva cámara (solo admin/supervisor)
    """
    queryset           = Camera.objects.all()
    serializer_class   = CameraSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAdminUser()]
        return [IsSupervisorOrAdmin()]


class CameraDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/cameras/{id}/  → detalle con conteo de capturas (supervisor o admin)
    PUT    /api/cameras/{id}/  → editar (solo admin)
    DELETE /api/cameras/{id}/  → eliminar (solo admin)
    """
    queryset         = Camera.objects.all()
    serializer_class = CameraSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsSupervisorOrAdmin()]
        return [permissions.IsAdminUser()]


class CameraCaptureListView(generics.ListAPIView):
    """
    GET /api/cameras/{id}/captures/
    Lista el historial de capturas analizadas de una cámara específica.
    Solo accesible para supervisores y admins.
    """
    serializer_class   = CameraCaptureSerializer
    permission_classes = [IsSupervisorOrAdmin]

    def get_queryset(self):
        return CameraCapture.objects.filter(
            camera_id=self.kwargs['pk']
        ).select_related('camera')


# Endpoint interno: recibe resultados desde FastAPI 

class CameraCaptureReceiveView(APIView):
    """
    POST /api/cameras/capture/

    Endpoint INTERNO llamado exclusivamente por el microservicio FastAPI
    después de analizar una imagen de cámara.

    Autenticación: API Key en header  X-Internal-Key: <INTERNAL_API_KEY>
    (No usa JWT — FastAPI no es un usuario humano)
    """
    permission_classes = [permissions.AllowAny]   # la auth la hacemos manualmente

    def post(self, request):

        # Validar API Key interna 
        api_key = request.headers.get('X-Internal-Key', '')
        if api_key != settings.INTERNAL_API_KEY:
            return Response(
                {'error': 'API Key inválida.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Validar datos entrantes
        serializer = CameraCaptureIncomingSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        # Verificar que la cámara existe
        try:
            camera = Camera.objects.get(pk=data['camera_id'], is_active=True)
        except Camera.DoesNotExist:
            return Response(
                {'error': f"Cámara {data['camera_id']} no encontrada o inactiva."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Guardar la captura 
        capture = CameraCapture.objects.create(
            camera     = camera,
            image_url  = data['image_url'],
            ai_result  = data['ai_result'],
            risk_level = data['risk_level'],
            confidence = data['confidence'],
        )

        # Actualizar timestamp de última captura 
        camera.last_capture_at = timezone.now()
        camera.save(update_fields=['last_capture_at'])

        # Notificar supervisores si el riesgo es alto o crítico 
        if capture.risk_level in ('high', 'critical'):
            risk_label = 'CRÍTICO' if capture.risk_level == 'critical' else 'ALTO'
            hazards    = ', '.join(data['ai_result'].get('detected_hazards', []))
            mensaje    = (
                f"🎥 Cámara [{camera.zone} — {camera.name}] detectó riesgo "
                f"{risk_label} automáticamente. "
                f"Peligros: {hazards or 'No especificados'}. "
                f"Confianza: {data['confidence']:.0f}%."
            )
            level = 'critical' if capture.risk_level == 'critical' else 'warning'

            supervisores = CustomUser.objects.filter(role='supervisor', is_active=True)

            # Importamos Report para poder crear notificaciones de cámara
            # Usamos un reporte dummy (None) → ajustamos Notification para permitirlo
            notifs = [
                Notification(
                    recipient = sup,
                    report    = None,      # no viene de un reporte manual
                    message   = mensaje,
                    level     = level,
                )
                for sup in supervisores
            ]
            if notifs:
                Notification.objects.bulk_create(notifs)
                capture.notification_sent = True
                capture.save(update_fields=['notification_sent'])

        return Response({
            'message':    'Captura registrada correctamente.',
            'capture_id': capture.id,
            'risk_level': capture.risk_level,
            'notified':   capture.notification_sent,
        }, status=status.HTTP_201_CREATED)
