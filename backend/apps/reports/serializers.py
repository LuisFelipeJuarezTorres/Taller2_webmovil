from rest_framework import serializers
from .models import Report


# Reporte — escritura (crear / editar) 

class ReportWriteSerializer(serializers.ModelSerializer):
    """Usado en POST y PATCH. El campo worker se asigna automáticamente."""

    class Meta:
        model  = Report
        fields = [
            'description', 'image',
            'location_x', 'location_y', 'location_desc',
            'risk_level',
        ]

    def validate_image(self, image):
        """Valida que la imagen no supere 5 MB y sea jpg/png."""
        if image:
            if image.size > 5 * 1024 * 1024:
                raise serializers.ValidationError("La imagen no puede superar 5 MB.")
            valid_types = ['image/jpeg', 'image/png', 'image/webp']
            if hasattr(image, 'content_type') and image.content_type not in valid_types:
                raise serializers.ValidationError("Solo se aceptan imágenes JPG, PNG o WEBP.")
        return image

    def create(self, validated_data):
        # El trabajador siempre es el usuario autenticado
        validated_data['worker'] = self.context['request'].user
        return super().create(validated_data)


# Reporte — lectura (listar / detalle) 

class ReportReadSerializer(serializers.ModelSerializer):
    """Incluye datos anidados del trabajador y análisis de IA."""

    worker_name  = serializers.SerializerMethodField()
    risk_label   = serializers.CharField(source='get_risk_level_display', read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model  = Report
        fields = [
            'id', 'worker', 'worker_name',
            'description', 'image',
            'location_x', 'location_y', 'location_desc',
            'risk_level', 'risk_label',
            'status', 'status_label',
            'supervisor_notes',
            'created_at', 'updated_at',
        ]

    def get_worker_name(self, obj):
        return obj.worker.get_full_name() or obj.worker.username


#  Supervisor: cambiar estado / riesgo 

class ReportStatusSerializer(serializers.ModelSerializer):
    """Solo permite a supervisores actualizar estado y nivel de riesgo."""

    class Meta:
        model  = Report
        fields = ['status', 'risk_level', 'supervisor_notes']


# Dashboard stats 

class ReportStatsSerializer(serializers.Serializer):
    """Serializer manual para el endpoint /stats/."""
    total      = serializers.IntegerField()
    pending    = serializers.IntegerField()
    in_review  = serializers.IntegerField()
    resolved   = serializers.IntegerField()
    rejected   = serializers.IntegerField()
    low        = serializers.IntegerField()
    medium     = serializers.IntegerField()
    high       = serializers.IntegerField()
    critical   = serializers.IntegerField()
