from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(generics.ListAPIView):
    """
    GET /api/notifications/
    Devuelve las notificaciones del usuario autenticado.
    Acepta ?unread=true para filtrar solo las no leídas.
    """
    serializer_class   = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Notification.objects.filter(
            recipient=self.request.user
        ).select_related('report')

        # Filtro opcional: solo no leídas
        if self.request.query_params.get('unread') == 'true':
            qs = qs.filter(is_read=False)

        return qs


class NotificationMarkReadView(APIView):
    """
    PATCH /api/notifications/{id}/read/
    Marca una notificación como leída.
    """
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            notif = Notification.objects.get(pk=pk, recipient=request.user)
        except Notification.DoesNotExist:
            return Response(
                {'error': 'Notificación no encontrada.'},
                status=status.HTTP_404_NOT_FOUND
            )

        notif.is_read = True
        notif.save(update_fields=['is_read'])
        return Response({'message': 'Notificación marcada como leída.'})


class NotificationMarkAllReadView(APIView):
    """
    POST /api/notifications/read-all/
    Marca todas las notificaciones del usuario como leídas.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        count = Notification.objects.filter(
            recipient=request.user, is_read=False
        ).update(is_read=True)

        return Response({'message': f'{count} notificación(es) marcada(s) como leídas.'})


class NotificationUnreadCountView(APIView):
    """
    GET /api/notifications/unread-count/
    Retorna cuántas notificaciones no leídas tiene el usuario.
    Útil para mostrar un badge en la UI.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        count = Notification.objects.filter(
            recipient=request.user, is_read=False
        ).count()
        return Response({'unread': count})
