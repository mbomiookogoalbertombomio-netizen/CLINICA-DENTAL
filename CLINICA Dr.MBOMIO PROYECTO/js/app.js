// ============================================================
// app.js — Login, sesión por rol y navegación
// Autor: Alberto Mbomio MBOMIO OKOGO — TFG 2025/2026
// Código pensado para principiantes (3 meses de programación)
// ============================================================

// Variable global: guarda quién ha iniciado sesión
var sesionActiva = {
    conectado: false, // false = nadie logueado, true = alguien logueado
    usuario: null,    // texto del input usuario (ejemplo: "doctor")
    rol: null,        // tipo de usuario (ejemplo: "Médico" o "Paciente")
    nombre: null      // nombre que se muestra al dar la bienvenida
};

// Lista de usuarios de prueba (usuario + contraseña + rol + nombre)
var usuariosDemo = {
    "admin": {
        password: "admin123",              // contraseña del administrador
        rol: "Administrador",              // su rol en el sistema
        nombre: "Admin Sistema"            // nombre que verá en pantalla
    },
    "doctor": {
        password: "doc123",                // contraseña del médico
        rol: "Médico",                     // su rol en el sistema
        nombre: "Alberto MBOMIO"           // nombre del médico al iniciar sesión
    },
    "enfermero": {
        password: "enf123",                // contraseña del enfermero
        rol: "Enfermería",                 // su rol
        nombre: "Ana García"               // nombre en pantalla
    },
    "paciente": {
        password: "pac123",                // contraseña del paciente
        rol: "Paciente",                   // su rol
        nombre: "María Esono Nguema"       // nombre en pantalla
    }
};

// ============================================================
// FUNCIONES SENCILLAS PARA SABER EL ROL
// ============================================================

// Devuelve true si quien está logueado es paciente
function esPaciente() {
    // Primero comprobamos que haya alguien conectado
    if (sesionActiva.conectado === false) {
        return false; // nadie logueado, no es paciente
    }
    // Luego comprobamos si su rol es Paciente
    if (sesionActiva.rol === "Paciente") {
        return true; // sí es paciente
    }
    return false; // es otro rol (médico, admin...)
}

// Devuelve true si el paciente puede ver una página concreta
function pacientePuedeVer(seccion) {
    // El paciente solo puede ver "pacientes" y "sobrenosotros"
    if (seccion === "pacientes") {
        return true;
    }
    if (seccion === "sobrenosotros") {
        return true;
    }
    return false; // cualquier otra sección no está permitida
}

// ============================================================
// CUANDO LA PÁGINA CARGA POR PRIMERA VEZ
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    // Buscamos si ya había una sesión guardada en el navegador
    var sesionGuardada = sessionStorage.getItem("sesionClinicaMBOMIO");

    // Si encontramos sesión guardada, entramos directo a la app
    if (sesionGuardada !== null) {
        sesionActiva = JSON.parse(sesionGuardada); // convertimos texto a objeto
        iniciarApp(); // abrimos la aplicación
    } else {
        mostrarLogin(); // si no hay sesión, mostramos el login
    }

    // Cuando el usuario pulsa "Entrar al sistema" en el formulario
    document.getElementById("form-login").addEventListener("submit", function (evento) {
        evento.preventDefault(); // evita que la página se recargue sola
        intentarLogin();         // llamamos a la función que comprueba usuario y contraseña
    });

    // Validación al salir del campo usuario (cuando pierde el foco)
    document.getElementById("input-usuario").addEventListener("blur", function () {
        validarCampoUsuarioLogin();
    });

    // Validación al salir del campo contraseña
    document.getElementById("input-password").addEventListener("blur", function () {
        validarCampoPasswordLogin();
    });

    // Validación INSTANTÁNEA mientras escribe en el campo usuario
    document.getElementById("input-usuario").addEventListener("input", function () {
        validarUsuarioAlInstante();
    });

    // Si escribe en la contraseña, quitamos su error mientras corrige
    document.getElementById("input-password").addEventListener("input", function () {
        if (this.value !== "") {
            marcarCampoLogin("input-password", "err-login-password", true);
        }
    });

    // Botón del menú hamburguesa (solo en móvil)
    var btnMenu = document.getElementById("btn-hamburguesa");
    if (btnMenu !== null) {
        btnMenu.addEventListener("click", function () {
            // abre o cierra el menú al pulsar
            document.getElementById("menu-principal").classList.toggle("menu-abierto");
        });
    }
});

