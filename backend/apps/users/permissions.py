from rest_framework.permissions import BasePermission


class IsWorker(BasePermission):
    """Solo trabajadores en terreno."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'worker'


class IsSupervisor(BasePermission):
    """Solo supervisores."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'supervisor'


class IsWorkerOrSupervisor(BasePermission):
    """Cualquier usuario autenticado con rol definido (no admin puro)."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('worker', 'supervisor')


class IsSupervisorOrAdmin(BasePermission):
    """Supervisores o administradores (is_staff). Usada para endpoints de monitoreo."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.role in ('supervisor', 'admin') or request.user.is_staff
        )


class IsOwnerOrSupervisor(BasePermission):
    """El dueño del objeto o un supervisor pueden acceder."""
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'supervisor':
            return True
        # Soporta objetos con 'worker' o 'user' como FK al dueño
        owner = getattr(obj, 'worker', None) or getattr(obj, 'user', None)
        return owner == request.user
