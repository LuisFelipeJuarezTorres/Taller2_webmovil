from django.urls import path
from .views import (
    CameraListCreateView,
    CameraDetailView,
    CameraCaptureListView,
    CameraCaptureReceiveView,
)

urlpatterns = [
    # GET  /api/cameras/          → listar cámaras
    # POST /api/cameras/          → registrar cámara (solo admin)
    path('', CameraListCreateView.as_view(), name='camera-list-create'),

    # GET    /api/cameras/{id}/   → detalle
    # PUT    /api/cameras/{id}/   → editar (admin)
    # DELETE /api/cameras/{id}/   → eliminar (admin)
    path('<int:pk>/', CameraDetailView.as_view(), name='camera-detail'),

    # GET /api/cameras/{id}/captures/  → historial de capturas de una cámara
    path('<int:pk>/captures/', CameraCaptureListView.as_view(), name='camera-captures'),

    # POST /api/cameras/capture/  → endpoint interno (FastAPI → Django)
    path('capture/', CameraCaptureReceiveView.as_view(), name='camera-capture-receive'),
]
