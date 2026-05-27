from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from apps.users.views import CustomLoginView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Autenticación JWT (login devuelve access + refresh + datos del usuario)
    path('api/auth/login/',   CustomLoginView.as_view(),  name='token_obtain'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Apps
    path('api/users/',         include('apps.users.urls')),
    path('api/reports/',       include('apps.reports.urls')),
    path('api/notifications/', include('apps.notifications.urls')),
    path('api/cameras/',       include('apps.cameras.urls')),
]
