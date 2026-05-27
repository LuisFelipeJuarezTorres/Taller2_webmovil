# Guía de Despliegue — Seguridad Minera

## Arquitectura en producción

```
[Frontend — Netlify / GitHub Pages]
           │  HTTPS
           ▼
[Django API — Railway]  ←──  [PostgreSQL — Railway Plugin]
           │  HTTP interno
           ▼
[FastAPI IA — Render]
           │
[Cloudinary — Imágenes]
```

---

## PASO 1 — Subir el código a GitHub

1. Crear repositorio en GitHub (ej: `seguridad-minera-backend`)
2. Desde la carpeta `backend/`:
```bash
git init
git add .
git commit -m "Initial backend"
git remote add origin https://github.com/TU_USUARIO/seguridad-minera-backend.git
git push -u origin main
```

>Verifica que `.gitignore` excluya `.env` y `venv/` antes de hacer push.

---

## PASO 2 — Desplegar Django en Railway

### 2.1 Crear proyecto
1. Ir a [railway.app](https://railway.app) → **New Project**
2. Seleccionar **Deploy from GitHub repo**
3. Elegir `seguridad-minera-backend`
4. Railway detecta el `Dockerfile` automáticamente

### 2.2 Agregar PostgreSQL
1. En el proyecto Railway → **+ New** → **Database** → **PostgreSQL**
2. Railway crea la BD y genera `DATABASE_URL` automáticamente
3. Ir a **Variables** del servicio Django → verificar que `DATABASE_URL` esté disponible

### 2.3 Configurar variables de entorno
En Railway → servicio Django → pestaña **Variables** → agregar:

| Variable | Valor |
|---|---|
| `SECRET_KEY` | Generar en https://djecrety.ir/ |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | `tu-app.up.railway.app` |
| `CLOUDINARY_CLOUD_NAME` | (desde Cloudinary dashboard) |
| `CLOUDINARY_API_KEY` | (desde Cloudinary dashboard) |
| `CLOUDINARY_API_SECRET` | (desde Cloudinary dashboard) |
| `FASTAPI_URL` | `https://seguridad-minera-ia.onrender.com` (agregar después) |
| `CORS_ALLOWED_ORIGINS` | URL de tu frontend (ej: `https://tu-front.netlify.app`) |
| `CSRF_TRUSTED_ORIGINS` | `https://tu-app.up.railway.app` |

### 2.4 Verificar despliegue
- Railway construye la imagen Docker y ejecuta automáticamente:
  ```
  python manage.py migrate
  python manage.py collectstatic
  gunicorn core.wsgi:application
  ```
- Abrir: `https://tu-app.up.railway.app/api/auth/login/`
- Debe responder con `{"detail": "Método \"GET\" no está permitido."}` → ✅ correcto

---

## PASO 3 — Desplegar FastAPI en Render

### 3.1 Subir microservicio a GitHub
Opción A — mismo repositorio, carpeta `microservice/`:
```bash
# Ya está incluido en el repo del backend
```
Opción B — repositorio separado:
```bash
cd microservice/
git init && git add . && git commit -m "FastAPI microservice"
git remote add origin https://github.com/TU_USUARIO/seguridad-minera-ia.git
git push -u origin main
```

### 3.2 Crear servicio en Render
1. Ir a [render.com](https://render.com) → **New** → **Web Service**
2. Conectar el repositorio
3. Configurar:
   - **Root Directory**: `microservice` (si está en el mismo repo)
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Free

### 3.3 Configurar variables en Render
| Variable | Valor |
|---|---|
| `DJANGO_URL` | `https://tu-app.up.railway.app` |

### 3.4 Verificar
- Abrir: `https://seguridad-minera-ia.onrender.com/health/`
- Debe responder: `{"status": "ok", ...}`
- Swagger UI: `https://seguridad-minera-ia.onrender.com/docs`

---

## PASO 4 — Actualizar FASTAPI_URL en Railway
Una vez que Render te dé la URL del microservicio:
1. Railway → Variables → actualizar `FASTAPI_URL=https://seguridad-minera-ia.onrender.com`
2. Railway redeploya automáticamente

---

## PASO 5 — Conectar el frontend

En `frontend/js/api.js`, cambiar:
```javascript
// Antes (desarrollo)
const BASE_URL = "http://localhost:8000/api";

// Después (producción)
const BASE_URL = "https://tu-app.up.railway.app/api";
```

Luego subir el frontend a **Netlify** o **GitHub Pages**:
- Netlify: arrastrar la carpeta `frontend/` en [netlify.com/drop](https://app.netlify.com/drop)
- GitHub Pages: subir `frontend/` al repo y activar Pages

---

## Checklist final antes de la evaluación

- [ ] `GET  https://tu-app.up.railway.app/api/auth/login/` responde (POST funcionará con body)
- [ ] `GET  https://tu-app.up.railway.app/api/reports/stats/` (con token JWT)
- [ ] `POST https://tu-app.up.railway.app/api/reports/` crea reporte
- [ ] `GET  https://seguridad-minera-ia.onrender.com/health/` responde OK
- [ ] `GET  https://seguridad-minera-ia.onrender.com/docs` muestra Swagger
- [ ] Frontend conectado a la URL de Railway (no localhost)

---

## Crear superusuario en producción

Una vez desplegado en Railway, desde la terminal del servicio:
```bash
python manage.py createsuperuser
```
O via Railway CLI:
```bash
railway run python manage.py createsuperuser
```