// ============================================================
// MOSTRAR Y OCULTAR PANTALLAS
// ============================================================

// Muestra la pantalla de login y esconde la app
function mostrarLogin() {
    document.getElementById("pantalla-login").style.display = "flex";           // mostramos login
    document.getElementById("pantalla-registro-paciente").classList.add("oculto"); // ocultamos registro
    document.getElementById("app-principal").classList.add("oculto");           // ocultamos la app
}

// Muestra la app después de un login correcto
function iniciarApp() {
    document.getElementById("pantalla-login").style.display = "none";              // ocultamos login
    document.getElementById("pantalla-registro-paciente").classList.add("oculto"); // ocultamos registro
    document.getElementById("app-principal").classList.remove("oculto");           // mostramos la app
    document.getElementById("app-principal").style.display = "block";

    // Escribimos el nombre y rol en la barra superior
    var elemNombre = document.getElementById("nombre-usuario-nav");
    if (elemNombre !== null) {
        elemNombre.textContent = sesionActiva.nombre + " (" + sesionActiva.rol + ")";
    }

    configurarMenuSegunRol(); // mostramos u ocultamos menú según el rol

    // Paciente va a su módulo; el resto va al inicio
    if (esPaciente() === true) {
        navegarA("pacientes");
    } else {
        navegarA("inicio");
    }
}

// ============================================================
// VALIDACIONES DEL FORMULARIO DE LOGIN
// ============================================================

// Expresión regular: detecta si el texto tiene algún número (0-9)
// El símbolo [0-9] significa "cualquier dígito del 0 al 9"
var regexTieneNumeros = /[0-9]/;

// Expresión regular: el usuario solo puede tener letras (a-z, A-Z)
// ^ = empieza aquí, + = una o más letras, $ = termina aquí
var regexSoloLetras = /^[a-zA-Z]+$/;

// Comprueba al instante mientras el usuario escribe en el campo USUARIO
function validarUsuarioAlInstante() {
    var usuario = document.getElementById("input-usuario").value; // leemos lo que escribe

    // Si está vacío, no mostramos error todavía (validamos al enviar)
    if (usuario === "") {
        marcarCampoLogin("input-usuario", "err-login-usuario", true);
        return;
    }

    // regexTieneNumeros.test() devuelve true si encuentra un número
    if (regexTieneNumeros.test(usuario) === true) {
        document.getElementById("err-login-usuario").textContent = "Los datos no son válidos. No se permiten números";
        marcarCampoLogin("input-usuario", "err-login-usuario", false);
        return;
    }

    // Si no hay números y tiene texto, el campo está bien por ahora
    marcarCampoLogin("input-usuario", "err-login-usuario", true);
}

// Limpia todos los errores visuales del formulario de login
function limpiarErroresLogin() {
    document.getElementById("input-usuario").classList.remove("error");      // quita borde rojo del usuario
    document.getElementById("input-password").classList.remove("error");    // quita borde rojo de la contraseña
    document.getElementById("err-login-usuario").classList.remove("visible"); // oculta mensaje de usuario
    document.getElementById("err-login-password").classList.remove("visible"); // oculta mensaje de contraseña
    document.getElementById("error-login").classList.remove("visible");     // oculta mensaje de credenciales
}

