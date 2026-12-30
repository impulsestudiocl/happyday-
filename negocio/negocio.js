// Versión Negocio: catálogo de 20 productos y pago de un producto a la vez. Sin bolsa ni panel.
const CATALOGO = [6, 37, 15, 38, 35, 8, 4, 32, 25, 34, 43, 7, 16, 49, 3, 39, 36, 24, 30, 22];
const PRODUCTOS = CATALOGO.map(f => ({ precio: null, estado: "Disponible", ...BASE.find(p => p.foto === f) }));

function tarjeta(p) {
  return crear("li", { className: "producto" }, crear("button", { onclick: e => abrir(p, e.currentTarget) },
    crear("img", { src: foto(p), alt: "", loading: "lazy", className: ENTERAS.has(p.foto) ? "entera" : "" }),
    crear("span", { className: "nombre", textContent: p.nombre }),
    crear("span", { className: "detalle", textContent: p.precio == null ? p.personaje || p.tipo : `${p.personaje || p.tipo}, ${pesos(p.precio)}` }),
    crear("span", { className: "pedir", textContent: "Ver producto" })));
}

/* Inicio */
$("#elegidos")?.append(...PRODUCTOS.filter(p => [6, 37, 34, 8].includes(p.foto)).map(tarjeta));

/* Productos. El filtro queda en la dirección, así se puede compartir */
if ($("#todos")) {
  const pedido = new URLSearchParams(location.search);
  const filtrar = (campo, valor) => {
    const van = PRODUCTOS.filter(p => !campo || p[campo] === valor);
    $("#todos").replaceChildren(...van.map(tarjeta));
    for (const b of document.querySelectorAll("#filtros button")) b.ariaPressed = String(b.campo === campo && b.valor === valor);
    $("#conteo").textContent = `${van.length} productos`;
  };
  for (const [titulo, campo] of [["Por tipo", "tipo"], ["Por personaje", "personaje"]]) {
    const uno = (texto, c, v) => Object.assign(crear("button", { textContent: texto, onclick: () => {
      filtrar(c, v);
      history.replaceState(null, "", c ? `?${new URLSearchParams({ [c]: v })}` : location.pathname);
    } }), { campo: c, valor: v });
    $("#filtros").append(crear("div", { className: "grupo", role: "group", ariaLabel: titulo }, ...(campo === "tipo" ? [uno("Todo", "", "")] : []),
      ...[...new Set(PRODUCTOS.map(p => p[campo]).filter(Boolean))].map(v => uno(v, campo, v))));
  }
  const campo = ["tipo", "personaje"].find(c => PRODUCTOS.some(p => p[c] === pedido.get(c))) || "";
  filtrar(campo, campo && pedido.get(campo));
  const elegido = $("#filtros [aria-pressed=true]");
  $("#filtros").scrollLeft = elegido.offsetLeft - 60; // en celular la fila de filtros se desliza
}

/* Pago de un solo producto */
function comprar(p, error) {
  pantalla("Tu compra", ...(error ? [alerta(error)] : []),
    parrafo(`${AVISO} El producto figura a ${pesos(precio(p))}${p.precio == null ? " mientras la tienda define su precio" : ""}.`, "demo"),
    crear("div", { className: "linea-bolsa" }, crear("img", { src: foto(p), alt: "" }), crear("strong", { textContent: p.nombre }), pesos(precio(p))),
    ...datosDeCompra(precio(p), () => pagar({
      lineas: [{ nombre: p.nombre, n: 1, precio: precio(p) }], volver: e => comprar(p, e), textoVolver: "Volver a la compra",
      aprobado: () => [crear("div", { className: "pila" }, boton("Seguir mirando", "boton", () => bolsa.close()))],
    })));
}
if (dialogo) $("#comprar").onclick = () => {
  dialogo.close();
  comprar(enFicha);
  abrirPago();
};

conectarAnalytics();
if (dialogo) abrirEnlace();
