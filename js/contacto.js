// js/contacto.js
// Validación y envío simulado del formulario de contacto.
// Mismo patrón de validación que citas.js (validarCampo / validarFormulario),
// simplificado para los campos de esta página.

function validarCampoContacto(input) {
    const errorSpan = document.querySelector(`[data-error-para="${input.id}"]`);
    let mensaje = "";

    if (input.validity.valueMissing) {
        mensaje = "Este campo es obligatorio.";
    } else if ((input.id === "nombre-contacto" || input.id === "apellido-contacto") && input.value.trim().length < 2) {
        mensaje = "Ingresa al menos 2 caracteres.";
    } else if (input.id === "email-contacto" && input.validity.typeMismatch) {
        mensaje = "Ingresa un correo electrónico válido.";
    } else if (input.id === "telefono-contacto" && input.value.trim() !== "") {
        // El teléfono es opcional: solo se valida el formato si el usuario escribió algo.
        const valor = input.value.trim();
        const soloNumeros = /^[0-9]+$/.test(valor); // únicamente dígitos, nada más

        if (!soloNumeros) {
            mensaje = "El teléfono solo puede contener números.";
        } else if (valor.length < 7) {
            mensaje = "Ingresa un número de teléfono válido (mínimo 7 dígitos) o deja el campo vacío.";
        }
    }

    if (errorSpan) errorSpan.textContent = mensaje;
    return mensaje === "";
}

function validarFormularioContacto() {
    // El teléfono no está en esta lista porque no es obligatorio, pero
    // se valida igual más abajo: si tiene contenido, su formato debe
    // ser correcto para que el formulario se pueda enviar.
    const camposObligatorios = ["nombre-contacto", "apellido-contacto", "email-contacto"];
    let esValido = true;

    camposObligatorios.forEach(id => {
        if (!validarCampoContacto(document.getElementById(id))) esValido = false;
    });

    if (!validarCampoContacto(document.getElementById("telefono-contacto"))) esValido = false;

    return esValido;
}

function manejarSubmitContacto(evento) {
    evento.preventDefault();
    if (!validarFormularioContacto()) return;

    // PENDIENTE: conectar aquí un servicio real de envío de formularios
    // (Formspree, EmailJS) o backend propio. Por ahora se simula el envío.
    const form = evento.target;
    const mensajeConfirmacion = document.getElementById("mensaje-confirmacion-contacto");
    const botonSubmit = form.querySelector("button[type='submit']");

    botonSubmit.disabled = true;
    botonSubmit.textContent = "Enviando...";

    setTimeout(() => {
        form.reset();
        botonSubmit.hidden = true;
        mensajeConfirmacion.textContent = "¡Gracias por escribirnos! Te responderemos pronto.";
        mensajeConfirmacion.hidden = false;
    }, 1000);
}

function inicializarFormularioContacto() {
    const form = document.getElementById("form-contacto");

    form.addEventListener("submit", manejarSubmitContacto);

    // Revalida en tiempo real mientras el usuario escribe, para que el
    // mensaje de error desaparezca apenas corrige el campo.
    form.addEventListener("input", (evento) => {
        if (evento.target.matches("#nombre-contacto, #apellido-contacto, #email-contacto, #telefono-contacto")) {
            validarCampoContacto(evento.target);
        }
    });
}

document.addEventListener("DOMContentLoaded", inicializarFormularioContacto);