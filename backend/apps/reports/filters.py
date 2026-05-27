import django_filters
from .models import Report


class ReportFilter(django_filters.FilterSet):
    """
    Permite filtrar reportes por URL, por ejemplo:
      GET /api/reports/?risk_level=high
      GET /api/reports/?status=pending
      GET /api/reports/?created_after=2026-05-01&created_before=2026-05-31
      GET /api/reports/?worker=3
    """

    created_after  = django_filters.DateFilter(field_name='created_at', lookup_expr='date__gte')
    created_before = django_filters.DateFilter(field_name='created_at', lookup_expr='date__lte')

    class Meta:
        model   = Report
        fields  = {
            'risk_level': ['exact'],
            'status':     ['exact'],
            'worker':     ['exact'],
        }
