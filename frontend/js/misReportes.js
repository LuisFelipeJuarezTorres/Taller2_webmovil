/**
 * misReportes.js — Listado completo y paginado de reportes.
 * El backend filtra automáticamente según el rol (worker ve solo los suyos,
 * supervisor/admin ven todos), así que esta misma página sirve para ambos roles.
 */

requireAuth();

const user = getCurrentUser();
if (user) {
    const nameEl = document.getElementById("userName");
    if (nameEl) nameEl.textContent = user.first_name || user.username;
}

const RISK_LABELS = {
    low:      "Bajo",
    medium:   "Medio",
    high:     "Alto",
    critical: "Crítico"
};

const STATUS_LABELS = {
    pending:   "Pendiente",
    in_review: "En revisión",
    resolved:  "Resuelto",
    rejected:  "Rechazado"
};

const subtitulo = document.getElementById("subtituloLista");
if (user && user.role === "supervisor") {
    subtitulo.textContent = "Mostrando todos los reportes registrados por los trabajadores.";
} else {
    subtitulo.textContent = "Mostrando los reportes que tú has registrado.";
}

let paginaActual = 1;
let siguienteUrl = null;
let anteriorUrl  = null;

async function loadReports(page = 1) {
    const lista = document.getElementById("listaReportes");
    lista.innerHTML = '<p class="text-gray-400 text-sm">Cargando...</p>';

    try {
        const data     = await apiGetReports({ ordering: "-created_at", page });
        const reportes = data.results ?? data;

        siguienteUrl = data.next     ?? null;
        anteriorUrl  = data.previous ?? null;
        paginaActual = page;

        actualizarControlesPaginacion();

        lista.innerHTML = "";

        if (reportes.length === 0) {
            lista.innerHTML = '<p class="text-gray-400 text-sm">No hay reportes para mostrar.</p>';
            return;
        }

        reportes.forEach(r => lista.appendChild(buildReportCard(r)));

    } catch (err) {
        console.error("Error al cargar reportes:", err);
        lista.innerHTML = '<p class="text-red-400 text-sm">Error al cargar los reportes.</p>';
    }
}

function actualizarControlesPaginacion() {
    document.getElementById("indicadorPagina").textContent = `Página ${paginaActual}`;
    document.getElementById("btnPaginaAnterior").disabled  = !anteriorUrl;
    document.getElementById("btnPaginaSiguiente").disabled = !siguienteUrl;
}

document.getElementById("btnPaginaAnterior")?.addEventListener("click", () => {
    if (anteriorUrl) loadReports(paginaActual - 1);
});

document.getElementById("btnPaginaSiguiente")?.addEventListener("click", () => {
    if (siguienteUrl) loadReports(paginaActual + 1);
});

function buildReportCard(r) {
    const badgeColors = {
        low:      "bg-green-100 text-green-700",
        medium:   "bg-yellow-100 text-yellow-700",
        high:     "bg-red-100 text-red-700",
        critical: "bg-purple-100 text-purple-700"
    };
    const badgeClass  = badgeColors[r.risk_level] ?? "bg-gray-100 text-gray-700";
    const riskLabel   = RISK_LABELS[r.risk_level] ?? r.risk_level;
    const statusLabel = STATUS_LABELS[r.status]   ?? r.status;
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
                · ${statusLabel}
            </p>
        </div>
        <span class="text-xs font-bold px-2 py-1 rounded whitespace-nowrap ${badgeClass}">
            ${riskLabel}
        </span>
    `;

    div.addEventListener("click", () => openReportModal(r.id));

    return div;
}

const modal             = document.getElementById("modalReporte");
const modalEdicionPanel = document.getElementById("modalEdicionSupervisor");
const modalMensaje      = document.getElementById("modalMensaje");

let reporteActualId = null;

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

function fillReportModal(r) {
    document.getElementById("modalDescripcion").textContent  = r.description ?? "Sin descripción";
    document.getElementById("modalTrabajador").textContent   = r.worker_name ?? "Desconocido";
    document.getElementById("modalUbicacion").textContent    = r.location_desc ?? "No especificada";
    document.getElementById("modalFecha").textContent        = new Date(r.created_at).toLocaleString("es-CL");
    document.getElementById("modalRiesgoActual").textContent = RISK_LABELS[r.risk_level] ?? r.risk_level;
    document.getElementById("modalEstadoActual").textContent = STATUS_LABELS[r.status]   ?? r.status;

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

    if (user && user.role === "supervisor") {
        modalEdicionPanel.classList.remove("hidden");
        document.getElementById("modalSelectRiesgo").value = r.risk_level;
        document.getElementById("modalSelectEstado").value = r.status;
    } else {
        modalEdicionPanel.classList.add("hidden");
    }
}

function closeReportModal() {
    modal.classList.add("hidden");
    reporteActualId = null;
}

document.getElementById("cerrarModal")?.addEventListener("click", closeReportModal);

modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeReportModal();
});

document.getElementById("btnGuardarCambiosReporte")?.addEventListener("click", async () => {
    if (!reporteActualId) return;

    const nuevoRiesgo = document.getElementById("modalSelectRiesgo").value;
    const nuevoEstado = document.getElementById("modalSelectEstado").value;

    modalMensaje.textContent = "Guardando...";
    modalMensaje.className   = "text-sm text-center text-gray-500";

    try {
        await apiUpdateReport(reporteActualId, {
            risk_level: nuevoRiesgo,
            status:     nuevoEstado
        });

        modalMensaje.textContent = "Reporte actualizado correctamente.";
        modalMensaje.className   = "text-sm text-center text-green-600";

        loadReports(paginaActual);

    } catch (err) {
        console.error("Error al actualizar el reporte:", err);
        modalMensaje.textContent = err.message || "No se pudo actualizar el reporte.";
        modalMensaje.className   = "text-sm text-center text-red-500";
    }
});

loadReports(1);
