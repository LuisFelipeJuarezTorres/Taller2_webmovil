/**
 * dashboard.js — Panel principal del supervisor/trabajador.
 * Depende de: api.js, auth.js, Chart.js (CDN en dashboard.html).
 */

// ── Proteger la página ────────────────────────────────────────────────────────
requireAuth();

// ── Mostrar datos del usuario en el header ────────────────────────────────────
const user = getCurrentUser();
if (user) {
    const nameEl = document.getElementById("userName");
    const imgEl  = document.getElementById("userImage");
    if (nameEl) nameEl.textContent = user.first_name || user.username;
    if (imgEl && user.foto) imgEl.src = user.foto;
}

// ── Colores para cada nivel de riesgo ─────────────────────────────────────────
const RISK_COLORS = {
    low:      "#22c55e",   // verde
    medium:   "#f59e0b",   // amarillo
    high:     "#ef4444",   // rojo
    critical: "#7c3aed"    // violeta
};

const RISK_LABELS = {
    low:      "Bajo",
    medium:   "Medio",
    high:     "Alto",
    critical: "Crítico"
};

const STATUS_COLORS = {
    pending:   "#94a3b8",   // gris
    in_review: "#3b82f6",   // azul
    resolved:  "#22c55e",   // verde
    rejected:  "#ef4444"    // rojo
};

const STATUS_LABELS = {
    pending:   "Pendiente",
    in_review: "En revisión",
    resolved:  "Resuelto",
    rejected:  "Rechazado"
};

// ── Cargar KPIs y gráficos ────────────────────────────────────────────────────
async function loadStats() {
    try {
        const stats = await apiGetStats();

        // Tarjetas KPI
        document.getElementById("total").textContent = stats.total  ?? 0;
        document.getElementById("altos").textContent = stats.high   ?? 0;
        document.getElementById("bajos").textContent = stats.low    ?? 0;

        // Gráfico 1: distribución por nivel de riesgo (dona)
        renderRiskChart(stats);

        // Gráfico 2: distribución por estado (barras)
        renderStatusChart(stats);

    } catch (err) {
        console.error("Error al cargar estadísticas:", err);
    }
}

// ── Gráfico de dona: por nivel de riesgo ──────────────────────────────────────
function renderRiskChart(stats) {
    const ctx = document.getElementById("graficoRiesgo")?.getContext("2d");
    if (!ctx) return;

    const keys   = ["low", "medium", "high", "critical"];
    const labels = keys.map(k => RISK_LABELS[k]);
    const values = keys.map(k => stats[k] ?? 0);
    const colors = keys.map(k => RISK_COLORS[k]);

    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels,
            datasets: [{
                data:            values,
                backgroundColor: colors,
                borderWidth:     2,
                borderColor:     "#fff"
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });
}

// ── Gráfico de barras: por estado ─────────────────────────────────────────────
function renderStatusChart(stats) {
    const ctx = document.getElementById("graficoTiempo")?.getContext("2d");
    if (!ctx) return;

    const keys   = ["pending", "in_review", "resolved", "rejected"];
    const labels = keys.map(k => STATUS_LABELS[k]);
    const values = keys.map(k => stats[k] ?? 0);
    const colors = keys.map(k => STATUS_COLORS[k]);

    new Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label:           "Reportes",
                data:            values,
                backgroundColor: colors,
                borderRadius:    6
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales:  { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });
}

// ── Cargar lista de reportes recientes ────────────────────────────────────────
async function loadRecentReports() {
    const lista = document.getElementById("listaDashboard");
    lista.innerHTML = '<p class="text-gray-400 text-sm">Cargando...</p>';

    try {
        const data     = await apiGetReports({ ordering: "-created_at", page_size: 5 });
        const reportes = data.results ?? data;

        lista.innerHTML = "";

        if (reportes.length === 0) {
            lista.innerHTML = '<p class="text-gray-400 text-sm">Sin reportes aún.</p>';
            return;
        }

        reportes.forEach(r => lista.appendChild(buildReportCard(r)));

    } catch (err) {
        console.error("Error al cargar reportes:", err);
        lista.innerHTML = '<p class="text-red-400 text-sm">Error al cargar reportes.</p>';
    }
}

// ── Construir tarjeta de reporte ──────────────────────────────────────────────
function buildReportCard(r) {
    const badgeColors = {
        low:      "bg-green-100 text-green-700",
        medium:   "bg-yellow-100 text-yellow-700",
        high:     "bg-red-100 text-red-700",
        critical: "bg-purple-100 text-purple-700"
    };
    const badgeClass  = badgeColors[r.risk_level] ?? "bg-gray-100 text-gray-700";
    const riskLabel   = RISK_LABELS[r.risk_level] ?? r.risk_level;
    const fecha       = new Date(r.created_at).toLocaleDateString("es-CL");
    const descripcion = r.description?.slice(0, 70) ?? "Sin descripción";

    const div = document.createElement("div");
    div.className = "flex justify-between items-center border-b pb-3 last:border-0";
    div.innerHTML = `
        <div class="flex-1 mr-4">
            <p class="font-semibold text-primary text-sm">${descripcion}…</p>
            <p class="text-xs text-gray-400 mt-1">
                ${fecha} — ${r.worker_name ?? "Desconocido"}
                ${r.location_desc ? `· ${r.location_desc}` : ""}
            </p>
        </div>
        <span class="text-xs font-bold px-2 py-1 rounded whitespace-nowrap ${badgeClass}">
            ${riskLabel}
        </span>
    `;
    return div;
}

// ── Badge de notificaciones no leídas ────────────────────────────────────────
async function loadNotificationBadge() {
    try {
        const { unread } = await apiGetUnreadCount();
        if (unread > 0) {
            // Agrega badge rojo al link del sidebar si existe
            const navLinks = document.querySelectorAll("aside nav a");
            navLinks.forEach(a => {
                if (a.href.includes("dashboard")) {
                    a.innerHTML += ` <span class="ml-1 bg-red-500 text-white text-xs rounded-full px-1">${unread}</span>`;
                }
            });
        }
    } catch (_) {
        // No crítico — ignorar si falla
    }
}

// ── Iniciar ───────────────────────────────────────────────────────────────────
loadStats();
loadRecentReports();
loadNotificationBadge();
