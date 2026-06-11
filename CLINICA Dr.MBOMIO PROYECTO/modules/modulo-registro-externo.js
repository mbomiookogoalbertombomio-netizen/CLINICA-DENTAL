// ============================================================
// modulo-registro-externo.js — Registro desde casa (sin login)
// Autor: Alberto Mbomio MBOMIO OKOGO — TFG 2025/2026
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    // Buscamos el formulario de registro externo
    var formulario = document.getElementById("form-registro-paciente-externo");
    if (!formulario) {
        return;
    }

    // Cuando el usuario pulsa "Enviar solicitud"
    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        procesarRegistroExterno();
    });
});

// Valida y procesa el registro desde casa
function procesarRegistroExterno() {
    var nombre = document.getElementById("ext-nombre").value.trim();
    var fecha = document.getElementById("ext-fecha-nacimiento").value;
    var sexo = document.getElementById("ext-sexo").value;
    var telefono = document.getElementById("ext-telefono").value.trim();
    var motivo = document.getElementById("ext-motivo").value.trim();

    // Comprobamos que los campos obligatorios tengan contenido
    if (nombre.length < 3 || fecha === "" || sexo === "" || telefono.length < 6 || motivo.length < 10) {
        mostrarNotificacion("Rellena todos los campos obligatorios (*)", "error");
        return;
    }

    // ID provisional de ejemplo (en un sistema real vendría del servidor)
    var idProvisional = "HRB-EXT-" + String(Date.now()).slice(-4);

    // Mostramos mensaje de éxito
    mostrarConfirmacionRegistroExterno(idProvisional, nombre);

    // Limpiamos el formulario
    document.getElementById("form-registro-paciente-externo").reset();
}

// Muestra ventana emergente de confirmación
function mostrarConfirmacionRegistroExterno(id, nombre) {
    var popup = document.createElement("div");
    popup.className = "popup-centro";
    popup.innerHTML =
        "<i class='bx bx-check-shield popup-icono-exito'></i>" +
        "<h3 class='popup-titulo'>¡Solicitud enviada!</h3>" +
        "<p>Gracias, <strong>" + nombre + "</strong>.<br>Tu ID provisional es: <strong>" + id + "</strong></p>" +
        "<p class='popup-texto-pequeno'>La clínica te contactará para confirmar.</p>" +
        "<button class='popup-boton' id='btn-cerrar-popup'>" +
        "<i class='bx bx-log-in-circle'></i> Ir al login</button>";

    var fondo = document.createElement("div");
    fondo.className = "popup-fondo";
    fondo.id = "conf-fondo";

    document.body.appendChild(fondo);
    document.body.appendChild(popup);

    // Al pulsar el botón, cerramos y volvemos al login
    document.getElementById("btn-cerrar-popup").onclick = function () {
        popup.remove();
        fondo.remove();
        volverAlLogin();
    };
}
