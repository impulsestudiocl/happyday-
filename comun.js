// Piezas que comparten las tres versiones: ficha de producto, Webpay de prueba y formulario.
const A = ajustes();
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const movil = matchMedia("(max-width: 860px)");

const boton = (texto, clase, onclick) => crear("button", { textContent: texto, className: clase, onclick });
const parrafo = (texto, className = "") => crear("p", { textContent: texto, className });
const bolsa = $("#bolsa"), cuerpo = $("#bolsa-cuerpo");
const AVISO = "Pago de prueba: no se cobra nada ni se piden datos de tarjeta.";
function pantalla(titulo, ...partes) {
  cuerpo.replaceChildren(crear("h2", { id: "bolsa-titulo", tabIndex: -1, textContent: titulo }), ...partes);
  bolsa.scrollTop = 0;
  if (bolsa.open) $("h2", cuerpo).focus({ preventScroll: true });
}
function opciones(nombre, titulo, valores, elegida) {
  return crear("fieldset", { className: "opciones" }, crear("legend", { textContent: titulo }),
    ...valores.map(v => crear("label", {}, crear("input", { type: "radio", name: nombre, value: v, checked: v === elegida }), v)));
}
const elegido = nombre => $(`[name=${nombre}]:checked`, cuerpo).value;
const totalDe = n => crear("p", { className: "total" }, crear("span", { textContent: "Total de prueba" }), crear("b", { textContent: pesos(n) }));

/* Ficha */
const dialogo = $("#dialogo");
let enFicha, alAbrir = () => {}; // cada versión completa aquí su botón de compra
function abrir(p, origen) {
  enFicha = p;
  // Mientras carga la foto se ve la imagen que ya estaba en pantalla
  const previa = origen && $("img", origen);
  $(".ficha > img").style.backgroundImage = previa ? `url(${previa.src})` : "";
  $(".ficha > img").removeAttribute("src");
  $(".ficha > img").src = fotoGrande(p);
  $(".ficha > img").alt = p.nombre;
  $("#ficha-nombre").textContent = p.nombre;
  $("blockquote", dialogo).textContent = `Hola, ¿tienen disponible "${p.nombre}"? ¿Qué precio tiene?`;
  $("#publicacion").hidden = !p.post;
  $("#publicacion").href = `https://www.instagram.com/p/${p.post}/`;
  // Cada producto tiene su propio enlace, que abre esta ficha
  const enlace = `${location.origin}${location.pathname}#producto-${p.foto}`;
  $("#compartir").hidden = !!p.imagen;
  $("#compartir").href = `https://wa.me/?text=${encodeURIComponent(`Mira este producto de Happy Day: ${p.nombre}\n${enlace}`)}`;
  $("#por-whatsapp").hidden = !A.whatsapp;
  $("#por-whatsapp").href = `https://wa.me/${A.whatsapp}?text=${encodeURIComponent($("blockquote", dialogo).textContent)}`;
  alAbrir(p);
  evento("view_item", { item_name: p.nombre });
  $("#aviso").textContent = "";
  dialogo.showModal();
  if (quieto || !origen) return;
  if (movil.matches) { dialogo.animate({ transform: ["translateY(100%)", "none"] }, { duration: 320, easing: "cubic-bezier(.2, .9, .25, 1)" }); return; }
  // La ficha crece desde lo que se tocó
  const a = origen.getBoundingClientRect(), b = dialogo.getBoundingClientRect();
  const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
  dialogo.animate({ transform: [`translate(${dx}px, ${dy}px) scale(${Math.min(.6, a.width / b.width)})`, "none"], opacity: [0, 1] }, { duration: 340, easing: "cubic-bezier(.2, .9, .25, 1)" });
}
if (dialogo) {
$(".cerrar", dialogo).onclick = () => dialogo.close();
dialogo.onclick = e => { if (e.target === dialogo) dialogo.close(); };
$("#copiar").onclick = () => navigator.clipboard?.writeText($("blockquote", dialogo).textContent)
  .then(() => $("#aviso").textContent = "Pregunta copiada. Pégala en el chat.",
        () => $("#aviso").textContent = "No se pudo copiar. Escribe la pregunta en el chat.");
}

