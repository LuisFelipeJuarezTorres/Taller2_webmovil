# Cómo desplegamos el proyecto

Esta guía resume los pasos que seguimos para subir el proyecto a producción, por si alguien del equipo necesita repetir el proceso (por ejemplo, si hay que recrear el proyecto en Railway o mover el frontend a otra cuenta de Netlify).

Así quedó armado actualmente:

```
Frontend (Netlify) → API Django (Railway + PostgreSQL) → Microservicio FastAPI (local, Render pendiente)
                                                              ↓
                                                         Cloudinary (imágenes)
```

Vale la pena aclarar de entrada: **el microservicio de FastAPI todavía no está desplegado**, lo seguimos corriendo en local para las pruebas. La parte que sí está completa y en producción es el backend de Django (en Railway, con su base de datos PostgreSQL) y el frontend (en Netlify).

---

## 1. Subir el código a GitHub

Si están empezando de cero con un repositorio nuevo:

```bash
git init
git add .
git commit -m "Versión inicial del backend"
git remote add origin https://github.com/SU_USUARIO/su-repositorio.git
git push -u origin main
```

Antes de hacer el primer push, revisen que el `.gitignore` esté excluyendo `.env` y la carpeta `venv/` — subir esos archivos por accidente expone contraseñas y deja basura innecesaria en el repo.

---

## 2. Desplegar Django en Railway

### Crear el proyecto

Entrar a [railway.app](https://railway.app), darle a **New Project** y elegir **Deploy from GitHub repo**, seleccionando el repositorio del backend. Railway detecta solo el `Dockerfile` que ya tenemos en `backend/`, así que no hay que configurar nada raro ahí.

### Agregar la base de datos

Dentro del proyecto, click en **+ New** → **Database** → **PostgreSQL**. Railway crea la base y genera la variable `DATABASE_URL` automáticamente — no hace falta copiarla a mano, el servicio de Django la toma sola desde sus variables de entorno.

### Variables de entorno

En el servicio de Django, pestaña **Variables**, hay que agregar lo siguiente:

| Variable | De dónde sale |
|---|---|
| `SECRET_KEY` | Se puede generar una en https://djecrety.ir/ |
| `DEBUG` | `False` (en producción nunca debe quedar en `True`) |
| `ALLOWED_HOSTS` | el dominio que les da Railway, algo como `xxxx.up.railway.app` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | desde el dashboard de su cuenta de Cloudinary |
| `FASTAPI_URL` | la URL del microservicio (mientras no esté en Render, pueden dejar la de su máquina o una de prueba) |
| `CORS_ALLOWED_ORIGINS` | la URL del frontend, en nuestro caso `https://webmovil.netlify.app` |
| `CSRF_TRUSTED_ORIGINS` | el dominio de Railway |

### Comprobar que quedó arriba

Railway construye la imagen con Docker y, según lo que dejamos definido en el Dockerfile, corre las migraciones, junta los archivos estáticos y levanta el servidor con Gunicorn. Para confirmar que todo quedó bien, basta con entrar a:

```
https://SU-DOMINIO.up.railway.app/api/auth/login/
```

Si responde algo como `{"detail": "Método \"GET\" no está permitido."}`, está todo correcto — ese endpoint solo acepta POST, así que ese mensaje en realidad confirma que Django está arriba y respondiendo.

En nuestro caso quedó funcionando en `https://taller2webmovil-production.up.railway.app/api/`.

---

## 3. El microservicio de FastAPI (pendiente de desplegar)

Esta parte está construida y probada en local — recibe la imagen de la cámara, le asigna un nivel de riesgo y le avisa a Django — pero todavía no la subimos a Render. Cuando llegue el momento de hacerlo, los pasos serían más o menos estos:

1. En [render.com](https://render.com), crear un **Web Service** nuevo y conectarlo al repositorio (la carpeta `backend/microservice/` ya tiene su propio `Dockerfile` y `render.yaml` listos para esto).
2. Configurar el **Root Directory** apuntando a `microservice`, el build command como `pip install -r requirements.txt` y el start command como `uvicorn main:app --host 0.0.0.0 --port $PORT`.
3. Agregar la variable `DJANGO_URL` apuntando a la URL de Railway, para que el microservicio sepa a dónde mandar los resultados del análisis.
4. Una vez arriba, probar `/health/` (debería devolver `{"status": "ok", ...}`) y revisar la documentación automática en `/docs`.
5. Por último, volver a Railway y actualizar la variable `FASTAPI_URL` con la nueva dirección de Render para que Django sepa a quién consultar.

Por ahora, para probar el flujo completo de cámaras + IA hay que levantar el microservicio en local (`uvicorn main:app --reload --port 8001`, como se explica en el README) y dejar `FASTAPI_URL` apuntando a `http://localhost:8001` en el `.env` del backend.

---

## 4. Subir el frontend

Antes de subir el frontend hay que revisar `frontend/js/api.js` y asegurarse de que `BASE_URL` esté apuntando a la API en producción y no a `localhost`:

```javascript
const BASE_URL = "https://taller2webmovil-production.up.railway.app/api";
```

Para publicarlo, lo más simple fue arrastrar la carpeta `frontend/` directo en [netlify.com/drop](https://app.netlify.com/drop) — no requiere build ni configuración porque es HTML/CSS/JS plano. Quedó disponible en `https://webmovil.netlify.app`.

---

## Cosas que conviene revisar antes de mostrar el proyecto

- Que `https://taller2webmovil-production.up.railway.app/api/auth/login/` responda (con POST y credenciales válidas, debería devolver los tokens)
- Que `/api/reports/stats/` funcione mandando el token JWT
- Que se pueda crear un reporte desde el frontend y que aparezca reflejado en el dashboard
- Que el frontend esté apuntando a la API de Railway y no a `localhost` (es el error más típico al hacer la demo)
- Si van a mostrar el módulo de cámaras, tener el microservicio corriendo en local con `FASTAPI_URL` bien configurada

---

## Crear un superusuario en producción

Si necesitan entrar al panel de admin con un usuario distinto al que ya existe, se puede crear uno nuevo directamente desde la terminal del servicio en Railway:

```bash
python manage.py createsuperuser
```

o, si tienen instalado el CLI de Railway en su computador:

```bash
railway run python manage.py createsuperuser
```

Les va a pedir usuario, correo y contraseña — con eso ya pueden entrar a `/admin/`.
