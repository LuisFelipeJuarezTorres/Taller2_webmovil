from django.contrib import admin
from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display   = ['recipient', 'level', 'is_read', 'report', 'created_at']
    list_filter    = ['level', 'is_read', 'created_at']
    search_fields  = ['recipient__username', 'message']
    readonly_fields = ['recipient', 'report', 'message', 'level', 'created_at']
