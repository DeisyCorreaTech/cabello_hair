// js/productos.js
// Lógica específica de la página Productos: renderizar tarjetas,
// buscador y filtro por categoría. El carrito vive en js/carrito.js.

function crearTarjetaProducto(producto) {
    return `
        <article class="tarjeta-producto" data-id="${producto.id}" data-categoria="${producto.categoria}">
            <div class="tarjeta-foto-wrapper">
                <img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy">
                <span class="tarjeta-categoria-badge">${producto.categoria}</span>
            </div>
            <div class="tarjeta-info">
                <h3 class="tarjeta-nombre">${producto.nombre}</h3>
                <p class="tarjeta-precio">${formatearPrecio(producto.precio)}</p>
                <button type="button" class="boton boton-agregar" data-id="${producto.id}">
                    Agregar al carrito
                </button>
            </div>
        </article>
    `;
}

function renderizarProductos(listaProductos, contenedor) {
    const mensajeVacio = document.getElementById("mensaje-vacio");
    if (listaProductos.length === 0) {
        contenedor.innerHTML = "";
        if (mensajeVacio) mensajeVacio.hidden = false;
        return;
    }
    if (mensajeVacio) mensajeVacio.hidden = true;
    contenedor.innerHTML = listaProductos.map(crearTarjetaProducto).join("");
}

// ---------- Filtro y buscador ----------

function poblarFiltroCategorias() {
    const select = document.getElementById("filtro-categoria");
    const categorias = [...new Set(productos.map(p => p.categoria))];

    categorias.forEach(categoria => {
        const option = document.createElement("option");
        option.value = categoria;
        option.textContent = categoria;
        select.appendChild(option);
    });
}

function aplicarFiltros() {
    const texto = document.getElementById("buscador").value.trim().toLowerCase();
    const categoria = document.getElementById("filtro-categoria").value;

    const resultado = productos.filter(p => {
        const coincideTexto = p.nombre.toLowerCase().includes(texto);
        const coincideCategoria = categoria === "todos" || p.categoria === categoria;
        return coincideTexto && coincideCategoria;
    });

    renderizarProductos(resultado, document.getElementById("contenedor-catalogo"));
}

// ---------- Inicialización y eventos ----------

document.addEventListener("DOMContentLoaded", () => {
    const destacados = productos.filter(p => p.destacado);
    renderizarProductos(destacados, document.getElementById("contenedor-destacados"));
    renderizarProductos(productos, document.getElementById("contenedor-catalogo"));

    poblarFiltroCategorias();

    document.getElementById("buscador").addEventListener("input", aplicarFiltros);
    document.getElementById("filtro-categoria").addEventListener("change", aplicarFiltros);

    // Delegación de eventos: un solo listener en <main> capta clics
    // en botones "Agregar al carrito" que aún no existen al cargar la página
    // (se crean dinámicamente después).
    document.querySelector("main").addEventListener("click", (evento) => {
        const botonAgregar = evento.target.closest(".boton-agregar");
        if (botonAgregar) {
            agregarAlCarrito(botonAgregar.dataset.id);
        }
    });
});