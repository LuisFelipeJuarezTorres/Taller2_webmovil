from django.urls import path
from .views import (
    ReportListCreateView,
    ReportDetailView,
    ReportStatsView,
)

urlpatterns = [
    # GET  /api/reports/          → listar (con filtros y paginación)
    # POST /api/reports/          → crear reporte
    path('', ReportListCreateView.as_view(), name='report-list-create'),

    # GET    /api/reports/{id}/   → detalle
    # PATCH  /api/reports/{id}/   → editar
    # DELETE /api/reports/{id}/   → eliminar
    path('<int:pk>/', ReportDetailView.as_view(), name='report-detail'),

    # GET  /api/reports/stats/    → estadísticas para el dashboard
    path('stats/', ReportStatsView.as_view(), name='report-stats'),
]
