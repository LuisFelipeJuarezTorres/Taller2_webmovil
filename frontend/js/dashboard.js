/**
 * dashboard.js — Panel principal del supervisor/trabajador.
 * Depende de: api.js, auth.js, Chart.js (CDN en dashboard.html).
 */

// ── Proteger la página 
requireAuth();

// ── Mostrar datos del usuario en el header 
const user = getCurrentUser();
if (user) {
    const nameEl = document.getElementById("userName");
    const imgEl  = document.getElementById("userImage");
    if (nameEl) nameEl.textContent = user.first_name || user.username;
    if (imgEl && user.foto) imgEl.src = user.foto;
}

// ── Colores para cada nivel de riesgo 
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

// Cargar KPIs y gráficos 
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

// Gráfico de dona: por nivel de riesgo 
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

// Gráfico de barras: por estado 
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

// Cargar lista de reportes (acepta filtros opcionales) 
// filtros puede incluir: risk_level, status, created_after, created_before
// (son los mismos parámetros que acepta el backend en /api/reports/?...)
async function loadRecentReports(filtros = {}) {
    const lista = document.getElementById("listaDashboard");
    lista.innerHTML = '<p class="text-gray-400 text-sm">Cargando...</p>';

    try {
        const params   = { ordering: "-created_at", page_size: 5, ...filtros };
        const data     = await apiGetReports(params);
        const reportes = data.results ?? data;

        lista.innerHTML = "";

        if (reportes.length === 0) {
            lista.innerHTML = '<p class="text-gray-400 text-sm">No hay reportes que coincidan con los filtros.</p>';
            return;
        }

        reportes.forEach(r => lista.appendChild(buildReportCard(r)));

    } catch (err) {
        console.error("Error al cargar reportes:", err);
        lista.innerHTML = '<p class="text-red-400 text-sm">Error al cargar reportes.</p>';
    }
}

// Leer los filtros seleccionados en el formulario y recargar la lista 
function applyFilters() {
    const filtros = {};

    const riesgo = document.getElementById("filtroRiesgo")?.value;
    const estado = document.getElementById("filtroEstado")?.value;
    const desde  = document.getElementById("filtroDesde")?.value;
    const hasta  = document.getElementById("filtroHasta")?.value;

    // Solo se agrega el parámetro si el usuario eligió un valor
    if (riesgo) filtros.risk_level     = riesgo;
    if (estado) filtros.status         = estado;
    if (desde)  filtros.created_after  = desde;   // formato YYYY-MM-DD (igual al input date)
    if (hasta)  filtros.created_before = hasta;

    loadRecentReports(filtros);
}

// Limpiar todos los filtros y volver a la lista sin filtrar 
function clearFilters() {
    document.getElementById("filtroRiesgo").value = "";
    document.getElementById("filtroEstado").value = "";
    document.getElementById("filtroDesde").value  = "";
    document.getElementById("filtroHasta").value  = "";

    loadRecentReports();
}

document.getElementById("btnFiltrar")?.addEventListener("click", applyFilters);
document.getElementById("btnLimpiarFiltros")?.addEventListener("click", clearFilters);

// Construir tarjeta de reporte 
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
    div.className = "flex justify-between items-center border-b pb-3 last:border-0 cursor-pointer hover:bg-gray-50 rounded-lg px-2 transition";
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

    // Al hacer clic en la tarjeta, se abre el modal con el detalle del reporte
    div.addEventListener("click", () => openReportModal(r.id));

    return div;
}

// Modal de detalle / edición de reporte 

const modal              = document.getElementById("modalReporte");
const modalEdicionPanel  = document.getElementById("modalEdicionSupervisor");
const modalMensaje       = document.getElementById("modalMensaje");

let reporteActualId = null; // guarda el id del reporte que está abierto en el modal

/** Abre el modal y carga el detalle completo del reporte desde la API */
async function openReportModal(id) {
    reporteActualId = id;
    modalMensaje.textContent = "";

    modal.classList.remove("hidden");
    document.getElementById("modalDescripcion").textContent = "Cargando...";

    try {
        const r = await apiGetReport(id);
        fillReportModal(r);
    } catch (err) {
        console.error("Error al cargar el detalle del reporte:", err);
        document.getElementById("modalDescripcion").textContent = "No se pudo cargar el reporte.";
    }
}

