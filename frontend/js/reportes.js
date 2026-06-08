/**
 * reportes.js — Formulario para crear un nuevo reporte de hallazgo.
 * Depende de: api.js, auth.js (cargados antes en reportes.html).
 */

document.addEventListener("DOMContentLoaded", () => {

    //Proteger la página 
    requireAuth();

    // Referencias al DOM 
    const form       = document.getElementById("reporteFormulario");
    const imagenInput = document.getElementById("imagen");
    const previewImg  = document.getElementById("preview");
    const btnMapa     = document.getElementById("btnMapa");
    const mensajeEl   = document.getElementById("mensajeReporte");

    // Mostrar nombre del usuario en el header 
    const user = getCurrentUser();
    if (user) {
        const nameEl = document.getElementById("userName");
        if (nameEl) nameEl.textContent = user.first_name || user.username;
    }

    // Coordenadas guardadas desde mapa.html
    let coordenadas = null;
    const coordsGuardadas = localStorage.getItem("coordenadas");
    if (coordsGuardadas) {
        coordenadas = JSON.parse(coordsGuardadas);
        // Feedback visual: el botón del mapa muestra la ubicación elegida
        if (btnMapa) {
            const zona = coordenadas.descripcion ? ` — ${coordenadas.descripcion}` : "";
            btnMapa.textContent = `📍 Ubicación: X ${coordenadas.x.toFixed(1)}%  Y ${coordenadas.y.toFixed(1)}%${zona}`;
            btnMapa.classList.remove("bg-light", "text-primary");
            btnMapa.classList.add("bg-green-100", "text-green-700");
        }
    }

    // Restaurar lo que el usuario ya habia escrito antes de ir al mapa
    // (evita que el formulario se borre al navegar a mapa.html y volver)
    const borradorGuardado = sessionStorage.getItem("borradorReporte");
    if (borradorGuardado) {
        try {
            const borrador = JSON.parse(borradorGuardado);
            if (borrador.descripcion) document.getElementById("descripcion").value = borrador.descripcion;
            if (borrador.riesgo)      document.getElementById("Riesgo").value      = borrador.riesgo;
        } catch (_) {
            // Si el borrador esta corrupto, simplemente lo ignoramos
        }
        sessionStorage.removeItem("borradorReporte");
    }

    //  Preview de imagen 
    if (imagenInput && previewImg) {
        imagenInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                previewImg.src = URL.createObjectURL(file);
                previewImg.classList.remove("hidden");
            } else {
                previewImg.classList.add("hidden");
            }
        });
    }

    // Botón ir al mapa
    if (btnMapa) {
        btnMapa.addEventListener("click", () => {
            // Guardamos un borrador con lo ya escrito para no perderlo
            // al navegar a mapa.html (la pagina se recarga por completo)
            const borrador = {
                descripcion: document.getElementById("descripcion").value,
                riesgo:      document.getElementById("Riesgo").value
            };
            sessionStorage.setItem("borradorReporte", JSON.stringify(borrador));

            window.location.href = "mapa.html";
        });
    }

    //  Envío del formulario 
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const btn = form.querySelector("[type='submit']");

        // Limpiar mensaje previo
        if (mensajeEl) mensajeEl.textContent = "";

        // Validación básica
        const descripcion = document.getElementById("descripcion").value.trim();
        if (!descripcion) {
            if (mensajeEl) mensajeEl.textContent = "La descripción es obligatoria.";
            return;
        }

        // Construir FormData (permite adjuntar imagen)
        const formData = new FormData();
        formData.append("description", descripcion);
        formData.append("risk_level",  document.getElementById("Riesgo").value);

        // Coordenadas del mapa — el modelo usa location_x, location_y y location_desc
        if (coordenadas) {
            formData.append("location_x", coordenadas.x.toFixed(2));
            formData.append("location_y", coordenadas.y.toFixed(2));
            if (coordenadas.descripcion) {
                formData.append("location_desc", coordenadas.descripcion);
            }
        }

        // Imagen opcional
        const imagen = document.getElementById("imagen")?.files[0];
        if (imagen) formData.append("image", imagen);

        btn.disabled    = true;
        btn.textContent = "Guardando...";

        try {
            await apiCreateReport(formData);
            localStorage.removeItem("coordenadas");
            window.location.href = "dashboard.html";

        } catch (err) {
            if (mensajeEl) {
                mensajeEl.textContent = `Error: ${err.message}`;
            } else {
                alert(`Error al guardar el reporte: ${err.message}`);
            }
            btn.disabled    = false;
            btn.textContent = "Guardar Reporte";
        }
    });
});
