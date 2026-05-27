from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):

    ROLE_CHOICES = [
        ('worker',     'Trabajador en terreno'),
        ('supervisor', 'Supervisor'),
        ('admin',      'Administrador'),
    ]

    role  = models.CharField(max_length=20, choices=ROLE_CHOICES, default='worker')
    phone = models.CharField(max_length=20, blank=True)
    foto  = models.ImageField(upload_to='profiles/', blank=True, null=True)
    faena = models.CharField(max_length=100, blank=True)

    class Meta:
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.role})"