/** Llena el modal con los datos del reporte y muestra el panel de edición si es supervisor */
function fillReportModal(r) {
    const RISK_LABELS_LOCAL   = RISK_LABELS;
    const STATUS_LABELS_LOCAL = STATUS_LABELS;

    document.getElementById("modalDescripcion").textContent  = r.description ?? "Sin descripción";
    document.getElementById("modalTrabajador").textContent   = r.worker_name ?? "Desconocido";
    document.getElementById("modalUbicacion").textContent    = r.location_desc ?? "No especificada";
    document.getElementById("modalFecha").textContent        = new Date(r.created_at).toLocaleString("es-CL");
    document.getElementById("modalRiesgoActual").textContent = RISK_LABELS_LOCAL[r.risk_level]   ?? r.risk_level;
    document.getElementById("modalEstadoActual").textContent = STATUS_LABELS_LOCAL[r.status]     ?? r.status;

    const img = document.getElementById("modalImagen");
    if (r.image) {
        img.src = r.image;
        img.classList.remove("hidden");
    } else {
        img.classList.add("hidden");
    }

    // Muestra el punto exacto marcado en el mapa de la faena (si el reporte tiene coordenadas)
    const mapaContainer = document.getElementById("modalMapaContainer");
    const mapaMarcador  = document.getElementById("modalMapaMarcador");
    if (r.location_x != null && r.location_y != null) {
        mapaContainer.classList.remove("hidden");
        mapaMarcador.style.left = `${r.location_x}%`;
        mapaMarcador.style.top  = `${r.location_y}%`;
    } else {
        mapaContainer.classList.add("hidden");
    }

    // Solo el supervisor ve el panel para cambiar estado/riesgo
    if (user && user.role === "supervisor") {
        modalEdicionPanel.classList.remove("hidden");
        document.getElementById("modalSelectRiesgo").value = r.risk_level;
        document.getElementById("modalSelectEstado").value = r.status;
        document.getElementById("modalNotaSupervisor").value = r.supervisor_notes ?? "";
    } else {
        modalEdicionPanel.classList.add("hidden");
    }
}

/** Cierra el modal */
function closeReportModal() {
    modal.classList.add("hidden");
    reporteActualId = null;
}

document.getElementById("cerrarModal")?.addEventListener("click", closeReportModal);

// Cierra el modal si se hace clic fuera de la tarjeta blanca
modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeReportModal();
});

// Guardar cambios de estado / riesgo (solo supervisor) 
document.getElementById("btnGuardarCambiosReporte")?.addEventListener("click", async () => {
    if (!reporteActualId) return;

    const nuevoRiesgo = document.getElementById("modalSelectRiesgo").value;
    const nuevoEstado = document.getElementById("modalSelectEstado").value;
    const nota        = document.getElementById("modalNotaSupervisor").value.trim();

    modalMensaje.textContent = "Guardando...";
    modalMensaje.className   = "text-sm text-center text-gray-500";

    try {
        await apiUpdateReport(reporteActualId, {
            risk_level:       nuevoRiesgo,
            status:           nuevoEstado,
            supervisor_notes: nota,
        });

        modalMensaje.textContent = "Reporte actualizado correctamente.";
        modalMensaje.className   = "text-sm text-center text-green-600";

        // Refresca la lista para que se vea el cambio reflejado
        loadRecentReports();
        loadStats();

    } catch (err) {
        console.error("Error al actualizar el reporte:", err);
        modalMensaje.textContent = err.message || "No se pudo actualizar el reporte.";
        modalMensaje.className   = "text-sm text-center text-red-500";
    }
});

// Badge de notificaciones no leídas (campanita del header) 
async function loadNotificationBadge() {
    try {
        const { unread } = await apiGetUnreadCount();
        const badge = document.getElementById("badgeNotificaciones");
        if (!badge) return;

        if (unread > 0) {
            badge.textContent = unread > 99 ? "99+" : unread;
            badge.classList.remove("hidden");
        } else {
            badge.classList.add("hidden");
        }
    } catch (_) {
        // No crítico — ignorar si falla
    }
}

