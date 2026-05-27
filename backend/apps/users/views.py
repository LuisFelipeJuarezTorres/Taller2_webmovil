from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import CustomUser
from .serializers import RegisterSerializer, UserSerializer, CustomTokenSerializer


class CustomLoginView(TokenObtainPairView):
    """Login: retorna access + refresh + datos del usuario."""
    serializer_class = CustomTokenSerializer


class RegisterView(generics.CreateAPIView):
    """Registro público — no requiere autenticación."""
    queryset = CustomUser.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class UserListView(generics.ListAPIView):
    """Lista todos los usuarios — solo admin."""
    queryset = CustomUser.objects.all().order_by('id')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]


class UserDetailView(generics.RetrieveUpdateAPIView):
    """Ver y editar perfil propio. Un admin puede ver cualquier usuario."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        # Cada usuario solo puede ver/editar su propio perfil
        return self.request.user


class MeView(APIView):
    """Retorna los datos del usuario autenticado (útil para el frontend)."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)
