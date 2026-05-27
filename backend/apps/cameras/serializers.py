from rest_framework import serializers
from .models import Camera, CameraCapture


class CameraSerializer(serializers.ModelSerializer):
    captures_count = serializers.SerializerMethodField()

    class Meta:
        model  = Camera
        fields = [
            'id', 'name', 'zone', 'location_x', 'location_y',
            'is_active', 'last_capture_at', 'captures_count', 'created_at'
        ]
        read_only_fields = ['id', 'last_capture_at', 'created_at']

    def get_captures_count(self, obj):
        return obj.captures.count()


class CameraCaptureSerializer(serializers.ModelSerializer):
    camera_name = serializers.CharField(source='camera.name', read_only=True)
    camera_zone = serializers.CharField(source='camera.zone', read_only=True)
    risk_label  = serializers.CharField(source='get_risk_level_display', read_only=True)

    class Meta:
        model  = CameraCapture
        fields = [
            'id', 'camera', 'camera_name', 'camera_zone',
            'image_url', 'ai_result', 'risk_level', 'risk_label',
            'confidence', 'analyzed_at', 'notification_sent'
        ]
        read_only_fields = fields


class CameraCaptureIncomingSerializer(serializers.Serializer):
    """
    Serializer para validar los datos que envía el microservicio FastAPI
    al endpoint interno POST /api/cameras/capture/.
    """
    camera_id   = serializers.IntegerField()
    image_url   = serializers.URLField()
    ai_result   = serializers.DictField()
    risk_level  = serializers.ChoiceField(choices=['low', 'medium', 'high', 'critical'])
    confidence  = serializers.FloatField(min_value=0, max_value=100)