// Panel / modal de notificaciones 

const modalNotif      = document.getElementById("modalNotificaciones");
const listaNotif      = document.getElementById("listaNotificaciones");

const NOTIF_LEVEL_LABELS = {
    info:     "Información",
    warning:  "Advertencia",
    danger:   "Crítico",
    critical: "Crítico"
};

const NOTIF_LEVEL_COLORS = {
    info:     "bg-blue-100 text-blue-700",
    warning:  "bg-yellow-100 text-yellow-700",
    danger:   "bg-red-100 text-red-700",
    critical: "bg-red-100 text-red-700"
};

/** Abre el panel y carga la lista de notificaciones del usuario */
async function openNotificationsModal() {
    modalNotif.classList.remove("hidden");
    listaNotif.innerHTML = '<p class="text-gray-400 text-sm text-center">Cargando...</p>';

    try {
        const data   = await apiGetNotifications();
        const notifs = data.results ?? data;

        listaNotif.innerHTML = "";

        if (notifs.length === 0) {
            listaNotif.innerHTML = '<p class="text-gray-400 text-sm text-center py-6">No tienes notificaciones.</p>';
            return;
        }

        notifs.forEach(n => listaNotif.appendChild(buildNotificationItem(n)));

    } catch (err) {
        console.error("Error al cargar notificaciones:", err);
        listaNotif.innerHTML = '<p class="text-red-400 text-sm text-center py-6">Error al cargar notificaciones.</p>';
    }
}

/** Construye una tarjeta individual de notificación (clickeable si no está leída) */
function buildNotificationItem(n) {
    const leida       = n.is_read;
    const levelClass  = NOTIF_LEVEL_COLORS[n.level] ?? "bg-gray-100 text-gray-700";
    const levelLabel  = NOTIF_LEVEL_LABELS[n.level] ?? n.level;
    const fecha       = new Date(n.created_at).toLocaleString("es-CL");

    const div = document.createElement("div");
    div.className = `p-3 rounded-lg border text-sm transition ${
        leida
            ? "bg-white border-gray-200 text-gray-500"
            : "bg-light/30 border-secondary font-medium cursor-pointer hover:bg-light/50"
    }`;

    div.innerHTML = `
        <div class="flex justify-between items-start gap-2">
            <p class="flex-1">${n.message ?? "Notificación"}</p>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${levelClass}">
                ${levelLabel}
            </span>
        </div>
        ${n.report_description ? `<p class="text-xs text-gray-400 mt-1">Reporte: ${n.report_description.slice(0, 60)}…</p>` : ""}
        <div class="flex justify-between items-center mt-1">
            <p class="text-xs text-gray-400">${fecha}</p>
            ${leida ? '<span class="text-[10px] text-gray-400">Leída</span>' : '<span class="text-[10px] text-secondary font-bold">● Nueva — clic para marcar como leída</span>'}
        </div>
    `;

    if (!leida) {
        div.addEventListener("click", async () => {
            try {
                await apiMarkNotificationRead(n.id);
                await Promise.all([loadNotificationBadge(), openNotificationsModal()]);
            } catch (err) {
                console.error("Error al marcar la notificación como leída:", err);
            }
        });
    }

    return div;
}

document.getElementById("btnNotificaciones")?.addEventListener("click", openNotificationsModal);

document.getElementById("cerrarModalNotificaciones")?.addEventListener("click", () => {
    modalNotif.classList.add("hidden");
});

// Cierra el panel si se hace clic fuera de la tarjeta blanca
modalNotif?.addEventListener("click", (e) => {
    if (e.target === modalNotif) modalNotif.classList.add("hidden");
});

// Botón "Marcar todas como leídas"
document.getElementById("btnMarcarTodasLeidas")?.addEventListener("click", async () => {
    try {
        await apiMarkAllRead();
        await Promise.all([loadNotificationBadge(), openNotificationsModal()]);
    } catch (err) {
        console.error("Error al marcar todas como leídas:", err);
    }
});

// Iniciar 
loadStats();
loadRecentReports();
loadNotificationBadge();