// Marca un campo como correcto (true) o incorrecto (false)
function marcarCampoLogin(idCampo, idError, esValido) {
    var campo = document.getElementById(idCampo);   // input del formulario
    var error = document.getElementById(idError);   // span del mensaje de error

    if (esValido === true) {
        campo.classList.remove("error");            // quitamos borde rojo
        error.classList.remove("visible");          // ocultamos el mensaje
    } else {
        campo.classList.add("error");               // ponemos borde rojo
        error.classList.add("visible");             // mostramos el mensaje
    }
}

// Valida el campo usuario del login
function validarCampoUsuarioLogin() {
    var usuario = document.getElementById("input-usuario").value; // leemos el valor
    usuario = usuario.trim();                                     // quitamos espacios

    // Regla 1: no puede estar vacío
    if (usuario === "") {
        document.getElementById("err-login-usuario").textContent = "El usuario es obligatorio";
        marcarCampoLogin("input-usuario", "err-login-usuario", false);
        return false;
    }

    // Regla 2: mínimo 3 caracteres
    if (usuario.length < 3) {
        document.getElementById("err-login-usuario").textContent = "El usuario debe tener al menos 3 caracteres";
        marcarCampoLogin("input-usuario", "err-login-usuario", false);
        return false;
    }

    // Regla 3: expresión regular — no puede tener números
    if (regexTieneNumeros.test(usuario) === true) {
        document.getElementById("err-login-usuario").textContent = "Los datos no son válidos. No se permiten números";
        marcarCampoLogin("input-usuario", "err-login-usuario", false);
        return false;
    }

    // Regla 4: expresión regular — solo letras (a-z, A-Z)
    if (regexSoloLetras.test(usuario) === false) {
        document.getElementById("err-login-usuario").textContent = "Los datos no son válidos. Solo se permiten letras";
        marcarCampoLogin("input-usuario", "err-login-usuario", false);
        return false;
    }

    // Si pasa todas las reglas, el campo es válido
    marcarCampoLogin("input-usuario", "err-login-usuario", true);
    return true;
}

// Valida el campo contraseña del login
function validarCampoPasswordLogin() {
    var password = document.getElementById("input-password").value; // leemos la contraseña

    // Regla 1: no puede estar vacía
    if (password === "") {
        document.getElementById("err-login-password").textContent = "La contraseña es obligatoria";
        marcarCampoLogin("input-password", "err-login-password", false);
        return false;
    }

    // Regla 2: mínimo 4 caracteres
    if (password.length < 4) {
        document.getElementById("err-login-password").textContent = "La contraseña debe tener al menos 4 caracteres";
        marcarCampoLogin("input-password", "err-login-password", false);
        return false;
    }

    // Si pasa las reglas, el campo es válido
    marcarCampoLogin("input-password", "err-login-password", true);
    return true;
}

// Valida todo el formulario antes de comprobar credenciales
function validarFormularioLogin() {
    var usuarioOk = validarCampoUsuarioLogin();   // validamos usuario
    var passwordOk = validarCampoPasswordLogin(); // validamos contraseña

    // Los dos deben ser true para continuar
    if (usuarioOk === true && passwordOk === true) {
        return true;
    }
    return false;
}

// ============================================================
// INICIO DE SESIÓN (LOGIN)
// ============================================================

