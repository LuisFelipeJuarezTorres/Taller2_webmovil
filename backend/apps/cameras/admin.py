from django.contrib import admin
from .models import Camera, CameraCapture


@admin.register(Camera)
class CameraAdmin(admin.ModelAdmin):
    list_display  = ['name', 'zone', 'is_active', 'last_capture_at', 'created_at']
    list_filter   = ['is_active', 'zone']
    search_fields = ['name', 'zone']
    ordering      = ['zone', 'name']


@admin.register(CameraCapture)
class CameraCaptureAdmin(admin.ModelAdmin):
    list_display   = ['camera', 'risk_level', 'confidence', 'analyzed_at', 'notification_sent']
    list_filter    = ['risk_level', 'notification_sent', 'camera__zone']
    search_fields  = ['camera__name', 'camera__zone']
    readonly_fields = [
        'camera', 'image_url', 'ai_result', 'risk_level',
        'confidence', 'analyzed_at', 'notification_sent',
    ]
    ordering = ['-analyzed_at']
