from django.urls import path
from .views import CustomLoginView, RegisterView, UserListView, UserDetailView, MeView

urlpatterns = [
    # POST /api/auth/login/  → se define en core/urls.py apuntando a CustomLoginView
    # Aquí van las rutas de /api/users/

    path('',          RegisterView.as_view(),   name='user-register'),   # POST
    path('list/',     UserListView.as_view(),    name='user-list'),       # GET (admin)
    path('me/',       MeView.as_view(),          name='user-me'),         # GET
    path('profile/',  UserDetailView.as_view(),  name='user-profile'),    # GET + PATCH
]
