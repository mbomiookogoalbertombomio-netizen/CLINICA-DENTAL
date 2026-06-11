// ============================================================
// modulo-pacientes.js — Formularios del módulo Pacientes
// Autor: Alberto Mbomio MBOMIO OKOGO — TFG 2025/2026
// NOTA: Las tablas están en index.html (no se generan con JS)
// ============================================================

// Se ejecuta al cargar la página
document.addEventListener("DOMContentLoaded", function () {

    // Formulario para que el paciente solicite una cita
    var formSolicitud = document.getElementById("form-solicitar-cita");
    if (formSolicitud) {
        formSolicitud.addEventListener("submit", function (evento) {
            evento.preventDefault();
            solicitarCitaPaciente();
        });
    }

    // Formulario para que el personal registre un paciente nuevo
    var formNuevo = document.getElementById("form-nuevo-paciente");
    if (formNuevo) {
        formNuevo.addEventListener("submit", function (evento) {
            evento.preventDefault();
            if (esPaciente()) {
                mostrarNotificacion("No tienes permiso para registrar pacientes", "error");
                return;
            }
            registrarNuevoPaciente();
        });
    }

    // Fecha mínima en el campo de solicitud de cita (no fechas pasadas)
    var campoFecha = document.getElementById("sol-fecha");
    if (campoFecha) {
        var hoy = new Date();
        var mes = hoy.getMonth() + 1;
        var dia = hoy.getDate();
        if (mes < 10) mes = "0" + mes;
        if (dia < 10) dia = "0" + dia;
        campoFecha.min = hoy.getFullYear() + "-" + mes + "-" + dia;
    }
});

// El paciente envía una solicitud de cita (se guarda y el médico la ve en su panel)
function solicitarCitaPaciente() {
    var especialidad = document.getElementById("sol-especialidad").value;
    var fecha = document.getElementById("sol-fecha").value;
    var hora = document.getElementById("sol-hora").value;

    // Validación sencilla: los 3 campos son obligatorios
    if (especialidad === "" || fecha === "" || hora === "") {
        mostrarNotificacion("Rellena especialidad, fecha y hora", "error");
        return;
    }

    // Guardamos la cita en localStorage (función del módulo de citas)
    var idNueva = guardarSolicitudCita(especialidad, fecha, hora);

    // Actualizamos la tabla "Mis Citas" del paciente
    pintarMisCitas();

    // Mensaje de confirmación al paciente
    mostrarNotificacion("Solicitud " + idNueva + " enviada. El médico la revisará pronto.", "exito");

    // Limpiamos el formulario
    document.getElementById("form-solicitar-cita").reset();
}

// El personal registra un paciente (solo valida y muestra mensaje)
function registrarNuevoPaciente() {
    var nombre = document.getElementById("pac-nombre").value.trim();
    var fecha = document.getElementById("pac-fecha-nacimiento").value;
    var sexo = document.getElementById("pac-sexo").value;
    var telefono = document.getElementById("pac-telefono").value.trim();

    // Validación: campos obligatorios
    if (nombre === "" || fecha === "" || sexo === "" || telefono === "") {
        mostrarNotificacion("Rellena todos los campos obligatorios (*)", "error");
        return;
    }

    mostrarNotificacion("Paciente registrado correctamente", "exito");
    document.getElementById("form-nuevo-paciente").reset();
    navegarA("pacientes");
}
