// Datos y funciones que comparten la página (index.html) y el panel de prueba (panel.html).
// Es una demostración: pedidos, mensajes, correos y cambios del catálogo se guardan solo en este
// navegador (localStorage). Para que funcione de verdad, leer() y guardarEn() deben hablar con un servidor.

// Datos reales de la tienda. Vacío = todavía no lo tenemos, y la página no muestra ni activa nada.
const TIENDA = {
  whatsapp: "", // número con código de país y sin signos, por ejemplo 569XXXXXXXX
  analytics: "", // identificador de Google Analytics 4, empieza con G-
  correo: "",
};
const PLAN = document.documentElement.dataset.plan || ""; // "landing", "negocio" o vacío en Prime
const RAIZ = new URL(".", document.currentScript.src).href;
const PRECIO_DE_PRUEBA = 1000; // la tienda no publica precios

// [foto, nombre, tipo, personaje, código de la publicación en Instagram]
const BASE = [
  [6, "Stitch y Angel con patito", "Peluches", "Stitch", "DdmKs9pR614"],
  [37, "Kuromi con vestido", "Peluches", "Sanrio", "DF9E4dTxhcw"],
  [15, "Figuras de One Piece", "Figuras y bloques", "One Piece", "DZtPirbkeT_"],
  [4, "Llaveros Chicas Superpoderosas", "Llaveros", "", "DduZFuaAfoC"],
  [3, "Mantequilla y chocolate con cera", "Squishy", "", "Dd-PTM2xxuT"],
  [38, "Cinnamoroll con corazón", "Peluches", "Sanrio", "DF9EoTDxR9U"],
  [39, "Estuche Snoopy", "Escolar", "Snoopy", "DFybK7DR3uU"],
  [8, "Luffy de microbloques", "Figuras y bloques", "One Piece", "DbmFxHrRgCt"],
  [35, "Eevee", "Peluches", "Pokémon", "DJAu5QPRZsK"],
  [51, "My Melody con frutilla", "Peluches", "Sanrio", "C6NVRqRNWkP"],
  [25, "Goku y Krillin repartiendo leche", "Figuras y bloques", "Dragon Ball", "DQ4VwsEkYqM"],
  [36, "Vaso térmico Stitch", "Regalos", "Stitch", "DIz8KTgR4XH"],
  [2, "Luffy, Zoro y Chopper", "Peluches", "One Piece", "DehLi1lxLcX"],
  [16, "Pikachu, Squirtle y Charmander", "Figuras y bloques", "Pokémon", "DZqZrgmEc2P"],
  [7, "Gatos gigantes", "Peluches", "", "DdFN0jnhYZn"],
  [50, "Kuromi frutilla", "Peluches", "Sanrio", "C6NYTfstTAl"],
  [26, "Luffy en aventura", "Figuras y bloques", "One Piece", "DQu_97-kdRj"],
  [41, "Set escolar Paw Patrol", "Escolar", "", "DFyZEuPxyWi"],
  [12, "Dumpling squishy", "Squishy", "", "DbWgUgexUi5"],
  [49, "Pompompurin", "Peluches", "Sanrio", "C6NZGq5N2Px"],
  [1, "Monito Punch", "Peluches", "", "DesGHHEBvnA"],
  [52, "Charizard Flame & Flight", "Figuras y bloques", "Pokémon", "C6NQcFWNS_O"],
  [0, "Agenda Snoopy", "Escolar", "Snoopy", "DfQS6muhB8k"],
  [14, "Sonic", "Peluches", "", "DbHfaRnRceC"],
  [5, "Barco de One Piece con agua", "Figuras y bloques", "One Piece", "Ddo-PW8yu_3"],
  [27, "Totoro", "Peluches", "", "DQp-rELEfD0"],
  [40, "Estuche Stitch", "Escolar", "Stitch", "DFya6BCRVv4"],
  [22, "Paletas de Pikachu y Stitch", "Regalos", "Pokémon", "DRTAImzEfI_"],
  [28, "Goku Super Saiyan", "Figuras y bloques", "Dragon Ball", "DQmifxzEb4d"],
  [34, "Snoopy Love", "Peluches", "Snoopy", "DQHnH3-jdOE"],
  [9, "Squishy de mantequilla", "Squishy", "", "Dbgn-EBRwuI"],
  [30, "Portacredenciales", "Llaveros", "", "DQXwZ6GEUzn"],
  [29, "Rengoku de Demon Slayer", "Peluches", "", "DQaFUvOkd1E"],
  [42, "Set escolar Spider-Man", "Escolar", "", "DFyY56wxDP8"],
  [32, "Chopper", "Peluches", "One Piece", "DQSu6qBkUGJ"],
  [53, "Set Pokémon con pokébola", "Figuras y bloques", "Pokémon", "C6NPHiKtWDd"],
  [31, "Vaquita", "Peluches", "", "DQVPhLekYDW"],
  [20, "Vaso Popcorn", "Regalos", "", "DRukj8XES4b"],
  [43, "Set escolar Stitch", "Escolar", "Stitch", "DFyYvfdR_MT"],
  [10, "Squishy de queso", "Squishy", "", "DbYraucRj7O"],
  [24, "Gatito kawaii", "Peluches", "", "DQ-Mr5MEQFK"],
  [46, "Lámparas luna Sanrio", "Regalos", "Sanrio", "C8acIMzR2W2"],
  [18, "Donkey Kong", "Figuras y bloques", "", "DYF--Tkxwxb"],
  [21, "Estuche Snoopy holográfico", "Escolar", "Snoopy", "DRVqIYxEfEl"],
  [48, "Minifiguras Hello Kitty", "Figuras y bloques", "Sanrio", "C8TEUattNmR"],
  [44, "Set escolar Bluey", "Escolar", "", "DFyYcZ6xAsP"],
  [47, "Set de cepillo My Melody", "Regalos", "Sanrio", "C8TGK01Niq5"],
].map(([foto, nombre, tipo, personaje, post]) => ({ foto, nombre, tipo, personaje, post }));

