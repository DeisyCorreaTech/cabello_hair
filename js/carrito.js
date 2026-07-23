// js/carrito.js
// Lógica del carrito, compartida por index.html, nosotros.html y productos.html.
// Depende de `productos` (definido en js/data/productos.js) solo para leer
// nombre y precio actuales — el carrito en sí nunca guarda esos datos.

const CARRITO_KEY = "carrito-cabello-moda";
let carrito = cargarCarrito();

function formatearPrecio(precio) {
    return "$ " + precio.toLocaleString("es-CO");
}

function cargarCarrito() {
    try {
        const guardado = localStorage.getItem(CARRITO_KEY);
        return guardado ? JSON.parse(guardado) : [];
    } catch {
        return [];
    }
}

function guardarCarrito() {
    localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito));
}

function agregarAlCarrito(id) {
    const item = carrito.find(i => i.id === id);
    if (item) {
        item.cantidad++;
    } else {
        carrito.push({ id, cantidad: 1 });
    }
    guardarCarrito();
    renderizarCarrito();
}

function cambiarCantidad(id, delta) {
    const item = carrito.find(i => i.id === id);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        carrito = carrito.filter(i => i.id !== id);
    }
    guardarCarrito();
    renderizarCarrito();
}

function vaciarCarrito() {
    carrito = [];
    guardarCarrito();
    renderizarCarrito();
}

function renderizarCarrito() {
    const lista = document.getElementById("lista-carrito");
    const mensajeVacio = document.getElementById("mensaje-carrito-vacio");
    const totalTexto = document.getElementById("total-carrito");
    const contador = document.getElementById("contador-carrito");

    // Si alguna página no tiene estos elementos por algún motivo, no truena.
    if (!lista || !contador) return;

    const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    contador.textContent = totalItems;

    if (carrito.length === 0) {
        lista.innerHTML = "";
        if (mensajeVacio) mensajeVacio.hidden = false;
        if (totalTexto) totalTexto.textContent = formatearPrecio(0);
        return;
    }

    if (mensajeVacio) mensajeVacio.hidden = true;

    let total = 0;

    // "productos" solo existe en páginas que cargan js/data/productos.js.
    // En index.html y nosotros.html no lo tenemos, así que mostramos
    // el id como referencia hasta que el usuario visite Productos.
    const catalogoDisponible = typeof productos !== "undefined";

    lista.innerHTML = carrito.map(item => {
        const producto = catalogoDisponible ? productos.find(p => p.id === item.id) : null;
        const nombre = producto ? producto.nombre : item.id;
        const precio = producto ? producto.precio : 0;
        const subtotal = precio * item.cantidad;
        total += subtotal;

        return `
            <li class="item-carrito">
                <span>${nombre}</span>
                <div class="controles-cantidad">
                    <button type="button" data-accion="restar" data-id="${item.id}">−</button>
                    <span>${item.cantidad}</span>
                    <button type="button" data-accion="sumar" data-id="${item.id}">+</button>
                </div>
                <span>${formatearPrecio(subtotal)}</span>
            </li>
        `;
    }).join("");

    if (totalTexto) totalTexto.textContent = formatearPrecio(total);
}

function inicializarCarrito() {
    renderizarCarrito();

    const listaCarrito = document.getElementById("lista-carrito");
    if (listaCarrito) {
        listaCarrito.addEventListener("click", (evento) => {
            const boton = evento.target.closest("button[data-accion]");
            if (!boton) return;
            const delta = boton.dataset.accion === "sumar" ? 1 : -1;
            cambiarCantidad(boton.dataset.id, delta);
        });
    }

    const botonCarrito = document.getElementById("boton-carrito");
    const panelCarrito = document.getElementById("panel-carrito");
    if (botonCarrito && panelCarrito) {
        botonCarrito.addEventListener("click", () => {
            panelCarrito.hidden = false;
        });
    }

    const botonCerrar = document.getElementById("boton-cerrar-carrito");
    if (botonCerrar && panelCarrito) {
        botonCerrar.addEventListener("click", () => {
            panelCarrito.hidden = true;
        });
    }

    const botonVaciar = document.getElementById("boton-vaciar-carrito");
    if (botonVaciar) {
        botonVaciar.addEventListener("click", vaciarCarrito);
    }
}

document.addEventListener("DOMContentLoaded", inicializarCarrito);