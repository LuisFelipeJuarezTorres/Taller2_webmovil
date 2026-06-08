# Sistema de Seguridad Minera | Eros Cortes, Luis Juarez, Lucas trujillo

Proyecto del Taller 2: una aplicación web pensada para que los trabajadores de una faena minera puedan reportar condiciones de riesgo (cables sueltos, derrumbes, falta de equipo de protección, etc.) y para que los supervisores hagan seguimiento de esos reportes desde un panel centralizado. Además, hay un módulo de cámaras que analiza imágenes con IA y avisa automáticamente cuando detecta algo peligroso.

El proyecto se divide en tres partes:
- **Backend / API**: Django REST Framework, encargado de usuarios, reportes, notificaciones y cámaras.
- **Microservicio de IA**: FastAPI, que recibe las imágenes de las cámaras y devuelve un análisis de riesgo.
- **Frontend**: HTML + Tailwind CSS + JavaScript "vanilla" (sin frameworks), consumiendo la API mediante fetch.

> **Sobre el microservicio de IA:** la estructura completa ya está hecha y funciona — recibe la imagen, calcula un nivel de riesgo, una lista de peligros detectados y le avisa a Django, que dispara las notificaciones a los supervisores. Lo que todavía falta por implementar es el modelo de visión computacional real (algo tipo YOLO o ResNet entrenado para detectar peligros en faenas mineras); por ahora el análisis lo genera `analyzer.py` con reglas simples más algo de aleatoriedad, a modo de simulación, para poder probar todo el flujo de punta a punta. Tampoco está desplegado en Render todavía, así que para probarlo hay que correrlo en local (ver más abajo).

---

## Demo en producción

Si quieren ver el proyecto funcionando sin instalar nada, está desplegado en:

| Servicio | URL | ¿Qué es? |
|----------|-----|----------|
| Frontend | https://webmobil.netlify.app | La app web tal cual la vería un usuario final |
| API (Railway) | https://taller2webmovil-production.up.railway.app/api | El backend, para probar endpoints directo (Postman, navegador, etc.) |
| Panel Admin (Railway) | https://taller2webmovil-production.up.railway.app/admin/ | Panel de administración de Django |

Las credenciales de prueba se las pasamos por el grupo, no las dejamos acá por seguridad.

---

## Antes de instalar, necesitan tener

- Python 3.13 o superior
- PostgreSQL instalado y corriendo
- VS Code con la extensión **Live Server** (para el frontend)
- Git

---

## Cómo instalar el proyecto en su computador

### 1. Clonar el repo

```bash
git clone https://github.com/LuisFelipeJuarezTorres/Taller2_webmovil.git
cd Taller2_webmovil
```

### 2. Crear el entorno virtual e instalar las dependencias del backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 3. Configurar las variables de entorno

Copien el archivo de ejemplo:

```powershell
copy .env.example .env
```

Y completen el `.env` con sus propios datos locales:

```
SECRET_KEY=cualquier-texto-largo-y-aleatorio
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=seguridad_minera
DB_USER=postgres
DB_PASSWORD=la-contraseña-de-su-postgres
DB_HOST=localhost
DB_PORT=5432

CLOUDINARY_CLOUD_NAME=su_cloud_name
CLOUDINARY_API_KEY=su_api_key
CLOUDINARY_API_SECRET=su_api_secret

FASTAPI_URL=http://localhost:8001
INTERNAL_API_KEY=minera-internal-key-2026
CORS_ALLOWED_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
CSRF_TRUSTED_ORIGINS=http://localhost:8000
```

