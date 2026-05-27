# ── Django Backend — Imagen de producción ────────────────────────────────────
# Usa Python 3.13-slim (Railway no tiene imagen de 3.14 aún)
FROM python:3.13-slim

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Dependencias del sistema necesarias para psycopg (conector PostgreSQL)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copiar e instalar dependencias Python primero (aprovecha caché de capas)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar el código del proyecto
COPY . .

# Crear carpeta de archivos estáticos (evita el warning de Whitenoise)
RUN mkdir -p staticfiles

# Puerto expuesto (Railway lo sobreescribe con $PORT)
EXPOSE 8000

# Comando de inicio:
# 1. Aplica migraciones pendientes
# 2. Recopila archivos estáticos
# 3. Inicia Gunicorn con 2 workers
CMD python manage.py migrate --noinput && \
    python manage.py collectstatic --noinput && \
    gunicorn core.wsgi:application \
        --bind 0.0.0.0:${PORT:-8000} \
        --workers 2 \
        --timeout 120 \
        --access-logfile -