/* Webpay de prueba.
   La tienda no publica precios: los productos sin precio usan el monto de prueba.
   Para cobrar de verdad, pagar() debe pedir la transacción a un servidor con la llave de Transbank;
   ese servidor calcula el total con sus propios precios y devuelve la dirección de Webpay. */
let entrega = "Retiro en Local 18";
const comprador = { nombre: "", correo: "", direccion: "" };
function abrirPago() {
  bolsa.showModal();
  $("h2", cuerpo).focus({ preventScroll: true });
  bolsa.scrollTop = 0;
  if (!quieto) bolsa.animate({ transform: [movil.matches ? "translateY(100%)" : "translateX(100%)", "none"] }, { duration: 320, easing: "cubic-bezier(.2, .9, .25, 1)" });
}
if (bolsa) {
$(".cerrar", bolsa).onclick = () => bolsa.close();
bolsa.onclick = e => { if (e.target === bolsa) bolsa.close(); };
}
const alerta = texto => Object.assign(parrafo(texto, "error"), { role: "alert" });
/** Entrega, datos del cliente y total. alPagar se llama cuando está todo completo. */
function datosDeCompra(total, alPagar) {
  const recibe = opciones("entrega", "¿Cómo lo recibes?", ["Retiro en Local 18", "Retiro en el módulo", "Envío a domicilio"], entrega);
  recibe.onchange = () => { entrega = elegido("entrega"); direccion.hidden = $("input", direccion).disabled = !entrega.startsWith("Envío"); };
  const campo = (texto, clave, props) => crear("label", { className: "campo" }, texto, crear("input", { value: comprador[clave], required: true, maxLength: 120, oninput: e => comprador[clave] = e.target.value, ...props }));
  const direccion = campo("Dirección de envío", "direccion", { autocomplete: "street-address" });
  direccion.hidden = $("input", direccion).disabled = !entrega.startsWith("Envío");
  const datos = crear("form", { className: "campos", onsubmit: e => { e.preventDefault(); alPagar(); } }, direccion,
    campo("Nombre", "nombre", { autocomplete: "name" }), campo("Correo", "correo", { type: "email", autocomplete: "email" }),
    parrafo("Puedes usar datos inventados: quedan solo en este navegador.", "nota"), totalDe(total), boton("Pagar con Webpay", "boton"));
  return [recibe, datos];
}
/** El correo automático más reciente dirigido al cliente. */
function carta() {
  const c = leer("correos", []).find(c => c.para !== correoTienda());
  return c ? crear("details", { className: "carta" }, crear("summary", { textContent: "Ver el correo que recibiría el cliente" }), crear("div", {}, crear("strong", { textContent: `${c.asunto}\n\n` }), c.cuerpo)) : "";
}
/** lineas: [{ nombre, n, precio }]. volver(error) regresa al paso anterior; aprobado(pedido) devuelve lo que se suma al comprobante. */
function pagar({ lineas, volver, textoVolver, aprobado }) {
  const pedido = { orden: "HD" + String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, "0"), total: lineas.reduce((t, l) => t + l.n * l.precio, 0), entrega,
    direccion: entrega.startsWith("Envío") ? comprador.direccion.trim() : "", nombre: comprador.nombre.trim(), correo: comprador.correo.trim(), lineas };
  const enviar = async bien => {
    const medio = elegido("medio"), espera = crear("div", { className: "girando" });
    pantalla("Confirmando el pago", espera, parrafo("Un momento, no cierres esta ventana."));
    await new Promise(r => setTimeout(r, 1700));
    if (!bolsa.open || !espera.isConnected) return; // se cerró mientras esperaba
    if (!bien) return volver("El pago fue rechazado y no se hizo ningún cobro. Puedes intentarlo de nuevo.");
    evento("compra_de_prueba");
    const extra = aprobado({ ...pedido, medio });
    const dato = (a, b) => [crear("dt", { textContent: a }), crear("dd", { textContent: b })];
    pantalla("¡Pago aprobado!", parrafo("Comprobante de prueba: no se cobró nada y la tienda no recibió este pedido.", "demo"),
      crear("dl", { className: "recibo" }, ...dato("Orden", pedido.orden), ...dato("Fecha", fecha(Date.now())), ...dato("Medio", `Webpay, ${medio.toLowerCase()}`), ...dato("Entrega", pedido.entrega), ...lineas.flatMap(l => dato(l.nombre, `× ${l.n}`))),
      totalDe(pedido.total), ...extra);
  };
  pantalla("Webpay", parrafo(`Demostración. ${AVISO}`, "demo"), parrafo(`Orden ${pedido.orden} de Happy Day`), totalDe(pedido.total),
    opciones("medio", "Elige cómo pagar", ["Débito", "Crédito", "Prepago"], "Débito"),
    crear("div", { className: "pila" }, boton("Simular pago aprobado", "boton", () => enviar(true)), boton("Simular pago rechazado", "boton linea", () => enviar(false)), boton(textoVolver, "enlace", () => volver())));
}