Para Cloudinary (donde se guardan las fotos de perfil e imágenes de los reportes), creen una cuenta gratis en [cloudinary.com](https://cloudinary.com) y saquen las tres credenciales desde el Dashboard.

### 4. Crear la base de datos

Con pgAdmin o por consola con psql:

```sql
CREATE DATABASE seguridad_minera;
```

### 5. Correr las migraciones

```powershell
.\venv\Scripts\python.exe manage.py migrate
```

### 6. Crear su propio superusuario

```powershell
.\venv\Scripts\python.exe manage.py createsuperuser
```

Les va a pedir username, correo y contraseña — anótenlos porque con eso entran al panel de admin (`/admin/`).

---

## Cómo levantar el proyecto para desarrollar

Hay que tener **3 cosas corriendo al mismo tiempo**: el backend de Django, el microservicio de FastAPI y el frontend. Lo más cómodo es abrir 2 terminales más Live Server.

**Terminal 1 — Django:**
```powershell
cd backend
.\venv\Scripts\python.exe manage.py runserver
```
Queda corriendo en `http://localhost:8000`

**Terminal 2 — FastAPI:**
```powershell
cd backend\microservice
..\venv\Scripts\uvicorn.exe main:app --reload --port 8001
```
Queda corriendo en `http://localhost:8001`

**Frontend:**
Abran la carpeta `frontend/` en VS Code, clic derecho sobre `index.html` y "Open with Live Server". Va a abrir algo como `http://localhost:5500` o `http://127.0.0.1:5500`.

> Ojo con esto: el archivo `frontend/js/api.js` tiene la constante `BASE_URL` apuntando a la API en producción (Railway). Si quieren que el frontend hable con su backend local en vez del de producción, tendrían que cambiar esa URL a `http://localhost:8000/api`. Para la mayoría de las pruebas no hace falta — pueden dejar todo apuntando a producción y solo levantar el frontend localmente.

---

## Mapa de URLs del proyecto

Esta sección la dejamos para que cualquiera del equipo pueda ubicarse rápido, tanto en el frontend como en la API. Está separada en local y producción.

### Páginas del frontend

| Página | Para qué sirve |
|--------|----------------|
| `index.html` | Login |
| `registro.html` | Crear una cuenta nueva (trabajador o supervisor) |
| `dashboard.html` | Panel principal: estadísticas, gráficos, reportes recientes con filtros, notificaciones |
| `reportes.html` | Formulario para crear un reporte de hallazgo |
| `mis_reportes.html` | Listado completo (paginado) de reportes — los propios si eres trabajador, todos si eres supervisor |
| `mapa.html` | Selector de ubicación sobre el mapa de la faena |

En local corren detrás de Live Server (`http://localhost:5500/dashboard.html`, por ejemplo). En producción están todas bajo `https://webmobil.netlify.app/`.

### Endpoints de la API (Django)

Todas estas rutas van después de la base de la API. En local sería `http://localhost:8000/api/...` y en producción `https://taller2webmovil-production.up.railway.app/api/...`.

| Método | Endpoint | Qué hace |
|--------|----------|----------|
| POST | `/api/auth/login/` | Inicia sesión, devuelve tokens JWT + datos del usuario |
| POST | `/api/auth/refresh/` | Renueva el access token |
| POST | `/api/users/` | Registra un usuario nuevo |
| GET | `/api/users/list/` | Lista usuarios (uso administrativo) |
| GET | `/api/users/me/` | Devuelve el perfil del usuario logueado |
| GET / PATCH | `/api/users/profile/` | Ver / editar el propio perfil |
| GET / POST | `/api/reports/` | Listar reportes (con filtros y paginación) / crear uno nuevo |
| GET / PATCH / DELETE | `/api/reports/{id}/` | Ver, editar o borrar un reporte puntual |
| GET | `/api/reports/stats/` | Estadísticas para las tarjetas y gráficos del dashboard |
| GET | `/api/notifications/` | Notificaciones del usuario logueado |
| GET | `/api/notifications/unread-count/` | Cuántas notificaciones sin leer tiene (para el badge) |
| PATCH | `/api/notifications/{id}/read/` | Marca una notificación como leída |
| POST | `/api/notifications/read-all/` | Marca todas como leídas |
| GET / POST | `/api/cameras/` | Listar cámaras / registrar una nueva |
| GET / PUT / DELETE | `/api/cameras/{id}/` | Ver, editar o eliminar una cámara |
| GET | `/api/cameras/{id}/captures/` | Historial de capturas analizadas de una cámara |
| POST | `/api/cameras/capture/` | Endpoint interno que usa FastAPI para enviarle a Django el resultado del análisis |

Más abajo, en la sección "API REST — Endpoints principales", dejamos documentados con más detalle (parámetros, ejemplos de body y de respuesta) los que más se usan desde el frontend.

### Otras URLs que conviene tener a mano

| URL local | URL en producción | Qué es |
|-----------|-------------------|--------|
| `http://localhost:8000/admin/` | `.../admin/` | Panel de administración de Django |
| `http://localhost:8001/docs` | — (Render aún en proceso) | Documentación interactiva (Swagger) del microservicio FastAPI |
| `http://localhost:5500` | `https://webmobil.netlify.app` | La app web completa |

---

## Qué hace el sistema, por rol

El sistema reconoce tres roles, y cada uno ve cosas distintas:

**Trabajador**
- Crea reportes: descripción, foto, nivel de riesgo y ubicación marcada en el mapa
- Ve únicamente sus propios reportes (en el dashboard y en "Mis Reportes"), con su estado actual

**Supervisor**
- Ve TODOS los reportes del sistema, no solo los suyos
- Puede entrar al detalle de cualquier reporte y cambiar su estado (`Pendiente` → `En revisión` → `Resuelto` / `Rechazado`) y su nivel de riesgo
- Recibe notificaciones automáticas cuando se genera un reporte de riesgo alto o crítico, o cuando una cámara detecta algo peligroso

**Admin**
- Acceso total vía Django Admin: gestión de usuarios, cámaras, reportes, notificaciones, en fin, todo lo que hay en la base de datos

### Notificaciones automáticas

Cada vez que se crea un reporte con nivel de riesgo **Alto** o **Crítico**, el sistema dispara automáticamente una notificación para todos los supervisores activos (no para el trabajador que lo creó — el flujo de alertas está pensado para que llegue a quien debe tomar acción). Lo mismo pasa cuando una cámara detecta un peligro mediante el análisis de IA. Desde el panel de notificaciones (la campanita del header) se pueden revisar, marcar como leídas una por una o todas de una vez.

### Cámaras y análisis automático con IA

Las cámaras instaladas en distintas zonas mandan sus capturas al microservicio de FastAPI, que analiza la imagen, detecta posibles peligros y le devuelve a Django un nivel de riesgo más un porcentaje de confianza. Si ese riesgo resulta alto o crítico, Django guarda el registro y dispara las notificaciones a los supervisores, igual que con los reportes manuales.

Importante: todo ese flujo (cámara → FastAPI → Django → notificaciones) ya está armado y funcionando de punta a punta, pero el "cerebro" que analiza la imagen todavía es una simulación (`analyzer.py` arma un resultado con reglas simples y algo de azar, no un modelo entrenado de visión computacional). Esa es la parte que queda pendiente de implementar con un modelo real — la base ya está lista para enchufarlo ahí.

### Dashboard

Muestra en tiempo real el total de reportes, cuántos hay por estado y por nivel de riesgo, junto con dos gráficos (uno tipo dona para riesgo, uno de barras para estado). También está la lista de reportes recientes, que se puede filtrar por riesgo, estado y rango de fechas, y al hacer clic en cualquiera se abre un modal con el detalle completo (incluyendo el punto exacto marcado en el mapa).

### Mapa interactivo

Sirve principalmente para que el trabajador marque con un clic dónde ocurrió el hallazgo al crear un reporte — el sistema calcula automáticamente en qué sector cayó el punto (Norte/Sur, Este/Oeste) y guarda esa zona junto con las coordenadas. Después, desde el detalle de cualquier reporte, se puede ver ese mismo mapa con el punto marcado.

---

## Estructura del proyecto

```
Taller/
├── backend/
│   ├── apps/
│   │   ├── users/          → usuarios, roles y autenticación JWT
│   │   ├── reports/        → reportes de hallazgos
│   │   ├── notifications/  → notificaciones automáticas
│   │   └── cameras/        → cámaras y análisis de capturas con IA
│   ├── core/
│   │   ├── settings.py     → configuración general del proyecto
│   │   └── urls.py         → rutas principales (incluye las de cada app)
│   ├── microservice/       → FastAPI, microservicio de análisis con IA
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
└── frontend/
    ├── index.html          → login
    ├── registro.html       → registro de usuarios
    ├── dashboard.html      → panel principal con estadísticas y reportes
    ├── reportes.html       → formulario para crear reportes
    ├── mis_reportes.html   → listado completo y paginado de reportes
    ├── mapa.html           → selección de ubicación en el mapa
    └── js/                 → toda la lógica del frontend (api.js, auth.js, dashboard.js, etc.)
```

---

## API REST — Endpoints principales

Acá documentamos con más detalle los endpoints que más se usan desde el frontend: qué método usan, qué parámetros aceptan y cómo se ven sus respuestas. Salvo el login y el registro, todas las rutas necesitan el token JWT en el header:

```
Authorization: Bearer <access_token>
```

### Autenticación

#### `POST /api/auth/login/`
Recibe usuario y contraseña, devuelve los tokens JWT junto con los datos básicos del usuario (esto último lo agregamos extendiendo el serializer de SimpleJWT para no tener que hacer una segunda petición a `/me/` después de loguearse).

Body:
```json
{
    "username": "AdminLuis",
    "password": "********"
}
```

Respuesta `200 OK`:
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

Si las credenciales están malas, devuelve `401`:
```json
{ "detail": "No active account found with the given credentials" }
```

#### `POST /api/auth/refresh/`
Cuando el access token expira, se manda el refresh token acá y devuelve uno nuevo.

```json
// body
{ "refresh": "eyJhbGciOiJIUzI1NiIs..." }

// respuesta
{ "access": "eyJhbGciOiJIUzI1NiIs..." }
```

### Usuarios

#### `POST /api/users/`
Registro de cuenta nueva. No requiere estar logueado. Va como `multipart/form-data` porque se puede mandar la foto de perfil junto con los demás datos.

| Campo | Tipo | ¿Obligatorio? | Descripción |
|---|---|---|---|
| `username` | texto | sí | con esto inicia sesión después |
| `email` | texto | sí | correo |
| `password` | texto | sí | mínimo 6 caracteres |
| `first_name` | texto | no | nombre completo |
| `role` | texto | sí | `worker` o `supervisor` |
| `phone` | texto | no | teléfono |
| `foto` | archivo | no | jpg, png o webp |
| `faena` | texto | no | nombre de la mina/faena |

Devuelve `201` con el usuario recién creado (sin la contraseña, obviamente):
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
Devuelve los datos del usuario que está logueado (necesita el token). La respuesta tiene la misma forma que el campo `user` del login.

#### `GET` / `PATCH /api/users/profile/`
Para ver o actualizar el propio perfil. Con PATCH se mandan solo los campos que se quieren cambiar, por ejemplo:
```json
{ "first_name": "Juan Pérez Soto", "phone": "+56912345678" }
```

### Reportes

#### `GET /api/reports/`
Lista los reportes, paginados de a 10 (paginación estándar de DRF). Acá está la parte más interesante: el queryset cambia según el rol del usuario que pregunta — si sos trabajador, te devuelve solo tus reportes; si sos supervisor o admin, te devuelve todos. Esto pasa automático en el backend, el frontend no tiene que preocuparse de filtrar nada.

Se le pueden agregar estos parámetros por la URL (todos opcionales, y se pueden combinar):

| Parámetro | Ejemplo | Para qué sirve |
|---|---|---|
| `risk_level` | `?risk_level=high` | filtra por riesgo: `low`, `medium`, `high`, `critical` |
| `status` | `?status=pending` | filtra por estado: `pending`, `in_review`, `resolved`, `rejected` |
| `created_after` | `?created_after=2026-05-01` | reportes creados desde esa fecha |
| `created_before` | `?created_before=2026-05-31` | reportes creados hasta esa fecha |
| `worker` | `?worker=3` | filtra por id del trabajador (lo usan más los supervisores) |
| `ordering` | `?ordering=-created_at` | para ordenar resultados (el `-` es para orden descendente) |
| `page` | `?page=2` | número de página |

Por ejemplo, para pedir los reportes de riesgo alto que están pendientes, ordenados del más nuevo al más viejo:
```
GET /api/reports/?risk_level=high&status=pending&ordering=-created_at
```

La respuesta viene en el formato típico de paginación de DRF:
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
            "location_x": 32.5,
            "location_y": 67.8,
            "location_desc": "Sector Sur-Oeste",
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
Crea un reporte. El campo `worker` no se manda — el backend lo asigna solo, tomando al usuario que está logueado.

| Campo | Tipo | ¿Obligatorio? | Descripción |
|---|---|---|---|
| `description` | texto | sí | qué se encontró |
| `image` | archivo | no | máximo 5 MB, jpg/png/webp |
| `location_x`, `location_y` | número | no | coordenadas del punto marcado en el mapa (en porcentaje) |
| `location_desc` | texto | no | descripción de la zona (el frontend la genera sola a partir de las coordenadas) |
| `risk_level` | texto | sí | `low`, `medium`, `high` o `critical` |

Devuelve `201` con el reporte recién creado, en el mismo formato de arriba.

#### `GET /api/reports/{id}/`
Trae el detalle completo de un reporte puntual. Solo lo puede ver el dueño del reporte o un supervisor — si cualquier otro trabajador intenta entrar a un reporte ajeno por su ID, el permiso `IsOwnerOrSupervisor` se lo bloquea con un `403`.

#### `PATCH /api/reports/{id}/`
Edita un reporte, pero lo que se puede cambiar depende de quién lo edite:
- Si es **supervisor**, solo puede tocar `status` y `risk_level` — básicamente, gestionar el seguimiento del hallazgo, no reescribirlo.
- Si es el **dueño** (el trabajador que lo creó), puede editar los datos originales (descripción, imagen, ubicación, etc.).

Ejemplo típico de un supervisor marcando un reporte como resuelto y bajándole el nivel de riesgo:
```json
{ "status": "resolved", "risk_level": "medium" }
```

Si alguien sin permiso intenta editar, recibe:
```json
{ "detail": "You do not have permission to perform this action." }
```

#### `DELETE /api/reports/{id}/`
Borra un reporte. Lo puede hacer el dueño o un supervisor. Responde `204 No Content`, sin cuerpo.

#### `GET /api/reports/stats/`
Devuelve los números que alimentan las tarjetas y los gráficos del dashboard (totales por estado y por nivel de riesgo). Igual que en el listado, un supervisor ve los números globales y un trabajador solo ve los suyos.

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

### Notificaciones

#### `GET /api/notifications/`
Lista las notificaciones del usuario logueado, las más nuevas primero. Solo trae las que le pertenecen a él (las que tienen su usuario como `recipient`). Se le puede agregar `?unread=true` para que devuelva solo las que no se han leído.

```json
[
    {
        "id": 18,
        "message": "Nuevo reporte de riesgo ALTO registrado por Juan Pérez. Zona: Sector Sur-Oeste. Descripción: Cable suelto cerca de la cinta transportadora",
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
Solo devuelve un número — cuántas notificaciones sin leer tiene el usuario. Es lo que usa el badge rojo de la campanita en el header.

```json
{ "unread": 4 }
```

#### `PATCH /api/notifications/{id}/read/`
Marca como leída una notificación puntual.
```json
{ "message": "Notificación marcada como leída." }
```

#### `POST /api/notifications/read-all/`
Marca todas las notificaciones del usuario como leídas de una sola vez.
```json
{ "message": "6 notificación(es) marcada(s) como leídas." }
```

### Cámaras

#### `GET /api/cameras/`
Lista las cámaras registradas (zona, nombre, última vez que mandaron una captura, etc.).

#### `GET /api/cameras/{id}/captures/`
Devuelve el historial de capturas que esa cámara mandó, junto con el análisis de IA de cada una.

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
Este es un endpoint "interno": no lo usa el frontend, sino el microservicio de FastAPI para avisarle a Django el resultado del análisis de cada captura. Si detecta riesgo alto o crítico, automáticamente se generan las notificaciones para los supervisores — el mismo mecanismo que con los reportes manuales, solo que disparado desde otro lugar.

---

## Tecnologías que usamos

| Parte | Tecnología |
|------|-----------|
| Frontend | HTML5, Tailwind CSS, JavaScript puro (sin frameworks) |
| API principal | Python 3.13, Django 6, Django REST Framework |
| Microservicio de IA | FastAPI + Uvicorn |
| Base de datos | PostgreSQL |
| Imágenes | Cloudinary |
| Autenticación | JWT con SimpleJWT |
| Despliegue API | Railway (con Docker) |
| Despliegue IA | Render (pendiente — el microservicio se prueba en local por ahora) |
| Despliegue Frontend | Netlify |
