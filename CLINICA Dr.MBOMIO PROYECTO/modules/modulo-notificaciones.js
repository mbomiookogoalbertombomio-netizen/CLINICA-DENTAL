// ============================================================
// modulo-notificaciones.js — Mensajes emergentes (toast)
// Autor: Alberto Mbomio MBOMIO OKOGO — TFG 2025/2026
// ============================================================

// Muestra un mensaje en la esquina superior derecha de la pantalla
// mensaje = texto a mostrar
// tipo = "exito", "error" o "info"
function mostrarNotificacion(mensaje, tipo) {

    // Buscamos el contenedor donde se apilan las notificaciones
    var contenedor = document.getElementById("contenedor-notificaciones");
    if (!contenedor) {
        return;
    }

    // Creamos un div nuevo para esta notificación
    var notificacion = document.createElement("div");
    notificacion.className = "notificacion notificacion-" + tipo;

    // Elegimos el icono según el tipo de mensaje
    var icono = "bx-info-circle";
    if (tipo === "exito") {
        icono = "bx-check-circle";
    }
    if (tipo === "error") {
        icono = "bx-x-circle";
    }

    // Montamos el contenido HTML de la notificación
    notificacion.innerHTML =
        "<i class='bx " + icono + "'></i>" +
        "<span class='notificacion-texto'>" + mensaje + "</span>" +
        "<button class='notificacion-cerrar' onclick='this.parentNode.remove()'>" +
        "<i class='bx bx-x'></i></button>";

    // Añadimos la notificación al contenedor
    contenedor.appendChild(notificacion);

    // Después de 4 segundos, la quitamos sola
    setTimeout(function () {
        if (notificacion.parentNode) {
            notificacion.parentNode.removeChild(notificacion);
        }
    }, 4000);
}
