from django.contrib import admin
from .models import Report, RiskAnalysis


class RiskAnalysisInline(admin.StackedInline):
    model  = RiskAnalysis
    extra  = 0
    readonly_fields = ['ai_result', 'confidence', 'analyzed_at']


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display   = ['id', 'worker', 'risk_level', 'status', 'created_at']
    list_filter    = ['risk_level', 'status', 'created_at']
    search_fields  = ['description', 'worker__username', 'location_desc']
    readonly_fields = ['created_at', 'updated_at']
    inlines        = [RiskAnalysisInline]

    # Acción masiva: marcar como en revisión
    @admin.action(description='Marcar como En revisión')
    def mark_in_review(self, request, queryset):
        queryset.update(status='in_review')

    actions = ['mark_in_review']


@admin.register(RiskAnalysis)
class RiskAnalysisAdmin(admin.ModelAdmin):
    list_display  = ['report', 'confidence', 'analyzed_at']
    readonly_fields = ['report', 'ai_result', 'confidence', 'analyzed_at']