function intentarLogin() {
    // Primero validamos que los campos estén bien rellenados
    limpiarErroresLogin(); // limpiamos errores viejos de credenciales

    var formularioValido = validarFormularioLogin();
    if (formularioValido === false) {
        mostrarNotificacion("Revisa los campos del formulario de login", "error");
        return; // no seguimos si hay errores de validación
    }

    // Leemos lo que escribió el usuario en los inputs
    var usuario = document.getElementById("input-usuario").value;
    var password = document.getElementById("input-password").value;
    usuario = usuario.trim(); // quitamos espacios al inicio y final

    // Buscamos si ese usuario existe en nuestra lista usuariosDemo
    var datosUsuario = usuariosDemo[usuario];

    // Si el usuario NO existe, mostramos error y terminamos
    if (datosUsuario === undefined) {
        mostrarNotificacion("Usuario o contraseña incorrectos", "error");
        document.getElementById("input-usuario").classList.add("error");
        document.getElementById("input-password").classList.add("error");
        document.getElementById("error-login").classList.add("visible");
        return; // salimos de la función
    }

    // Si la contraseña NO coincide, mostramos error y terminamos
    if (datosUsuario.password !== password) {
        mostrarNotificacion("Usuario o contraseña incorrectos", "error");
        document.getElementById("input-usuario").classList.add("error");
        document.getElementById("input-password").classList.add("error");
        document.getElementById("error-login").classList.add("visible");
        return; // salimos de la función
    }

    // Si llegamos aquí, usuario y contraseña son correctos
    sesionActiva.conectado = true;           // marcamos que hay alguien logueado
    sesionActiva.usuario = usuario;          // guardamos el nombre de usuario
    sesionActiva.rol = datosUsuario.rol;     // guardamos el rol (Médico, Paciente...)
    sesionActiva.nombre = datosUsuario.nombre; // guardamos el nombre para el mensaje

    // Guardamos la sesión en el navegador para no pedir login al recargar
    sessionStorage.setItem("sesionClinicaMBOMIO", JSON.stringify(sesionActiva));

    // Mensaje de bienvenida con el nombre del usuario (ej: "Alberto MBOMIO" si es médico)
    mostrarNotificacion("¡Bienvenido, " + sesionActiva.nombre + "!", "exito");

    iniciarApp(); // entramos a la aplicación
}

// ============================================================
// CERRAR SESIÓN
// ============================================================

function cerrarSesion() {
    sessionStorage.removeItem("sesionClinicaMBOMIO"); // borramos sesión del navegador
    sesionActiva.conectado = false;  // nadie logueado
    sesionActiva.usuario = null;     // limpiamos datos
    sesionActiva.rol = null;
    sesionActiva.nombre = null;
    document.body.classList.remove("modo-paciente"); // quitamos clases de rol
    document.body.classList.remove("modo-personal");
    mostrarLogin(); // volvemos al login
    mostrarNotificacion("Sesión cerrada correctamente", "info");
}

// ============================================================
// SELECCIONAR ROL EN EL LOGIN (botones Médico, Admin, Paciente...)
// ============================================================

function seleccionarRol(rolElegido, elemento) {
    // Quitamos la clase "seleccionado" de todos los botones de rol
    var botones = document.querySelectorAll(".opcion-rol");
    var i = 0;
    while (i < botones.length) {
        botones[i].classList.remove("seleccionado");
        i = i + 1;
    }
    // Marcamos el botón que acaba de pulsar el usuario
    elemento.classList.add("seleccionado");

    // Según el botón pulsado, rellenamos usuario y contraseña automáticamente
    if (rolElegido === "medico") {
        document.getElementById("input-usuario").value = "doctor";
        document.getElementById("input-password").value = usuariosDemo["doctor"].password;
    }
    if (rolElegido === "admin") {
        document.getElementById("input-usuario").value = "admin";
        document.getElementById("input-password").value = usuariosDemo["admin"].password;
    }
    if (rolElegido === "enfermeria") {
        document.getElementById("input-usuario").value = "enfermero";
        document.getElementById("input-password").value = usuariosDemo["enfermero"].password;
    }
    if (rolElegido === "paciente") {
        document.getElementById("input-usuario").value = "paciente";
        document.getElementById("input-password").value = usuariosDemo["paciente"].password;
    }

    // Limpiamos errores al autocompletar con un botón de rol
    limpiarErroresLogin();
}

// ============================================================
// CONFIGURAR MENÚ SEGÚN EL ROL DEL USUARIO
// ============================================================

