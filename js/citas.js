// js/citas.js
// Lógica del wizard de citas: navegación entre pasos, renderizado de
// servicios/calendario, selección, validación del formulario y resumen final.
// Depende de `servicios` (js/data/servicios.js) y `formatearPrecio` (js/carrito.js).

// ---------- Estado del wizard ----------
// En memoria, no en localStorage: una reserva a medias no debe sobrevivir
// un cierre de pestaña, a diferencia del carrito de compras.
let servicioSeleccionado = null;
let fechaSeleccionada = null;
let horaSeleccionada = null;
let datosCliente = null;

const PASOS = ["servicio", "calendario", "hora", "datos", "confirmacion"];

const CATEGORIA_LABELS = {
    color: "Color",
    retoque: "Retoques",
    tratamiento: "Tratamientos",
    styling: "Styling",
    corte: "Cortes"
};

const DIA_CERRADO = 0; // 0 = domingo. Cambiar si el salón cierra otro día.
const DIAS_A_MOSTRAR = 14;

// ---------- Navegación entre pasos ----------

function mostrarPaso(nombrePaso) {
    PASOS.forEach(paso => {
        const seccion = document.getElementById(`paso-${paso}`);
        if (seccion) seccion.hidden = paso !== nombrePaso;
    });

    const indiceActual = PASOS.indexOf(nombrePaso);
    document.querySelectorAll(".wizard-progreso li").forEach(li => {
        const indiceLi = PASOS.indexOf(li.dataset.paso);
        li.classList.remove("activo", "completado");
        if (indiceLi === indiceActual) {
            li.classList.add("activo");
        } else if (indiceLi < indiceActual) {
            li.classList.add("completado");
        }
    });

    document.querySelector(".citas-wizard").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- Formateo ----------

function formatearDuracion(minutos) {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    if (horas === 0) return `${mins}min`;
    if (mins === 0) return `${horas}h`;
    return `${horas}h ${mins}min`;
}

function formatearFechaLegible(isoFecha) {
    const [anio, mes, dia] = isoFecha.split("-").map(Number);
    const fecha = new Date(anio, mes - 1, dia);
    return fecha.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });
}

function formatearHoraLegible(hora24) {
    return hora24 === "08:30" ? "8:30 AM" : "2:00 PM";
}

// ---------- Paso 1: Servicios ----------

function agruparPorCategoria(lista) {
    return lista.reduce((grupos, item) => {
        if (!grupos[item.categoria]) grupos[item.categoria] = [];
        grupos[item.categoria].push(item);
        return grupos;
    }, {});
}

function crearTarjetaServicio(servicio) {
    return `
        <button type="button" class="servicio-card" data-servicio-id="${servicio.id}" aria-pressed="false">
            <div class="servicio-foto-wrapper">
                <img src="${servicio.imagen}" alt="${servicio.nombre}" loading="lazy">
                <span class="servicio-categoria-badge">${CATEGORIA_LABELS[servicio.categoria] || servicio.categoria}</span>
            </div>
            <div class="servicio-card-info">
                <h4 class="servicio-nombre">${servicio.nombre}</h4>
                <p class="servicio-meta">${formatearDuracion(servicio.duracionMinutos)} · ${formatearPrecio(servicio.precio)}</p>
            </div>
        </button>
    `;
}

function renderizarServicios() {
    const contenedor = document.getElementById("contenedor-servicios");
    const grupos = agruparPorCategoria(servicios);

    contenedor.innerHTML = Object.entries(grupos).map(([categoria, listaServicios]) => `
        <div class="categoria-grupo">
            <h3 class="categoria-titulo">${CATEGORIA_LABELS[categoria] || categoria}</h3>
            <div class="servicios-grid">
                ${listaServicios.map(crearTarjetaServicio).join("")}
            </div>
        </div>
    `).join("");
}

