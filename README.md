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

### Autenticación
```
POST /api/auth/login/       → iniciar sesión (devuelve token JWT)
POST /api/auth/refresh/     → renovar token
```

### Usuarios
```
POST  /api/users/           → registrar usuario
GET   /api/users/me/        → ver mi perfil
PATCH /api/users/profile/   → editar perfil
```

### Reportes
```
GET    /api/reports/         → listar reportes
POST   /api/reports/         → crear reporte
PATCH  /api/reports/{id}/    → editar reporte
GET    /api/reports/stats/   → estadísticas
```

### Notificaciones
```
GET  /api/notifications/              → mis notificaciones
GET  /api/notifications/unread-count/ → cantidad sin leer
POST /api/notifications/read-all/     → marcar todas como leídas
```

### Cámaras
```
GET /api/cameras/                  → listar cámaras
GET /api/cameras/{id}/captures/    → historial de análisis de una cámara
```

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