/* Contacto */
const formulario = $("#contacto-form");
if (formulario) {
if (A.whatsapp) $("#canales").prepend(crear("a", { className: "boton", href: `https://wa.me/${A.whatsapp}`, target: "_blank", rel: "noopener", textContent: "WhatsApp" }));
formulario.onsubmit = e => {
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(formulario)].map(([k, x]) => [k, x.trim()]));
  if (!PLAN) {
  sumar("mensajes", { ...v, fecha: Date.now() });
  correoSimulado(v.correo, "Recibimos tu mensaje", `Hola ${v.nombre}:\n\nRecibimos tu mensaje en Happy Day y te responderemos por este correo.\n\nMotivo: ${v.motivo}\n${v.mensaje}`);
  correoSimulado(correoTienda(), `Mensaje de ${v.nombre}: ${v.motivo}`, `${v.nombre} (${v.correo}) escribió:\n\n${v.mensaje}`);
  }
  evento("mensaje_de_prueba");
  const titulo = crear("h3", { tabIndex: -1, textContent: "Así funcionaría el envío" }), aviso = Object.assign(parrafo("", "nota"), { role: "status" });
  const copiar = crear("a", { className: "boton", href: "https://ig.me/m/happy.dayspa", target: "_blank", rel: "noopener", textContent: "Copiar y abrir Instagram" });
  copiar.onclick = () => navigator.clipboard?.writeText(`Hola, soy ${v.nombre}. ${v.mensaje}`).then(() => aviso.textContent = "Mensaje copiado. Pégalo en el chat.", () => aviso.textContent = "No se pudo copiar. Escribe el mensaje en el chat.");
  const hecho = crear("div", {}, titulo, parrafo("Es una prueba: la tienda no recibió este mensaje. Para que lo lea de verdad, envíalo por Instagram.", "demo"), PLAN ? "" : carta(),
    crear("div", { className: "acciones" }, copiar, boton("Escribir otro", "boton linea", () => { hecho.remove(); formulario.reset(); formulario.hidden = false; formulario.elements.nombre.focus(); })), aviso);
  formulario.hidden = true;
  $("#formulario").append(hecho);
  titulo.focus({ preventScroll: true });
  $("#formulario").scrollIntoView({ block: "nearest" });
};
}

/* Enlace directo a un producto */
function abrirEnlace() {
  const p = PRODUCTOS.find(p => `#producto-${p.foto}` === location.hash);
  if (p && !dialogo.open) abrir(p);
}
if (dialogo) addEventListener("hashchange", abrirEnlace);