function actualizarResumenesServicio() {
    const texto = `${servicioSeleccionado.nombre} — ${formatearDuracion(servicioSeleccionado.duracionMinutos)} — ${formatearPrecio(servicioSeleccionado.precio)}`;
    const resumenCalendario = document.getElementById("resumen-servicio-calendario");
    const resumenHora = document.getElementById("resumen-servicio-hora");
    if (resumenCalendario) resumenCalendario.textContent = texto;
    if (resumenHora) resumenHora.textContent = texto;
}

function seleccionarServicio(id) {
    servicioSeleccionado = servicios.find(s => s.id === id);
    if (!servicioSeleccionado) return;

    document.querySelectorAll(".servicio-card").forEach(card => {
        const seleccionado = card.dataset.servicioId === id;
        card.classList.toggle("seleccionado", seleccionado);
        card.setAttribute("aria-pressed", String(seleccionado));
    });

    actualizarResumenesServicio();
    renderizarCalendario();
    mostrarPaso("calendario");
}

// ---------- Paso 2: Calendario ----------

function generarFechasDisponibles() {
    const fechas = [];
    const hoy = new Date();

    for (let i = 1; fechas.length < DIAS_A_MOSTRAR; i++) {
        const fecha = new Date(hoy);
        fecha.setDate(hoy.getDate() + i);
        if (fecha.getDay() !== DIA_CERRADO) {
            fechas.push(fecha);
        }
    }
    return fechas;
}

function crearBotonDia(fecha) {
    const isoFecha = fecha.toISOString().split("T")[0];
    const numero = fecha.getDate();
    const mes = fecha.toLocaleDateString("es-CO", { month: "short" }).replace(".", "");

    return `
        <button type="button" class="calendario-dia" data-fecha="${isoFecha}" aria-pressed="false">
            <span class="calendario-dia-num">${numero}</span>
            <span class="calendario-dia-mes">${mes}</span>
        </button>
    `;
}

function renderizarCalendario() {
    const contenedor = document.getElementById("contenedor-calendario");
    contenedor.innerHTML = generarFechasDisponibles().map(crearBotonDia).join("");
}

function seleccionarFecha(fecha) {
    fechaSeleccionada = fecha;
    document.querySelectorAll(".calendario-dia").forEach(dia => {
        const seleccionado = dia.dataset.fecha === fecha;
        dia.classList.toggle("seleccionado", seleccionado);
        dia.setAttribute("aria-pressed", String(seleccionado));
    });
    mostrarPaso("hora");
}

// ---------- Paso 3: Hora ----------

function seleccionarHora(hora) {
    horaSeleccionada = hora;
    document.querySelectorAll(".horario-boton").forEach(boton => {
        const seleccionado = boton.dataset.hora === hora;
        boton.classList.toggle("seleccionado", seleccionado);
        boton.setAttribute("aria-pressed", String(seleccionado));
    });
    mostrarPaso("datos");
}

// ---------- Paso 4: Datos del cliente ----------

function validarCampo(input) {
    const errorSpan = document.querySelector(`[data-error-para="${input.id}"]`);
    let mensaje = "";

    if (input.validity.valueMissing) {
        mensaje = "Este campo es obligatorio.";
    } else if (input.id === "nombre-cliente" && input.value.trim().length < 3) {
        mensaje = "Ingresa tu nombre completo (mínimo 3 caracteres).";
    } else if (input.id === "email-cliente" && input.validity.typeMismatch) {
        mensaje = "Ingresa un correo electrónico válido.";
    } else if (input.id === "telefono-cliente") {
        const soloDigitos = input.value.replace(/\D/g, "");
        if (soloDigitos.length < 7) {
            mensaje = "Ingresa un número de teléfono válido (mínimo 7 dígitos).";
        }
    }

    if (errorSpan) errorSpan.textContent = mensaje;
    return mensaje === "";
}

function validarFormulario() {
    const camposClave = ["nombre-cliente", "telefono-cliente", "email-cliente"];
    let esValido = true;

    camposClave.forEach(id => {
        if (!validarCampo(document.getElementById(id))) esValido = false;
    });

    return esValido;
}

