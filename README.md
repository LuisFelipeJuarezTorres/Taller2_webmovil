# Sistema de Seguridad Minera

Aplicación web para la gestión de reportes de peligros y monitoreo automático mediante cámaras en zonas mineras.

Desarrollado con **Django REST Framework** (API principal) + **FastAPI** (microservicio de análisis IA) + **HTML/Tailwind CSS** (frontend).

---

## 🌐 Demo en producción

| Servicio | URL |
|----------|-----|
| **Frontend** (Netlify) | https://webmobil.netlify.app |
| **API Backend** (Railway) | https://taller2webmovil-production.up.railway.app/api |
| **Panel Admin** (Railway) | https://taller2webmovil-production.up.railway.app/admin/ |

> Credenciales de prueba disponibles — consultar al equipo.

---

## Requisitos previos

Antes de correr el proyecto, asegúrate de tener instalado:

- [Python 3.13+](https://www.python.org/downloads/)
- [PostgreSQL](https://www.postgresql.org/download/)
- [VS Code](https://code.visualstudio.com/) con la extensión **Live Server**
- [Git](https://git-scm.com/)

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/seguridad-minera.git
cd seguridad-minera
```

### 2. Crear el entorno virtual e instalar dependencias

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 3. Configurar las variables de entorno

Copia el archivo de ejemplo y completa con tus datos:

```powershell
copy .env.example .env
```

Abre el `.env` y completa:

```
SECRET_KEY=cualquier-texto-largo-y-aleatorio
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=seguridad_minera
DB_USER=postgres
DB_PASSWORD=TU_PASSWORD_DE_POSTGRES
DB_HOST=localhost
DB_PORT=5432

CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret

FASTAPI_URL=http://localhost:8001
INTERNAL_API_KEY=minera-internal-key-2026
CORS_ALLOWED_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
CSRF_TRUSTED_ORIGINS=http://localhost:8000
```

> **Cloudinary:** crea una cuenta gratuita en [cloudinary.com](https://cloudinary.com) y copia las credenciales desde el Dashboard.

### 4. Crear la base de datos en PostgreSQL

Abre pgAdmin o psql y ejecuta:

```sql
CREATE DATABASE seguridad_minera;
```

### 5. Aplicar las migraciones

```powershell
.\venv\Scripts\python.exe manage.py migrate
```

### 6. Crear un superusuario (administrador)

```powershell
.\venv\Scripts\python.exe manage.py createsuperuser
```

Te pedirá username, email y contraseña. Guárdalos — los necesitas para entrar al panel admin.

---

## Cómo correr el proyecto

Necesitas **2 terminales abiertas al mismo tiempo**.

### Terminal 1 — Django (API principal)

```powershell
cd backend
.\venv\Scripts\python.exe manage.py runserver
```

✅ Corre en → http://localhost:8000

### Terminal 2 — FastAPI (microservicio IA)

```powershell
cd backend\microservice
..\venv\Scripts\uvicorn.exe main:app --reload --port 8001
```

✅ Corre en → http://localhost:8001

### Frontend

1. Abre VS Code
2. Abre la carpeta `frontend/`
3. Clic derecho sobre `index.html` → **Open with Live Server**

✅ Corre en → http://localhost:5500

---

## URLs importantes

### Local (desarrollo)

| URL | Descripción |
|-----|-------------|
| http://localhost:5500 | Aplicación web (frontend) |
| http://localhost:8000/admin/ | Panel de administración Django |
| http://localhost:8001/docs | Documentación API FastAPI (Swagger) |
| http://localhost:8000/api/reports/stats/ | Estadísticas del dashboard |

### Producción

| URL | Descripción |
|-----|-------------|
| https://webmobil.netlify.app | Aplicación web (frontend) |
| https://taller2webmovil-production.up.railway.app/admin/ | Panel de administración Django |
| https://taller2webmovil-production.up.railway.app/api/ | API REST principal |
| https://taller2webmovil-production.up.railway.app/api/reports/stats/ | Estadísticas del dashboard |

---

## Funcionalidades del sistema

### 👤 Roles de usuario

El sistema tiene 3 tipos de usuarios con distintos permisos:

| Rol | Descripción |
|-----|-------------|
| **Trabajador** | Crea reportes de peligros, ve solo sus propios reportes |
| **Supervisor** | Ve todos los reportes, cambia estados, recibe alertas automáticas |
| **Admin** | Acceso total, gestiona cámaras y usuarios |

---

### 📋 Gestión de reportes (manual)

Los **trabajadores** pueden:
- Crear un reporte de peligro con descripción, imagen y ubicación en el mapa
- Ver el historial de sus propios reportes y su estado actual

Los **supervisores** pueden:
- Ver todos los reportes del sistema
- Cambiar el estado de cada reporte:
  - `Pendiente` → `En revisión` → `Resuelto` / `Rechazado`
- Ajustar el nivel de riesgo: `Bajo`, `Medio`, `Alto`, `Crítico`

---

### 🔔 Notificaciones automáticas

Cuando se crea un reporte con riesgo **Alto** o **Crítico**:
- El sistema genera automáticamente una notificación para **todos los supervisores**
- La notificación incluye la descripción del peligro y la zona afectada
- Los supervisores pueden marcarlas como leídas

Lo mismo ocurre cuando una cámara detecta riesgo alto o crítico.

---

### 🎥 Monitoreo automático de cámaras

Las cámaras instaladas en zonas de la mina envían imágenes al microservicio FastAPI para análisis automático:

1. FastAPI analiza la imagen con el módulo de IA
2. Detecta peligros presentes en la imagen
3. Asigna un nivel de riesgo y porcentaje de confianza
4. Notifica a Django con el resultado
5. Django guarda el registro y alerta a supervisores si el riesgo es alto

---

### 📊 Dashboard con estadísticas

El dashboard muestra en tiempo real:
- Total de reportes
- Reportes por estado (pendiente, en revisión, resuelto, rechazado)
- Reportes por nivel de riesgo (bajo, medio, alto, crítico)
- Gráficos visuales de distribución

---

### 🗺️ Mapa interactivo

- Visualiza la ubicación de todos los reportes sobre el mapa de la mina
- Cada punto muestra el nivel de riesgo con colores
- Permite ver el detalle de cada reporte desde el mapa

---

## Estructura del proyecto

```
Taller/
├── backend/
│   ├── apps/
│   │   ├── users/          → usuarios y autenticación JWT
│   │   ├── reports/        → reportes de peligros
│   │   ├── notifications/  → alertas automáticas
│   │   └── cameras/        → cámaras y capturas IA
│   ├── core/
│   │   ├── settings.py     → configuración global
│   │   └── urls.py         → rutas principales
│   ├── microservice/       → FastAPI (análisis IA de cámaras)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
└── frontend/
    ├── index.html          → login
    ├── registro.html       → registro de usuario
    ├── dashboard.html      → estadísticas y KPIs
    ├── reportes.html       → gestión de reportes
    ├── mapa.html           → mapa interactivo
    └── js/                 → lógica del frontend
```

---

## API REST — Endpoints principales

A continuación se documentan los endpoints más relevantes: método HTTP, parámetros que aceptan y ejemplos de petición/respuesta. Todas las rutas (excepto login y registro) requieren autenticación JWT enviando el header:

```
Authorization: Bearer <access_token>
```

### 🔑 Autenticación

#### `POST /api/auth/login/`
Inicia sesión y devuelve los tokens JWT junto con los datos del usuario.

**Body (JSON):**
```json
{
    "username": "AdminLuis",
    "password": "********"
}
```

**Respuesta `200 OK`:**
```json
{
    "access": "eyJhbGciOiJIUzI1NiIs...",
    "refresh": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
        "id": 4,
        "username": "AdminLuis",
        "email": "luis@ejemplo.com",
        "first_name": "Luis Felipe",
        "last_name": "Juárez Torres",
        "role": "supervisor",
        "phone": null,
        "foto": "https://res.cloudinary.com/.../foto.jpg",
        "faena": "Mina Norte"
    }
}
```

**Respuesta `401 Unauthorized`** (credenciales incorrectas):
```json
{ "detail": "No active account found with the given credentials" }
```

#### `POST /api/auth/refresh/`
Renueva el `access token` usando el `refresh token`.

**Body:**
```json
{ "refresh": "eyJhbGciOiJIUzI1NiIs..." }
```

**Respuesta `200 OK`:**
```json
{ "access": "eyJhbGciOiJIUzI1NiIs..." }
```

### 👤 Usuarios

#### `POST /api/users/`
Registra un nuevo usuario. No requiere autenticación. Acepta `multipart/form-data` (por la foto de perfil).

**Parámetros (form-data):**

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `username` | string | Sí | Nombre de usuario para iniciar sesión |
| `email` | string | Sí | Correo electrónico |
| `password` | string | Sí | Mínimo 6 caracteres |
| `first_name` | string | No | Nombre completo |
| `role` | string | Sí | `worker` o `supervisor` |
| `phone` | string | No | Teléfono de contacto |
| `foto` | file | No | Imagen de perfil (jpg/png/webp) |
| `faena` | string | No | Nombre de la faena/mina |

**Respuesta `201 Created`:**
```json
{
    "id": 12,
    "username": "jperez",
    "email": "jperez@ejemplo.com",
    "first_name": "Juan Pérez",
    "last_name": "",
    "role": "worker",
    "phone": null,
    "foto": null,
    "faena": null
}
```

#### `GET /api/users/me/`
Devuelve los datos del usuario autenticado. Requiere JWT. Misma estructura que el campo `user` del login.

#### `PATCH /api/users/profile/`
Edita el perfil del usuario autenticado.

**Body de ejemplo (campos opcionales):**
```json
{ "first_name": "Juan Pérez Soto", "phone": "+56912345678" }
```

**Respuesta `200 OK`:** el usuario actualizado, mismo formato que `GET /api/users/me/`.

### ⚠️ Reportes

#### `GET /api/reports/`
Lista los reportes, paginados de a 10. Los **trabajadores** ven solo los suyos; **supervisores y admins** ven todos (`get_queryset` filtra automáticamente según `request.user.role`).

**Parámetros de consulta (query params, todos opcionales):**

| Parámetro | Ejemplo | Descripción |
|---|---|---|
| `risk_level` | `?risk_level=high` | Filtra por nivel de riesgo: `low`, `medium`, `high`, `critical` |
| `status` | `?status=pending` | Filtra por estado: `pending`, `in_review`, `resolved`, `rejected` |
| `created_after` | `?created_after=2026-05-01` | Reportes creados desde esta fecha (incluida) |
| `created_before` | `?created_before=2026-05-31` | Reportes creados hasta esta fecha (incluida) |
| `worker` | `?worker=3` | Filtra por ID de trabajador (uso típico de supervisores) |
| `ordering` | `?ordering=-created_at` | Ordena por `created_at`, `risk_level` o `status` (anteponer `-` para descendente) |
| `page` | `?page=2` | Número de página del listado |

**Ejemplo de petición combinando filtros:**
```
GET /api/reports/?risk_level=high&status=pending&ordering=-created_at
```

**Respuesta `200 OK`:**
```json
{
    "count": 23,
    "next": "https://taller2webmovil-production.up.railway.app/api/reports/?page=2",
    "previous": null,
    "results": [
        {
            "id": 45,
            "worker": 7,
            "worker_name": "Juan Pérez",
            "description": "Cable suelto cerca de la cinta transportadora",
            "image": "https://res.cloudinary.com/.../reporte45.jpg",
            "location_x": 120,
            "location_y": 80,
            "location_desc": "Sector Norte - Nivel 2",
            "risk_level": "high",
            "risk_label": "Alto",
            "status": "pending",
            "status_label": "Pendiente",
            "created_at": "2026-06-05T14:32:00Z",
            "updated_at": "2026-06-05T14:32:00Z"
        }
    ]
}
```

#### `POST /api/reports/`
Crea un nuevo reporte. El campo `worker` se asigna automáticamente al usuario autenticado (no se envía en el body).

**Body (multipart/form-data):**

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `description` | string | Sí | Descripción del hallazgo |
| `image` | file | No | Imagen del hallazgo (máx. 5 MB; jpg, png o webp) |
| `location_x`, `location_y` | número | No | Coordenadas seleccionadas en el mapa de la faena |
| `location_desc` | string | No | Descripción textual de la ubicación |
| `risk_level` | string | Sí | `low`, `medium`, `high` o `critical` |

**Respuesta `201 Created`:** el reporte creado (mismo formato que un elemento de `results` en el listado).

#### `GET /api/reports/{id}/`
Devuelve el detalle completo de un reporte. Solo accesible para el dueño del reporte o un supervisor (`IsOwnerOrSupervisor`).

#### `PATCH /api/reports/{id}/`
Actualiza un reporte. El serializer que se usa cambia según el rol de quien edita:
- **Supervisor:** solo puede modificar `status` y `risk_level` (`ReportStatusSerializer`) — es como se gestiona el seguimiento de un hallazgo.
- **Dueño del reporte (trabajador):** puede editar los datos originales del reporte (descripción, imagen, ubicación, etc.).

**Body de ejemplo (supervisor actualizando estado y riesgo):**
```json
{ "status": "resolved", "risk_level": "medium" }
```

**Respuesta `200 OK`:** el reporte actualizado.

**Respuesta `403 Forbidden`** (si alguien sin permiso intenta editar):
```json
{ "detail": "You do not have permission to perform this action." }
```

#### `DELETE /api/reports/{id}/`
Elimina un reporte. Permitido para el dueño del reporte o un supervisor.

**Respuesta:** `204 No Content` (sin cuerpo)

#### `GET /api/reports/stats/`
Devuelve contadores agregados para las tarjetas KPI y los gráficos del dashboard. Los supervisores ven estadísticas globales; los trabajadores solo las de sus propios reportes.

**Respuesta `200 OK`:**
```json
{
    "total": 23,
    "pending": 8,
    "in_review": 5,
    "resolved": 9,
    "rejected": 1,
    "low": 6,
    "medium": 9,
    "high": 6,
    "critical": 2
}
```

### 🔔 Notificaciones

#### `GET /api/notifications/`
Lista las notificaciones del usuario autenticado, de la más reciente a la más antigua. Solo devuelve las que tienen a ese usuario como `recipient`.

**Parámetros de consulta:**

| Parámetro | Ejemplo | Descripción |
|---|---|---|
| `unread` | `?unread=true` | Si se incluye con valor `true`, devuelve solo las notificaciones no leídas |

**Respuesta `200 OK`:**
```json
[
    {
        "id": 18,
        "message": "⚠️ Nuevo reporte de riesgo ALTO registrado por Juan Pérez. Zona: Sector Norte - Nivel 2. Descripción: Cable suelto cerca de la cinta transportadora",
        "level": "warning",
        "is_read": false,
        "report": 45,
        "report_description": "Cable suelto cerca de la cinta transportadora",
        "report_risk": "high",
        "created_at": "2026-06-05T14:32:05Z"
    }
]
```

#### `GET /api/notifications/unread-count/`
Devuelve cuántas notificaciones sin leer tiene el usuario — útil para el badge de la campanita en la interfaz.

**Respuesta `200 OK`:**
```json
{ "unread": 4 }
```

#### `PATCH /api/notifications/{id}/read/`
Marca una notificación específica como leída.

**Respuesta `200 OK`:**
```json
{ "message": "Notificación marcada como leída." }
```

**Respuesta `404 Not Found`** (si la notificación no existe o no pertenece al usuario):
```json
{ "error": "Notificación no encontrada." }
```

#### `POST /api/notifications/read-all/`
Marca todas las notificaciones sin leer del usuario autenticado como leídas.

**Respuesta `200 OK`:**
```json
{ "message": "6 notificación(es) marcada(s) como leídas." }
```

### 🎥 Cámaras

#### `GET /api/cameras/`
Lista las cámaras registradas en el sistema (zona, nombre, última captura, etc.).

#### `GET /api/cameras/{id}/captures/`
Devuelve el historial de capturas analizadas por IA de una cámara específica.

**Respuesta `200 OK`:**
```json
[
    {
        "id": 102,
        "camera": 3,
        "image": "https://res.cloudinary.com/.../captura102.jpg",
        "ai_result": { "detected_hazards": ["persona sin casco"], "confidence": 92.5 },
        "risk_level": "high",
        "confidence": 92.5,
        "created_at": "2026-06-05T10:15:00Z"
    }
]
```

#### `POST /api/cameras/capture/`
Endpoint interno que usa el microservicio FastAPI para enviar a Django el resultado del análisis de IA de una nueva captura. Si el riesgo es `high` o `critical`, dispara automáticamente notificaciones para todos los supervisores activos.

---

## Tecnologías utilizadas

| Capa | Tecnología |
|------|-----------|
| Frontend | HTML5, Tailwind CSS, JavaScript vanilla |
| API principal | Python 3.13, Django 6, Django REST Framework |
| Microservicio IA | FastAPI, Uvicorn |
| Base de datos | PostgreSQL |
| Almacenamiento imágenes | Cloudinary |
| Autenticación | JWT (SimpleJWT) |
| Producción API | Railway + Docker |
| Producción IA | Render |
| Producción Frontend | Netlify |
