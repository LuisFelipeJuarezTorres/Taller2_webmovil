/** Genera una descripcion legible de la zona segun las coordenadas porcentuales */
function obtenerDescripcionZona(x, y) {
    const vertical   = y < 50 ? "Norte" : "Sur";
    const horizontal = x < 50 ? "Oeste" : "Este";
    return `Sector ${vertical}-${horizontal}`;
}

document.addEventListener("DOMContentLoaded", () => {

    const imagen = document.getElementById("mapaImagen");
    const marker = document.getElementById("marker");
    const coordsText = document.getElementById("coords");

    let coordenadas = null;

    imagen.addEventListener("click", function (e) {

        const rect = imagen.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;

        const descripcion = obtenerDescripcionZona(xPercent, yPercent);

        coordenadas = { x: xPercent, y: yPercent, descripcion };

        marker.style.left = x + "px";
        marker.style.top = y + "px";
        marker.classList.remove("hidden");

        coordsText.textContent =
            `Coordenadas: X ${xPercent.toFixed(2)}% , Y ${yPercent.toFixed(2)}% — ${descripcion}`;
    });

    document.getElementById("guardar").addEventListener("click", () => {

        if (!coordenadas) {
            alert("Selecciona una ubicación primero");
            return;
        }

        localStorage.setItem("coordenadas", JSON.stringify(coordenadas));

        alert("Ubicación guardada ✔");
        window.location.href = "reportes.html";
    });

});