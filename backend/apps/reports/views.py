from django.db.models import Count
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.permissions import IsSupervisor, IsOwnerOrSupervisor
from .filters import ReportFilter
from .models import Report
from .serializers import (
    ReportReadSerializer,
    ReportWriteSerializer,
    ReportStatusSerializer,
    ReportStatsSerializer,
)


# Listar y Crear reportes 

class ReportListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/reports/        → lista paginada (filtrable)
    POST /api/reports/        → crea un reporte nuevo (trabajador)
    """
    permission_classes = [permissions.IsAuthenticated]
    filterset_class    = ReportFilter
    search_fields      = ['description', 'location_desc']
    ordering_fields    = ['created_at', 'risk_level', 'status']

    def get_queryset(self):
        user = self.request.user
        # Supervisores y admins ven todos los reportes
        # Trabajadores solo ven los suyos
        if user.role in ('supervisor', 'admin') or user.is_staff:
            return Report.objects.select_related('worker').all()
        return Report.objects.select_related('worker').filter(worker=user)

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ReportWriteSerializer
        return ReportReadSerializer


# Detalle, Editar y Eliminar 

# Transiciones de estado válidas — el flujo es unidireccional, no se puede retroceder
VALID_STATUS_TRANSITIONS = {
    'pending':   ['in_review', 'rejected'],
    'in_review': ['resolved', 'rejected'],
    'resolved':  [],
    'rejected':  [],
}

RISK_LEVEL_ORDER = {'low': 1, 'medium': 2, 'high': 3, 'critical': 4}


class ReportDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/reports/{id}/   → detalle completo
    PATCH  /api/reports/{id}/   → editar (dueño o supervisor)
    DELETE /api/reports/{id}/   → eliminar (dueño o supervisor)
    """
    queryset           = Report.objects.select_related('worker').all()
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrSupervisor]

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH') and self.request.user.role == 'supervisor':
            return ReportStatusSerializer
        if self.request.method in ('PUT', 'PATCH'):
            return ReportWriteSerializer
        return ReportReadSerializer

    def update(self, request, *args, **kwargs):
        reporte = self.get_object()

        # Trabajador: solo puede editar si el reporte sigue en "pending"
        if request.user.role == 'worker' and reporte.status != 'pending':
            return Response(
                {'detail': 'No puedes editar un reporte que ya está siendo revisado o cerrado.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Trabajador: no puede bajar el nivel de riesgo (solo subir o mantener)
        if request.user.role == 'worker':
            nuevo_riesgo = request.data.get('risk_level')
            if nuevo_riesgo and nuevo_riesgo != reporte.risk_level:
                if RISK_LEVEL_ORDER.get(nuevo_riesgo, 0) < RISK_LEVEL_ORDER.get(reporte.risk_level, 0):
                    return Response(
                        {'detail': 'No puedes reducir el nivel de riesgo de un reporte.'},
                        status=status.HTTP_403_FORBIDDEN
                    )

        # Supervisor: el estado solo puede avanzar, nunca retroceder
        if request.user.role == 'supervisor':
            nuevo_status = request.data.get('status')
            if nuevo_status and nuevo_status != reporte.status:
                transiciones_validas = VALID_STATUS_TRANSITIONS.get(reporte.status, [])
                if nuevo_status not in transiciones_validas:
                    return Response(
                        {'detail': f'Transición inválida: "{reporte.status}" → "{nuevo_status}". '
                                   f'Opciones válidas: {transiciones_validas or ["ninguna — el reporte está cerrado"]}.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        if not (request.user.is_staff or request.user.role == 'admin'):
            return Response(
                {'detail': 'Solo un administrador puede eliminar reportes.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, *args, **kwargs)


# Estadísticas para el Dashboard 

class ReportStatsView(APIView):
    """
    GET /api/reports/stats/
    Devuelve contadores para las tarjetas KPI del dashboard.
    Supervisores ven estadísticas globales, trabajadores solo las suyas.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.role in ('supervisor', 'admin') or user.is_staff:
            qs = Report.objects.all()
        else:
            qs = Report.objects.filter(worker=user)

        # Conteos por estado
        by_status = qs.values('status').annotate(n=Count('id'))
        counts_status = {item['status']: item['n'] for item in by_status}

        # Conteos por nivel de riesgo
        by_risk = qs.values('risk_level').annotate(n=Count('id'))
        counts_risk = {item['risk_level']: item['n'] for item in by_risk}

        data = {
            'total':     qs.count(),
            'pending':   counts_status.get('pending',   0),
            'in_review': counts_status.get('in_review', 0),
            'resolved':  counts_status.get('resolved',  0),
            'rejected':  counts_status.get('rejected',  0),
            'low':       counts_risk.get('low',      0),
            'medium':    counts_risk.get('medium',   0),
            'high':      counts_risk.get('high',     0),
            'critical':  counts_risk.get('critical', 0),
        }

        serializer = ReportStatsSerializer(data)
        return Response(serializer.data)

