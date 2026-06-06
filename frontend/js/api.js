/**
 * api.js — Capa de comunicación con el backend Django REST Framework.
 * Todas las llamadas HTTP pasan por aquí.
 */

const BASE_URL = "https://taller2webmovil-production.up.railway.app/api";

// ── Gestión de sesión ─────────────────────────────────────────────────────────

function getToken()    { return localStorage.getItem("access_token"); }
function getUser()     { return JSON.parse(localStorage.getItem("user") || "null"); }

function saveSession(data) {
    localStorage.setItem("access_token",  data.access);
    localStorage.setItem("refresh_token", data.refresh);
    if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
}

function clearSession() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    localStorage.removeItem("coordenadas");
}

/** Redirige al login si no hay sesión activa */
function requireAuth() {
    if (!getToken()) window.location.href = "index.html";
}

/** Extrae el primer mensaje de error de una respuesta DRF */
function extractError(data) {
    if (!data) return "Error desconocido";
    if (typeof data === "string") return data;
    if (data.detail) return data.detail;
    const firstKey = Object.keys(data)[0];
    if (firstKey) {
        const val = data[firstKey];
        return Array.isArray(val) ? val[0] : String(val);
    }
    return "Error en la solicitud";
}

/** Headers con token JWT para peticiones JSON */
function authHeaders() {
    return {
        "Authorization": `Bearer ${getToken()}`,
        "Content-Type":  "application/json"
    };
}

/** Wrapper genérico con manejo de 401 automático */
async function apiFetch(path, options = {}) {
    const res = await fetch(`${BASE_URL}${path}`, options);

    if (res.status === 401) {
        // Token expirado o inválido → volver al login
        clearSession();
        window.location.href = "index.html";
        return;
    }

    if (res.status === 204) return null;  // DELETE exitoso, sin body

    const data = await res.json();

    if (!res.ok) throw new Error(extractError(data));

    return data;
}

// ── Autenticación ─────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login/
 * SimpleJWT espera { username, password }.
 * El campo "Correo" del formulario se usa como username.
 */
async function apiLogin(username, password) {
    const res = await fetch(`${BASE_URL}/auth/login/`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Credenciales incorrectas");
    return data;
}

/**
 * POST /api/users/ — registro público (sin token).
 * Recibe un FormData porque incluye foto de perfil.
 */
async function apiRegister(formData) {
    const res = await fetch(`${BASE_URL}/users/`, {
        method: "POST",
        body:   formData       // sin Content-Type: el browser lo pone con boundary
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data;
}

/** GET /api/users/me/ → datos del usuario autenticado */
function apiGetMe() {
    return apiFetch("/users/me/", { headers: authHeaders() });
}

// ── Reportes ──────────────────────────────────────────────────────────────────

/** GET /api/reports/stats/ → contadores para el dashboard */
function apiGetStats() {
    return apiFetch("/reports/stats/", { headers: authHeaders() });
}

/** GET /api/reports/?... → lista paginada con filtros opcionales */
function apiGetReports(params = {}) {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/reports/${query ? "?" + query : ""}`, { headers: authHeaders() });
}

/** GET /api/reports/{id}/ → detalle completo de un reporte */
function apiGetReport(id) {
    return apiFetch(`/reports/${id}/`, { headers: authHeaders() });
}

/** POST /api/reports/ → crear reporte con imagen (FormData) */
async function apiCreateReport(formData) {
    const res = await fetch(`${BASE_URL}/reports/`, {
        method:  "POST",
        headers: { "Authorization": `Bearer ${getToken()}` },
        body:    formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data;
}

/** PATCH /api/reports/{id}/ → editar estado o riesgo (supervisor) */
function apiUpdateReport(id, data) {
    return apiFetch(`/reports/${id}/`, {
        method:  "PATCH",
        headers: authHeaders(),
        body:    JSON.stringify(data)
    });
}

/** DELETE /api/reports/{id}/ */
function apiDeleteReport(id) {
    return apiFetch(`/reports/${id}/`, {
        method:  "DELETE",
        headers: authHeaders()
    });
}

/** POST /api/reports/{id}/analyze/ → solicitar análisis IA (microservicio) */
function apiAnalyzeReport(id) {
    return apiFetch(`/reports/${id}/analyze/`, {
        method:  "POST",
        headers: authHeaders()
    });
}

// ── Notificaciones ────────────────────────────────────────────────────────────

/** GET /api/notifications/ → lista. Pasar unread=true para no leídas. */
function apiGetNotifications(unreadOnly = false) {
    const q = unreadOnly ? "?unread=true" : "";
    return apiFetch(`/notifications/${q}`, { headers: authHeaders() });
}

/** GET /api/notifications/unread-count/ → número para el badge */
function apiGetUnreadCount() {
    return apiFetch("/notifications/unread-count/", { headers: authHeaders() });
}

/** PATCH /api/notifications/{id}/read/ → marcar una como leída */
function apiMarkNotificationRead(id) {
    return apiFetch(`/notifications/${id}/read/`, {
        method:  "PATCH",
        headers: authHeaders()
    });
}

/** POST /api/notifications/read-all/ → marcar todas como leídas */
function apiMarkAllRead() {
    return apiFetch("/notifications/read-all/", {
        method:  "POST",
        headers: authHeaders()
    });
}
