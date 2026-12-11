# Tata-Lyvo — Página web para venta de bolsos

Página web lista para abrir y personalizar en **Visual Studio Code**, diseñada para mostrar claramente qué bolsos tienes **disponibles para entrega inmediata** y cuáles se pueden comprar **bajo encargo** (con selección de color, notas personalizadas y pedido directo por WhatsApp).

## Estructura del proyecto

```text
tienda-bolsos/
├── index.html          # Estructura principal de la página
├── css/
│   └── styles.css      # Estilos y diseño responsivo
├── js/
│   ├── productos.js    # ¡Edita aquí tus bolsos, precios, stock y WhatsApp!
│   └── app.js          # Filtros, ventana de detalle y bolsa de pedido
└── img/                # Fotos de tus bolsos
```

## Cómo abrirla en Visual Studio Code

1. Abre **Visual Studio Code**.
2. Ve a **Archivo → Abrir carpeta...** y selecciona la carpeta `tienda-bolsos`.
3. Instala la extensión **Live Server** (de Ritwick Dey) si aún no la tienes.
4. Haz clic derecho sobre `index.html` y elige **Open with Live Server** (o simplemente haz doble clic sobre `index.html` en tu explorador de archivos).

## Cómo editar tus bolsos y configurar tu WhatsApp

Tienes dos formas cómodas de editar tu catálogo (solo tú tienes acceso porque los archivos están en tu computadora):

### Forma A: Editor visual local (`panel-local.html`)
1. Abre [panel-local.html](panel-local.html) en tu navegador (o con Live Server).
2. Edita precios en pesos colombianos (por ejemplo, `140000` para $ 140.000), stock, cambia cualquier bolso entre **Disponible** y **Bajo encargo**, o agrega bolsos nuevos desde las casillas.
3. Haz clic en **Copiar código** (y pégalo reemplazando todo el contenido de `js/productos.js` en VS Code) o en **Descargar productos.js** para reemplazar el archivo dentro de la carpeta `js/`.
   *(Nota: cuando publiques tu tienda en internet, no subas `panel-local.html`; ese archivo es solo para ti en tu computadora).*

### Forma B: Directamente en `js/productos.js`

Abre el archivo `js/productos.js`:

1. **Cambiar el nombre de tu tienda y tu WhatsApp:**
   Modifica `CONFIG_TIENDA` al inicio del archivo:
   ```js
   const CONFIG_TIENDA = {
     nombre: "Tu Marca",
     subtitulo: "Bolsos & Accesorios",
     whatsapp: "573001234567", // Código de país + número sin "+" ni espacios
     moneda: "$", // Peso colombiano (COP)
     anticipoEncargoPorcentaje: 50
   };
   ```
2. **Cambiar un bolso de "Disponible" a "Bajo encargo" (o viceversa):**
   En cada objeto dentro de `PRODUCTOS`, cambia el campo `estado`:
   - `estado: "disponible"` → Muestra etiqueta verde con stock y botón **Agregar**.
   - `estado: "encargo"` → Muestra etiqueta terracota con tiempo de entrega, selector de colores y campo de nota personalizada.
3. **Agregar un bolso nuevo:**
   Copia uno de los bloques de `PRODUCTOS`, pega tu foto dentro de la carpeta `img/` y coloca la ruta en `imagen: "img/mi-bolso.jpg"`.
