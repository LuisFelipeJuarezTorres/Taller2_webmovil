from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    report_description = serializers.CharField(
        source='report.description',
        read_only=True
    )
    report_risk = serializers.CharField(
        source='report.get_risk_level_display',
        read_only=True
    )

    class Meta:
        model  = Notification
        fields = [
            'id', 'message', 'level', 'is_read',
            'report', 'report_description', 'report_risk',
            'created_at',
        ]
        read_only_fields = [
            'id', 'message', 'level', 'report',
            'report_description', 'report_risk', 'created_at',
        ]