// Fotos sin recorte limpio: se muestran completas en vez de sobre fondo blanco
const ENTERAS = new Set([0, 1, 2, 3, 5, 7, 9, 10, 12, 14, 18, 27, 30, 31, 46, 47, 48, 52, 53]);

const $ = (s, en = document) => en.querySelector(s);
const crear = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const pesos = n => "$" + n.toLocaleString("es-CL");
const fecha = f => new Date(f).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });

function leer(clave, vacio) {
  try { return JSON.parse(localStorage.getItem("happyday:" + clave)) ?? vacio; } catch { return vacio; }
}
/** Devuelve false si el navegador no deja guardar (modo privado o sin espacio). */
function guardarEn(clave, valor) {
  try { localStorage.setItem("happyday:" + clave, JSON.stringify(valor)); return true; } catch { return false; }
}

/** Lo que se completó en Ajustes del panel se suma a los datos reales, solo en este navegador. Landing y Negocio no tienen panel. */
const ajustes = () => PLAN ? TIENDA : { ...TIENDA, ...leer("ajustes", {}) };

/** Catálogo con los cambios del panel. "foto" es el identificador. Estado: Disponible, Agotado u Oculto. */
function catalogo() {
  const cambios = leer("cambios", {});
  return [...leer("nuevos", []), ...BASE].map(p => ({ precio: null, estado: "Disponible", ...p, ...cambios[p.foto] }));
}
const precio = p => p.precio ?? PRECIO_DE_PRUEBA;
const foto = p => p.imagen || `${RAIZ}img/${ENTERAS.has(p.foto) ? "p" : "c"}${p.foto}.webp`;
const fotoGrande = p => p.imagen || `${RAIZ}img/p${p.foto}.webp`;

const sumar = (clave, dato) => guardarEn(clave, [dato, ...leer(clave, [])].slice(0, 200));
/** Un servidor enviaría este correo. Aquí solo queda escrito para verlo en el panel. */
const correoSimulado = (para, asunto, cuerpo) => sumar("correos", { fecha: Date.now(), para, asunto, cuerpo });
const correoTienda = () => ajustes().correo || "Correo de la tienda (por definir)";
const detalle = o => o.lineas.map(l => `${l.n} × ${l.nombre}: ${pesos(l.n * l.precio)}`).join("\n") + `\nTotal: ${pesos(o.total)}\nEntrega: ${o.entrega}${o.direccion ? `, ${o.direccion}` : ""}`;

const ESTADOS = o => ["Nuevo", "En preparación", o.entrega.startsWith("Envío") ? "Enviado" : "Listo para retirar", "Entregado"];
function registrarPedido(o) {
  sumar("pedidos", { ...o, fecha: Date.now(), estado: "Nuevo" });
  correoSimulado(o.correo, `Recibimos tu pedido ${o.orden}`, `Hola ${o.nombre}:\n\nRecibimos tu pedido en Happy Day.\n\n${detalle(o)}\n\nTe avisaremos cuando cambie de estado.`);
  correoSimulado(correoTienda(), `Pedido nuevo ${o.orden}`, `${o.nombre} (${o.correo}) hizo un pedido.\n\n${detalle(o)}`);
}

/* Actividad. Cuenta en este navegador y, si hay un identificador válido, también en Google Analytics. */
const GA = /^G-[A-Z0-9]{4,}$/.test(ajustes().analytics) ? ajustes().analytics : "";
function evento(nombre, datos = {}) {
  if (!PLAN) {
    const a = leer("actividad", {});
    const c = datos.item_name ? `${nombre}|${datos.item_name}` : nombre;
    a[c] = (a[c] || 0) + 1;
    guardarEn("actividad", a);
  }
  if (GA && nombre !== "visita") gtag("event", nombre, datos);
}
function gtag() { (window.dataLayer ||= []).push(arguments); }
function conectarAnalytics() {
  if (!GA) return;
  document.head.append(crear("script", { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${GA}` }));
  gtag("js", new Date());
  gtag("config", GA);
}
