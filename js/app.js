/**
 * Lógica principal de la tienda de bolsos
 * - Filtrado por estado (Disponibles / Bajo encargo / Todos)
 * - Filtrado por categoría y búsqueda por texto
 * - Modal de detalle con selector de color y nota para encargos
 * - Carrito persistente en localStorage + envío por WhatsApp
 */

(() => {
  const STORAGE_KEY = "tatalyvo_bolsa_v1";

  const estado = {
    filtroEstado: "todos",
    filtroCategoria: "Todas",
    busqueda: "",
    productoActivo: null,
    colorSeleccionado: "",
    carrito: cargarCarrito()
  };

  // Referencias del DOM
  const els = {
    nombreTienda: document.getElementById("nombre-tienda"),
    subtituloTienda: document.getElementById("subtitulo-tienda"),
    footerNombre: document.getElementById("footer-nombre"),
    footerEnvio: document.getElementById("footer-envio"),
    textoAnticipo: document.getElementById("texto-anticipo"),

    heroCountDisponible: document.getElementById("hero-count-disponible"),
    heroCountEncargo: document.getElementById("hero-count-encargo"),
    countTodos: document.getElementById("count-todos"),
    countDisponible: document.getElementById("count-disponible"),
    countEncargo: document.getElementById("count-encargo"),

    buscador: document.getElementById("buscador-productos"),
    statusTabs: document.querySelectorAll(".status-tab"),
    filtrosCategoria: document.getElementById("filtros-categoria"),
    gridProductos: document.getElementById("grid-productos"),
    estadoVacio: document.getElementById("estado-vacio"),
    btnLimpiarFiltros: document.getElementById("btn-limpiar-filtros"),

    // Modal
    modalBackdrop: document.getElementById("modal-producto"),
    btnCerrarModal: document.getElementById("btn-cerrar-modal"),
    modalImagen: document.getElementById("modal-imagen"),
    modalBadges: document.getElementById("modal-badges"),
    modalTitulo: document.getElementById("modal-titulo"),
    modalPrecio: document.getElementById("modal-precio"),
    modalDescripcion: document.getElementById("modal-descripcion"),
    modalMedidas: document.getElementById("modal-medidas"),
    modalMaterial: document.getElementById("modal-material"),
    modalEntrega: document.getElementById("modal-entrega"),
    modalColores: document.getElementById("modal-colores"),
    labelColor: document.getElementById("label-color"),
    campoNotaEncargo: document.getElementById("campo-nota-encargo"),
    inputNotaEncargo: document.getElementById("input-nota-encargo"),
    modalAvisoEncargo: document.getElementById("modal-aviso-encargo"),
    btnModalAgregar: document.getElementById("btn-modal-agregar"),

    // Carrito
    btnAbrirCarrito: document.getElementById("btn-abrir-carrito"),
    contadorCarrito: document.getElementById("contador-carrito"),
    carritoBackdrop: document.getElementById("carrito-backdrop"),
    btnCerrarCarrito: document.getElementById("btn-cerrar-carrito"),
    drawerSubtitulo: document.getElementById("drawer-subtitulo"),
    listaCarrito: document.getElementById("lista-carrito"),
    carritoFooter: document.getElementById("carrito-footer"),
    carritoAvisoEncargo: document.getElementById("carrito-aviso-encargo"),
    clienteNombre: document.getElementById("cliente-nombre"),
    carritoTotal: document.getElementById("carrito-total"),
    filaAnticipo: document.getElementById("fila-anticipo"),
    carritoAnticipo: document.getElementById("carrito-anticipo"),
    btnEnviarWhatsapp: document.getElementById("btn-enviar-whatsapp"),
    btnCopiarPedido: document.getElementById("btn-copiar-pedido"),

    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function formatoPrecio(valor) {
    return `${CONFIG_TIENDA.moneda} ${Number(valor).toLocaleString("es-CO")}`;
  }

  function cargarCarrito() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function guardarCarrito() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado.carrito));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }

  function mostrarToast(mensaje) {
    els.toast.textContent = mensaje;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2700);
  }

  function inicializarTextosTienda() {
    els.nombreTienda.textContent = CONFIG_TIENDA.nombre;
    els.subtituloTienda.textContent = CONFIG_TIENDA.subtitulo;
    els.footerNombre.textContent = CONFIG_TIENDA.nombre;
    els.footerEnvio.textContent = CONFIG_TIENDA.mensajeEnvio;
    els.textoAnticipo.textContent = `${CONFIG_TIENDA.anticipoEncargoPorcentaje}%`;
    document.title = `${CONFIG_TIENDA.nombre} — Tienda de Bolsos | Disponibles y Bajo Encargo`;
  }

  function actualizarContadores() {
    const disponibles = PRODUCTOS.filter((p) => p.estado === "disponible").length;
    const encargos = PRODUCTOS.filter((p) => p.estado === "encargo").length;

    els.heroCountDisponible.textContent = disponibles;
    els.heroCountEncargo.textContent = encargos;
    els.countTodos.textContent = PRODUCTOS.length;
    els.countDisponible.textContent = disponibles;
    els.countEncargo.textContent = encargos;
  }

  function renderizarCategorias() {
    const categorias = ["Todas", ...new Set(PRODUCTOS.map((p) => p.categoria))];
    els.filtrosCategoria.innerHTML = categorias
      .map(
        (cat) => `
          <button
            type="button"
            class="cat-pill ${estado.filtroCategoria === cat ? "is-active" : ""}"
            data-categoria="${cat}"
          >
            ${cat}
          </button>
        `
      )
      .join("");
  }

  function obtenerProductosFiltrados() {
    const q = estado.busqueda.trim().toLowerCase();

    return PRODUCTOS.filter((p) => {
      const coincideEstado =
        estado.filtroEstado === "todos" || p.estado === estado.filtroEstado;
      const coincideCategoria =
        estado.filtroCategoria === "Todas" || p.categoria === estado.filtroCategoria;
      const coincideTexto =
        !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q) ||
        p.colores.some((c) => c.toLowerCase().includes(q));

      return coincideEstado && coincideCategoria && coincideTexto;
    });
  }

  function renderizarCatalogo() {
    const lista = obtenerProductosFiltrados();

    if (lista.length === 0) {
      els.gridProductos.innerHTML = "";
      els.estadoVacio.hidden = false;
      return;
    }

    els.estadoVacio.hidden = true;

    els.gridProductos.innerHTML = lista
      .map((producto) => {
        const esDisponible = producto.estado === "disponible";
        const badgeTexto = esDisponible
          ? `Disponible · ${producto.stock} und.`
          : `Bajo encargo · ${producto.tiempoEntrega}`;
        const badgeClase = esDisponible ? "badge--disponible" : "badge--encargo";
        const dotClase = esDisponible
          ? "status-dot--disponible"
          : "status-dot--encargo";
        const infoTexto = esDisponible
          ? `${producto.tiempoEntrega} · Listo para despacho`
          : `Disponible bajo pedido (${producto.colores.length} colores)`;
        const btnTexto = esDisponible ? "Agregar" : "Encargar";
        const btnClase = esDisponible ? "btn--primary" : "btn--encargo";

        const chipsColores = producto.colores
          .map((c) => `<span class="color-chip">${c}</span>`)
          .join("");

        return `
          <article class="product-card" data-id="${producto.id}">
            <div class="product-card__media" data-ver-detalle="${producto.id}">
              <img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy" />
              <div class="product-card__badge-wrap">
                <span class="badge ${badgeClase}">
                  <span class="status-dot ${dotClase}"></span>
                  ${badgeTexto}
                </span>
              </div>
            </div>

            <div class="product-card__body">
              <div class="product-card__meta">
                <span>${producto.categoria}</span>
                <span>${producto.medidas}</span>
              </div>

              <h3 class="product-card__title" data-ver-detalle="${producto.id}">
                ${producto.nombre}
              </h3>

              <p class="product-card__info">${infoTexto}</p>

              <div class="product-card__colors">${chipsColores}</div>

              <div class="product-card__footer">
                <span class="product-card__price">${formatoPrecio(producto.precio)}</span>
                <div class="product-card__actions">
                  <button
                    type="button"
                    class="btn btn--outline btn--sm"
                    data-ver-detalle="${producto.id}"
                  >
                    Ver
                  </button>
                  <button
                    type="button"
                    class="btn ${btnClase} btn--sm"
                    data-accion-rapida="${producto.id}"
                  >
                    ${btnTexto}
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function aplicarFiltroEstado(nuevoEstado, hacerScroll = false) {
    estado.filtroEstado = nuevoEstado;
    els.statusTabs.forEach((tab) => {
      const activo = tab.dataset.estado === nuevoEstado;
      tab.classList.toggle("is-active", activo);
      tab.setAttribute("aria-selected", String(activo));
    });
    renderizarCatalogo();

    if (hacerScroll) {
      document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  // ---------- Modal de producto ----------
  function abrirModalProducto(idProducto) {
    const producto = PRODUCTOS.find((p) => p.id === idProducto);
    if (!producto) return;

    estado.productoActivo = producto;
    estado.colorSeleccionado = producto.colores[0] || "Estándar";

    const esDisponible = producto.estado === "disponible";

    els.modalImagen.src = producto.imagen;
    els.modalImagen.alt = producto.nombre;
    els.modalTitulo.textContent = producto.nombre;
    els.modalPrecio.textContent = formatoPrecio(producto.precio);
    els.modalDescripcion.textContent = producto.descripcion;
    els.modalMedidas.textContent = producto.medidas;
    els.modalMaterial.textContent = producto.material;
    els.modalEntrega.textContent = producto.tiempoEntrega;

    els.modalBadges.innerHTML = esDisponible
      ? `<span class="badge badge--disponible"><span class="status-dot status-dot--disponible"></span>Disponible · ${producto.stock} en stock</span>`
      : `<span class="badge badge--encargo"><span class="status-dot status-dot--encargo"></span>Bajo encargo · ${producto.tiempoEntrega}</span>`;

    els.labelColor.textContent = esDisponible
      ? "Color disponible"
      : "Elige el color para tu encargo";

    renderizarOpcionesColor(producto.colores);

    els.campoNotaEncargo.hidden = esDisponible;
    els.modalAvisoEncargo.hidden = esDisponible;
    els.inputNotaEncargo.value = "";

    els.btnModalAgregar.textContent = esDisponible
      ? "Agregar a mi bolsa (Entrega inmediata)"
      : "Añadir encargo a mi bolsa";
    els.btnModalAgregar.className = `btn ${
      esDisponible ? "btn--primary" : "btn--encargo"
    } btn--full`;

    els.modalBackdrop.hidden = false;
    els.modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function renderizarOpcionesColor(colores) {
    els.modalColores.innerHTML = colores
      .map(
        (color) => `
          <button
            type="button"
            class="color-option ${estado.colorSeleccionado === color ? "is-selected" : ""}"
            data-color="${color}"
          >
            ${color}
          </button>
        `
      )
      .join("");
  }

  function cerrarModalProducto() {
    els.modalBackdrop.hidden = true;
    els.modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    estado.productoActivo = null;
  }

  // ---------- Carrito ----------
  function agregarAlCarrito(producto, color, nota = "") {
    const notaLimpia = nota.trim();
    const clave = `${producto.id}__${color}__${notaLimpia}`;
    const existente = estado.carrito.find((item) => item.clave === clave);

    if (existente) {
      if (producto.estado === "disponible" && existente.cantidad >= producto.stock) {
        mostrarToast(`Solo quedan ${producto.stock} unidades disponibles de este bolso.`);
        return;
      }
      existente.cantidad += 1;
    } else {
      estado.carrito.push({
        clave,
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        estado: producto.estado,
        tiempoEntrega: producto.tiempoEntrega,
        imagen: producto.imagen,
        color,
        nota: notaLimpia,
        stockMax: producto.stock || 99,
        cantidad: 1
      });
    }

    guardarCarrito();
    renderizarCarrito();
    mostrarToast(
      producto.estado === "disponible"
        ? `"${producto.nombre}" agregado a tu bolsa`
        : `Encargo de "${producto.nombre}" (${color}) agregado`
    );
  }

  function cambiarCantidad(clave, delta) {
    const item = estado.carrito.find((i) => i.clave === clave);
    if (!item) return;

    const nuevaCantidad = item.cantidad + delta;
    if (nuevaCantidad <= 0) {
      estado.carrito = estado.carrito.filter((i) => i.clave !== clave);
    } else if (item.estado === "disponible" && nuevaCantidad > item.stockMax) {
      mostrarToast(`Stock máximo disponible: ${item.stockMax} unidades.`);
      return;
    } else {
      item.cantidad = nuevaCantidad;
    }

    guardarCarrito();
    renderizarCarrito();
  }

  function eliminarDelCarrito(clave) {
    estado.carrito = estado.carrito.filter((i) => i.clave !== clave);
    guardarCarrito();
    renderizarCarrito();
  }

  function renderizarCarrito() {
    const totalUnidades = estado.carrito.reduce((acc, item) => acc + item.cantidad, 0);
    els.contadorCarrito.textContent = totalUnidades;
    els.drawerSubtitulo.textContent =
      totalUnidades === 1
        ? "1 artículo seleccionado"
        : `${totalUnidades} artículos seleccionados`;

    if (estado.carrito.length === 0) {
      els.listaCarrito.innerHTML = `
        <div class="cart-empty">
          <p><strong>Tu bolsa está vacía</strong></p>
          <p>Agrega bolsos disponibles para envío inmediato o selecciona uno bajo encargo.</p>
        </div>
      `;
      els.carritoFooter.hidden = true;
      return;
    }

    els.carritoFooter.hidden = false;

    els.listaCarrito.innerHTML = estado.carrito
      .map((item) => {
        const esDisp = item.estado === "disponible";
        const badge = esDisp
          ? `<span class="badge badge--disponible">Disponible</span>`
          : `<span class="badge badge--encargo">Bajo encargo</span>`;

        return `
          <div class="cart-item">
            <img class="cart-item__img" src="${item.imagen}" alt="${item.nombre}" />
            <div>
              <div class="cart-item__top">
                ${badge}
                <button
                  type="button"
                  class="cart-item__remove"
                  data-eliminar="${item.clave}"
                  aria-label="Quitar ${item.nombre}"
                >
                  Quitar
                </button>
              </div>
              <p class="cart-item__title">${item.nombre}</p>
              <p class="cart-item__meta">Color: ${item.color} · ${item.tiempoEntrega}</p>
              ${item.nota ? `<p class="cart-item__note">Nota: "${item.nota}"</p>` : ""}

              <div class="cart-item__bottom">
                <div class="qty-control">
                  <button type="button" data-qty-menos="${item.clave}" aria-label="Disminuir cantidad">−</button>
                  <span>${item.cantidad}</span>
                  <button type="button" data-qty-mas="${item.clave}" aria-label="Aumentar cantidad">+</button>
                </div>
                <strong>${formatoPrecio(item.precio * item.cantidad)}</strong>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const total = estado.carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const totalEncargos = estado.carrito
      .filter((item) => item.estado === "encargo")
      .reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    els.carritoTotal.textContent = formatoPrecio(total);

    if (totalEncargos > 0) {
      const anticipo = Math.round(
        (totalEncargos * CONFIG_TIENDA.anticipoEncargoPorcentaje) / 100
      );
      els.carritoAvisoEncargo.hidden = false;
      els.filaAnticipo.hidden = false;
      els.carritoAnticipo.textContent = `${formatoPrecio(anticipo)} (${CONFIG_TIENDA.anticipoEncargoPorcentaje}%)`;
    } else {
      els.carritoAvisoEncargo.hidden = true;
      els.filaAnticipo.hidden = true;
    }
  }

  function abrirCarrito() {
    els.carritoBackdrop.hidden = false;
    els.carritoBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function cerrarCarrito() {
    els.carritoBackdrop.hidden = true;
    els.carritoBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function construirResumenPedido() {
    const nombre = els.clienteNombre.value.trim();
    const disponibles = estado.carrito.filter((i) => i.estado === "disponible");
    const encargos = estado.carrito.filter((i) => i.estado === "encargo");
    const total = estado.carrito.reduce((acc, i) => acc + i.precio * i.cantidad, 0);

    const lineas = [
      `Hola *${CONFIG_TIENDA.nombre}*, quiero hacer el siguiente pedido:`
    ];

    if (nombre) {
      lineas.push(`Cliente: ${nombre}`);
    }

    if (disponibles.length > 0) {
      lineas.push("", "*DISPONIBLES (Entrega inmediata):*");
      disponibles.forEach((item) => {
        lineas.push(
          `• ${item.cantidad}x ${item.nombre} (${item.color}) — ${formatoPrecio(
            item.precio * item.cantidad
          )}`
        );
      });
    }

    if (encargos.length > 0) {
      lineas.push("", "*BAJO ENCARGO:*");
      encargos.forEach((item) => {
        const extraNota = item.nota ? ` | Nota: ${item.nota}` : "";
        lineas.push(
          `• ${item.cantidad}x ${item.nombre} (Color: ${item.color}${extraNota}) — ${formatoPrecio(
            item.precio * item.cantidad
          )}`
        );
      });
    }

    lineas.push("", `*Total estimado:* ${formatoPrecio(total)}`);
    lineas.push("¿Me confirmas disponibilidad y formas de pago?");

    return lineas.join("\n");
  }

  // ---------- Eventos ----------
  function registrarEventos() {
    // Tabs de disponibilidad
    els.statusTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        aplicarFiltroEstado(tab.dataset.estado, false);
      });
    });

    // Botones rápidos del header, hero y tarjetas de modalidad
    document.querySelectorAll("[data-quick-filter]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        aplicarFiltroEstado(btn.dataset.quickFilter, true);
      });
    });

    // Categorías
    els.filtrosCategoria.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-categoria]");
      if (!btn) return;
      estado.filtroCategoria = btn.dataset.categoria;
      renderizarCategorias();
      renderizarCatalogo();
    });

    // Búsqueda
    els.buscador.addEventListener("input", (e) => {
      estado.busqueda = e.target.value;
      renderizarCatalogo();
    });

    // Limpiar filtros
    els.btnLimpiarFiltros.addEventListener("click", () => {
      estado.filtroEstado = "todos";
      estado.filtroCategoria = "Todas";
      estado.busqueda = "";
      els.buscador.value = "";
      renderizarCategorias();
      aplicarFiltroEstado("todos", false);
    });

    // Clicks dentro del catálogo
    els.gridProductos.addEventListener("click", (e) => {
      const btnAccion = e.target.closest("[data-accion-rapida]");
      if (btnAccion) {
        const producto = PRODUCTOS.find((p) => p.id === btnAccion.dataset.accionRapida);
        if (!producto) return;
        // Para productos bajo encargo abrimos el modal para que elijan color y nota
        if (producto.estado === "encargo") {
          abrirModalProducto(producto.id);
        } else {
          agregarAlCarrito(producto, producto.colores[0] || "Estándar");
        }
        return;
      }

      const btnDetalle = e.target.closest("[data-ver-detalle]");
      if (btnDetalle) {
        abrirModalProducto(btnDetalle.dataset.verDetalle);
      }
    });

    // Modal: selección de color y añadir
    els.modalColores.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-color]");
      if (!btn || !estado.productoActivo) return;
      estado.colorSeleccionado = btn.dataset.color;
      renderizarOpcionesColor(estado.productoActivo.colores);
    });

    els.btnModalAgregar.addEventListener("click", () => {
      if (!estado.productoActivo) return;
      agregarAlCarrito(
        estado.productoActivo,
        estado.colorSeleccionado,
        els.inputNotaEncargo.value
      );
      cerrarModalProducto();
      abrirCarrito();
    });

    els.btnCerrarModal.addEventListener("click", cerrarModalProducto);
    els.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.modalBackdrop) cerrarModalProducto();
    });

    // Carrito
    els.btnAbrirCarrito.addEventListener("click", abrirCarrito);
    els.btnCerrarCarrito.addEventListener("click", cerrarCarrito);
    els.carritoBackdrop.addEventListener("click", (e) => {
      if (e.target === els.carritoBackdrop) cerrarCarrito();
    });

    els.listaCarrito.addEventListener("click", (e) => {
      const btnEliminar = e.target.closest("[data-eliminar]");
      if (btnEliminar) {
        eliminarDelCarrito(btnEliminar.dataset.eliminar);
        return;
      }
      const btnMenos = e.target.closest("[data-qty-menos]");
      if (btnMenos) {
        cambiarCantidad(btnMenos.dataset.qtyMenos, -1);
        return;
      }
      const btnMas = e.target.closest("[data-qty-mas]");
      if (btnMas) {
        cambiarCantidad(btnMas.dataset.qtyMas, 1);
      }
    });

    // Enviar por WhatsApp
    els.btnEnviarWhatsapp.addEventListener("click", () => {
      if (estado.carrito.length === 0) return;
      const mensaje = encodeURIComponent(construirResumenPedido());
      const url = `https://wa.me/${CONFIG_TIENDA.whatsapp}?text=${mensaje}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });

    // Copiar resumen al portapapeles
    els.btnCopiarPedido.addEventListener("click", async () => {
      if (estado.carrito.length === 0) return;
      const texto = construirResumenPedido().replace(/\*/g, "");
      try {
        await navigator.clipboard.writeText(texto);
        mostrarToast("Resumen copiado. ¡Pégalo en WhatsApp o Instagram!");
      } catch {
        mostrarToast("No se pudo copiar automáticamente.");
      }
    });

    // Cerrar con tecla Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.modalBackdrop.hidden) cerrarModalProducto();
        if (!els.carritoBackdrop.hidden) cerrarCarrito();
      }
    });
  }

  // Inicialización
  inicializarTextosTienda();
  actualizarContadores();
  renderizarCategorias();
  renderizarCatalogo();
  renderizarCarrito();
  registrarEventos();
})();
