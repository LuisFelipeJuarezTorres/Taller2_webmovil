from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import CustomUser


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model  = CustomUser
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                  'password', 'role', 'phone', 'foto', 'faena']

    def create(self, validated_data):
        # Usa create_user para que la contraseña quede hasheada
        password = validated_data.pop('password')
        user = CustomUser(**validated_data)
        user.set_password(password)
        # Los admins necesitan is_staff para que IsAdminUser y /admin/ funcionen
        if user.role == 'admin':
            user.is_staff = True
        user.save()
        return user


class UserSerializer(serializers.ModelSerializer):
    """Perfil público — sin exponer contraseña."""
    class Meta:
        model  = CustomUser
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                  'role', 'phone', 'foto', 'faena']
        read_only_fields = ['id', 'username', 'email', 'role']


class CustomTokenSerializer(TokenObtainPairSerializer):
    """Extiende el login JWT para devolver datos del usuario junto con los tokens."""

    def validate(self, attrs):
        data = super().validate(attrs)
        # Agrega info del usuario en la respuesta de login
        data['user'] = UserSerializer(self.user).data
        return data
