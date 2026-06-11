// ============================================================
// modulo-citas.js — Citas: paciente solicita, médico acepta
// Autor: Alberto Mbomio MBOMIO OKOGO — TFG 2025/2026
// Código sencillo para principiantes (3 meses de programación)
// ============================================================

// Clave para guardar las citas en el navegador (localStorage)
var CLAVE_CITAS = "citasClinicaMBOMIO";

// Citas de ejemplo (la primera vez que se abre la página)
var citasDeEjemplo = [
    {
        id: "CIT-001",
        paciente: "María Esono Nguema",
        medico: "Dr. MBOMIO",
        especialidad: "Odontología general",
        fecha: "20/05/2025",
        hora: "09:00",
        estado: "Confirmada"
    },
    {
        id: "CIT-002",
        paciente: "Juan Nchama Ondo",
        medico: "—",
        especialidad: "Limpieza dental",
        fecha: "21/05/2025",
        hora: "10:30",
        estado: "Pendiente"
    }
];

// ============================================================
// LEER Y GUARDAR CITAS EN localStorage
// ============================================================

// Devuelve la lista de citas guardadas
function obtenerCitas() {
    var textoGuardado = localStorage.getItem(CLAVE_CITAS);

    // Si no hay nada guardado, usamos las citas de ejemplo
    if (textoGuardado === null) {
        guardarCitas(citasDeEjemplo);
        return citasDeEjemplo;
    }

    return JSON.parse(textoGuardado);
}

// Guarda la lista completa de citas
function guardarCitas(listaCitas) {
    localStorage.setItem(CLAVE_CITAS, JSON.stringify(listaCitas));
}

// ============================================================
// AYUDAS SENCILLAS
// ============================================================

// Devuelve true si el usuario logueado es médico
function esMedico() {
    if (sesionActiva.conectado === false) {
        return false;
    }
    if (sesionActiva.rol === "Médico") {
        return true;
    }
    return false;
}

// Convierte fecha "2025-06-15" a "15/06/2025"
function formatearFecha(fechaInput) {
    var partes = fechaInput.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// Crea un ID nuevo: CIT-003, CIT-004...
function crearIdCita(listaCitas) {
    var numero = listaCitas.length + 1;
    if (numero < 10) {
        return "CIT-00" + numero;
    }
    return "CIT-0" + numero;
}

// Devuelve el HTML del badge según el estado
function badgeEstado(estado) {
    if (estado === "Confirmada") {
        return "<span class='badge badge-verde'>Confirmada</span>";
    }
    return "<span class='badge badge-amarillo'>Pendiente</span>";
}

// ============================================================
// PACIENTE: GUARDAR NUEVA SOLICITUD DE CITA
// ============================================================

function guardarSolicitudCita(especialidad, fecha, hora) {
    var listaCitas = obtenerCitas();

    var nuevaCita = {
        id: crearIdCita(listaCitas),
        paciente: sesionActiva.nombre,
        medico: "—",
        especialidad: especialidad,
        fecha: formatearFecha(fecha),
        hora: hora,
        estado: "Pendiente"
    };

    listaCitas.push(nuevaCita);
    guardarCitas(listaCitas);

    return nuevaCita.id;
}

// ============================================================
// MÉDICO: ACEPTAR UNA CITA PENDIENTE
// ============================================================

function aceptarCita(idCita) {
    // Solo el médico puede aceptar
    if (esMedico() === false) {
        mostrarNotificacion("Solo el médico puede aceptar citas", "error");
        return;
    }

    var listaCitas = obtenerCitas();
    var i = 0;

    while (i < listaCitas.length) {
        if (listaCitas[i].id === idCita) {
            listaCitas[i].estado = "Confirmada";
            listaCitas[i].medico = "Dr. " + sesionActiva.nombre;
            break;
        }
        i = i + 1;
    }

    guardarCitas(listaCitas);
    pintarTablaCitas();
    mostrarNotificacion("Cita " + idCita + " aceptada correctamente", "exito");
}

// ============================================================
// PINTAR TABLAS EN PANTALLA
// ============================================================

// Tabla del médico (sección Citas)
function pintarTablaCitas() {
    var cuerpo = document.getElementById("cuerpo-tabla-citas");
    if (cuerpo === null) {
        return;
    }

    var listaCitas = obtenerCitas();
    cuerpo.innerHTML = "";

    var i = 0;
    while (i < listaCitas.length) {
        var cita = listaCitas[i];
        var fila = document.createElement("tr");

        // Columna de acción: botón solo si está pendiente y es médico
        var columnaAccion = "—";
        if (cita.estado === "Pendiente" && esMedico() === true) {
            columnaAccion =
                "<button type='button' class='btn-aceptar-cita' onclick=\"aceptarCita('" + cita.id + "')\">" +
                "<i class='bx bx-check'></i> Aceptar</button>";
        }

        fila.innerHTML =
            "<td><strong class='id-tabla'>" + cita.id + "</strong></td>" +
            "<td>" + cita.paciente + "</td>" +
            "<td>" + cita.medico + "</td>" +
            "<td>" + cita.especialidad + "</td>" +
            "<td>" + cita.fecha + "</td>" +
            "<td>" + cita.hora + "</td>" +
            "<td>" + badgeEstado(cita.estado) + "</td>" +
            "<td>" + columnaAccion + "</td>";

        cuerpo.appendChild(fila);
        i = i + 1;
    }
}

// Tabla del paciente (Mis Citas)
function pintarMisCitas() {
    var cuerpo = document.getElementById("cuerpo-mis-citas");
    if (cuerpo === null) {
        return;
    }

    var listaCitas = obtenerCitas();
    var nombrePaciente = sesionActiva.nombre;
    cuerpo.innerHTML = "";

    var i = 0;
    var hayCitas = false;

    while (i < listaCitas.length) {
        var cita = listaCitas[i];

        // Solo mostramos las citas de este paciente
        if (cita.paciente === nombrePaciente) {
            hayCitas = true;
            var fila = document.createElement("tr");

            fila.innerHTML =
                "<td><strong class='id-tabla'>" + cita.id + "</strong></td>" +
                "<td>" + cita.medico + "</td>" +
                "<td>" + cita.especialidad + "</td>" +
                "<td>" + cita.fecha + "</td>" +
                "<td>" + cita.hora + "</td>" +
                "<td>" + badgeEstado(cita.estado) + "</td>";

            cuerpo.appendChild(fila);
        }

        i = i + 1;
    }

    // Si el paciente no tiene citas, mostramos un mensaje
    if (hayCitas === false) {
        cuerpo.innerHTML =
            "<tr><td colspan='6' class='texto-gris-margen'>No tienes citas todavía. Solicita una abajo.</td></tr>";
    }
}

// ============================================================
// AL CARGAR LA PÁGINA
// ============================================================

document.addEventListener("DOMContentLoaded", function () {
    obtenerCitas();
    pintarTablaCitas();
    pintarMisCitas();
});
