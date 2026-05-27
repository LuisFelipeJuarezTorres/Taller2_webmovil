from django.urls import path
from .views import (
    NotificationListView,
    NotificationMarkReadView,
    NotificationMarkAllReadView,
    NotificationUnreadCountView,
)

urlpatterns = [
    # GET  /api/notifications/               → listar notificaciones propias
    path('', NotificationListView.as_view(), name='notification-list'),

    # GET  /api/notifications/unread-count/  → contador badge para la UI
    path('unread-count/', NotificationUnreadCountView.as_view(), name='notification-unread-count'),

    # POST /api/notifications/read-all/      → marcar todas como leídas
    path('read-all/', NotificationMarkAllReadView.as_view(), name='notification-read-all'),

    # PATCH /api/notifications/{id}/read/    → marcar una como leída
    path('<int:pk>/read/', NotificationMarkReadView.as_view(), name='notification-read'),
]