function configurarMenuSegunRol() {
    // Obtenemos todos los enlaces del menú de navegación
    var enlaces = document.querySelectorAll(".navbar-menu a");
    var i = 0;

    // Recorremos cada enlace del menú uno por uno
    while (i < enlaces.length) {
        var enlace = enlaces[i];                              // enlace actual
        var seccion = enlace.getAttribute("data-seccion");    // nombre de la sección (inicio, pacientes...)
        var li = enlace.parentNode;                           // el <li> padre del enlace

        if (esPaciente() === true) {
            // PACIENTE: solo ve Pacientes y Sobre Nosotros
            if (pacientePuedeVer(seccion) === true) {
                enlace.classList.remove("oculto"); // mostramos este enlace
                li.classList.remove("oculto");
            } else {
                enlace.classList.add("oculto");    // ocultamos este enlace
                li.classList.add("oculto");
            }
        } else {
            // PERSONAL (médico, admin...): ve todo el menú
            enlace.classList.remove("oculto");
            li.classList.remove("oculto");
        }

        i = i + 1; // pasamos al siguiente enlace
    }

    // Configuramos qué pasa al pulsar el logo de la clínica
    var logoNav = document.querySelector(".navbar-logo");
    if (logoNav !== null) {
        logoNav.onclick = function (evento) {
            evento.preventDefault(); // no recarga la página
            if (esPaciente() === true) {
                navegarA("pacientes"); // paciente va a su módulo
            } else {
                navegarA("inicio");    // personal va al inicio
            }
            return false;
        };
    }

    // Añadimos una clase al <body> para que el CSS muestre u oculte contenido
    if (esPaciente() === true) {
        document.body.classList.add("modo-paciente");    // modo paciente activo
        document.body.classList.remove("modo-personal");
    } else {
        document.body.classList.add("modo-personal");    // modo personal activo
        document.body.classList.remove("modo-paciente");
    }
}

// ============================================================
// REGISTRO EXTERNO (pantalla antes del login)
// ============================================================

function mostrarRegistroPaciente() {
    document.getElementById("pantalla-login").style.display = "none";
    document.getElementById("pantalla-registro-paciente").classList.remove("oculto");
    document.getElementById("pantalla-registro-paciente").style.display = "flex";
}

function volverAlLogin() {
    document.getElementById("pantalla-registro-paciente").classList.add("oculto");
    document.getElementById("pantalla-registro-paciente").style.display = "none";
    document.getElementById("pantalla-login").style.display = "flex";
}

// ============================================================
// NAVEGAR ENTRE PÁGINAS DE LA APP
// ============================================================

function navegarA(seccion) {
    // Si es paciente e intenta ir a una sección prohibida, lo mandamos a pacientes
    if (esPaciente() === true) {
        if (pacientePuedeVer(seccion) === false) {
            mostrarNotificacion("No tienes acceso a esta sección", "info");
            seccion = "pacientes";
        }
    }

    // Ocultamos todas las páginas
    var paginas = document.querySelectorAll(".pagina");
    var i = 0;
    while (i < paginas.length) {
        paginas[i].classList.remove("pagina-activa");
        i = i + 1;
    }

    // Mostramos solo la página que el usuario quiere ver
    var pagina = document.getElementById("pagina-" + seccion);
    if (pagina !== null) {
        pagina.classList.add("pagina-activa");
    }

    // Marcamos el enlace activo en el menú
    var enlaces = document.querySelectorAll(".navbar-menu a");
    var j = 0;
    while (j < enlaces.length) {
        enlaces[j].classList.remove("activo");
        if (enlaces[j].getAttribute("data-seccion") === seccion) {
            enlaces[j].classList.add("activo");
        }
        j = j + 1;
    }

    document.getElementById("menu-principal").classList.remove("menu-abierto");
    window.scrollTo(0, 0);

    // Actualizamos las tablas de citas al cambiar de página
    if (seccion === "citas") {
        if (typeof pintarTablaCitas === "function") {
            pintarTablaCitas();
        }
    }
    if (seccion === "pacientes") {
        if (typeof pintarMisCitas === "function") {
            pintarMisCitas();
        }
    }
}
