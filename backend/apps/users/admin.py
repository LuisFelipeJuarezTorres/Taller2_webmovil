from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display  = ['username', 'email', 'role', 'faena', 'is_active']
    list_filter   = ['role', 'faena', 'is_active']
    search_fields = ['username', 'email', 'first_name', 'last_name']

    # Agrega los campos custom al formulario del admin
    fieldsets = UserAdmin.fieldsets + (
        ('Datos Minería', {'fields': ('role', 'phone', 'foto', 'faena')}),
    )