function manejarSubmitDatos(evento) {
    evento.preventDefault();
    if (!validarFormulario()) return;

    const form = evento.target;
    datosCliente = {
        nombre: form.nombre.value.trim(),
        telefono: form.telefono.value.trim(),
        email: form.email.value.trim(),
        notas: form.notas.value.trim()
    };

    mostrarResumenFinal();
    mostrarPaso("confirmacion");
}

// ---------- Paso 5: Confirmación y pago ----------

function crearLineaResumen(etiqueta, valor) {
    const parrafo = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = `${etiqueta}:`;
    parrafo.appendChild(strong);
    parrafo.append(` ${valor}`); // textContent implícito: nunca se interpreta como HTML
    return parrafo;
}

function mostrarResumenFinal() {
    const contenedor = document.getElementById("resumen-final");
    contenedor.innerHTML = ""; // limpiamos, pero construimos el contenido con DOM, no con strings

    contenedor.append(
        crearLineaResumen("Servicio", servicioSeleccionado.nombre),
        crearLineaResumen("Duración", formatearDuracion(servicioSeleccionado.duracionMinutos)),
        crearLineaResumen("Fecha", formatearFechaLegible(fechaSeleccionada)),
        crearLineaResumen("Hora", formatearHoraLegible(horaSeleccionada)),
        crearLineaResumen("Cliente", datosCliente.nombre),
        crearLineaResumen("Teléfono", datosCliente.telefono),
        crearLineaResumen("Correo", datosCliente.email)
    );

    // Las notas son opcionales: solo se muestran si el cliente escribió algo.
    if (datosCliente.notas) {
        contenedor.appendChild(crearLineaResumen("Notas", datosCliente.notas));
    }

    const precioTotal = crearLineaResumen("Total a pagar", formatearPrecio(servicioSeleccionado.precio));
    precioTotal.classList.add("resumen-precio-total");
    contenedor.appendChild(precioTotal);
}

function manejarReservarPagar() {
    // PENDIENTE: conectar aquí la pasarela de pago real (Wompi, PayU o
    // Mercado Pago). Por ahora se simula una confirmación exitosa.
    const boton = document.getElementById("boton-reservar-pagar");
    const mensaje = document.getElementById("mensaje-confirmacion");

    boton.disabled = true;
    boton.textContent = "Procesando...";

    setTimeout(() => {
        boton.hidden = true;
        mensaje.textContent = `¡Listo, ${datosCliente.nombre}! Tu cita quedó reservada. Te contactaremos por WhatsApp para confirmar el pago.`;
        mensaje.hidden = false;
    }, 1200);
}

// ---------- Inicialización y delegación de eventos ----------

function inicializarWizard() {
    renderizarServicios();

    const wizard = document.querySelector(".citas-wizard");

    wizard.addEventListener("click", (evento) => {
        const tarjetaServicio = evento.target.closest(".servicio-card");
        if (tarjetaServicio) {
            seleccionarServicio(tarjetaServicio.dataset.servicioId);
            return;
        }

        const diaCalendario = evento.target.closest(".calendario-dia");
        if (diaCalendario) {
            seleccionarFecha(diaCalendario.dataset.fecha);
            return;
        }

        const botonHora = evento.target.closest(".horario-boton");
        if (botonHora) {
            seleccionarHora(botonHora.dataset.hora);
            return;
        }

        const botonAtras = evento.target.closest(".wizard-atras");
        if (botonAtras) {
            mostrarPaso(botonAtras.dataset.volverA);
            return;
        }

        if (evento.target.closest("#boton-reservar-pagar")) {
            manejarReservarPagar();
        }
    });

    const formDatos = document.getElementById("form-datos-cliente");
    formDatos.addEventListener("submit", manejarSubmitDatos);

    // Revalida en tiempo real mientras el usuario escribe, para que el
    // mensaje de error desaparezca apenas corrige el campo.
    formDatos.addEventListener("input", (evento) => {
        if (evento.target.matches("#nombre-cliente, #telefono-cliente, #email-cliente")) {
            validarCampo(evento.target);
        }
    });
}

document.addEventListener("DOMContentLoaded", inicializarWizard);
