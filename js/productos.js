/**
 * ============================================================
 * CATÁLOGO Y CONFIGURACIÓN DE LA TIENDA
 * ============================================================
 * Edita este archivo en Visual Studio Code para personalizar
 * tu tienda, agregar nuevos bolsos o cambiar cuáles están
 * disponibles y cuáles son bajo encargo.
 *
 * Valores permitidos para "estado":
 *   - "disponible" -> Listo para entrega inmediata (con stock)
 *   - "encargo"    -> Se solicita / trae bajo pedido
 * ============================================================
 */

const CONFIG_TIENDA = {
  nombre: "Tata-Lyvo",
  subtitulo: "Tienda de Bolsos",
  // Reemplaza con tu número de WhatsApp en formato internacional sin "+" ni espacios
  // Ejemplo México: "5215512345678" | Colombia: "573001234567" | España: "346001234567"
  whatsapp: "573025425793",
  moneda: "$", // Peso colombiano (COP)
  anticipoEncargoPorcentaje: 50,
  mensajeEnvio: "Envíos a todo el país · Retiro local disponible"
};

const PRODUCTOS = [
  // ==========================================================
  // BOLSOS DISPONIBLES (ENTREGA INMEDIATA)
  // ==========================================================
  {
    id: "coach-tote-cafe",
    nombre: "Mini Tote Coach Café",
    categoria: "Tote",
    precio: 140000,
    estado: "disponible",
    stock: 1,
    tiempoEntrega: "Entrega inmediata",
    imagen: "img/coach-tote-cafe.jpg",
    colores: ["Café Signature"],
    medidas: "22 × 18 × 10 cm",
    material: "Lona revestida con monograma y detalles en café oscuro",
    descripcion:
      "Elegante mini tote con estampado clásico en tono café, doble asa estructurada, herrajes dorados y argollas laterales para llevar cruzado."
  },
  {
    id: "coach-rowan-negro",
    nombre: "Mini Satchel Coach Negro",
    categoria: "Satchel",
    precio: 135000,
    estado: "disponible",
    stock: 1,
    tiempoEntrega: "Entrega inmediata",
    imagen: "img/coach-rowan-negro.jpg",
    colores: ["Negro Signature"],
    medidas: "21 × 15 × 11 cm",
    material: "Lona revestida negra con herrajes dorados y etiqueta colgante",
    descripcion:
      "Bolso estilo baúl compacto en negro monograma con cierre superior, doble asa de mano y correa larga desmontable y ajustable."
  },
  {
    id: "longchamp-mini-azul",
    nombre: "Mini Bolso Longchamp Azul Marino",
    categoria: "Mini",
    precio: 125000,
    estado: "disponible",
    stock: 1,
    tiempoEntrega: "Entrega inmediata",
    imagen: "img/longchamp-mini-azul.jpg",
    colores: ["Azul Marino / Café"],
    medidas: "19 × 12 × 6 cm",
    material: "Nylon ligero resistente con solapa y correa tono cuero café",
    descripcion:
      "Práctico mini bolso azul marino con cierre superior, solapa café con botón dorado, asa de mano y correa cruzada ajustable."
  },
  {
    id: "longchamp-mini-crema",
    nombre: "Mini Bolso Longchamp Crema",
    categoria: "Mini",
    precio: 125000,
    estado: "disponible",
    stock: 1,
    tiempoEntrega: "Entrega inmediata",
    imagen: "img/longchamp-mini-crema.jpg",
    colores: ["Crema / Café"],
    medidas: "19 × 12 × 6 cm",
    material: "Nylon ligero resistente con solapa y correa tono cuero café",
    descripcion:
      "Mini bolso en tono crema marfil súper combinable, con solapa en contraste café, broche dorado, asa superior y correa larga desmontable."
  },

  // ==========================================================
  // BOLSOS BAJO ENCARGO (DE EJEMPLO — ENVÍAME TUS FOTOS PARA CAMBIARLOS)
  // ==========================================================
  {
    id: "mini-burdeos-atelier",
    nombre: "Mini Top-Handle Burdeos",
    categoria: "Mini",
    precio: 74000,
    estado: "encargo",
    stock: 0,
    tiempoEntrega: "5 a 7 días hábiles",
    imagen: "img/bolso-mini-vino.jpg",
    colores: ["Vino Burdeos", "Negro", "Camel", "Rosa Palo"],
    medidas: "20 × 15 × 9 cm",
    material: "Cuero estructurado con hebilla cepillada en oro",
    descripcion:
      "Pieza compacta y sofisticada disponible bajo encargo en el tono que elijas. Incluye asa superior rígida y correa cruzada desmontable."
  },
  {
    id: "bucket-trenzado-caramelo",
    nombre: "Bucket Trenzado Caramelo",
    categoria: "Bucket",
    precio: 92000,
    estado: "encargo",
    stock: 0,
    tiempoEntrega: "7 a 10 días hábiles",
    imagen: "img/bolso-trenzado-caramelo.jpg",
    colores: ["Caramelo", "Chocolate", "Arena"],
    medidas: "24 × 26 × 15 cm",
    material: "Acabado trenzado suave con bolsa interior",
    descripcion:
      "Bolso tipo saco disponible bajo pedido con diseño trenzado clásico, cierre con cordón y compartimento interior extraíble."
  },
  {
    id: "clutch-esmeralda-noche",
    nombre: "Clutch Acolchado Esmeralda",
    categoria: "Noche",
    precio: 88000,
    estado: "encargo",
    stock: 0,
    tiempoEntrega: "5 a 8 días hábiles",
    imagen: "img/bolso-noche-esmeralda.jpg",
    colores: ["Verde Esmeralda", "Negro", "Champagne"],
    medidas: "23 × 13 × 6 cm",
    material: "Acabado acolchado con cadena metálica dorada",
    descripcion:
      "Ideal para eventos y noches especiales. Disponible bajo encargo en varios tonos con acabado acolchado y cadena dorada."
  }
];
