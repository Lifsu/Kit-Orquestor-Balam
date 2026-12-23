import { el, boton, hace } from "/util.js";
import { pintarTexto } from "/texto.js";

const CLAVE = document.querySelector("meta[name=clave]").content;
const FRASES = { pensando: "El orquestador está pensando", escribiendo: "El orquestador está escribiendo", trabajando: "El orquestador está trabajando", espera: "El orquestador espera tu respuesta" };
const VERBOS = { Read: "Leer", Glob: "Buscar archivos", Grep: "Buscar texto", Bash: "Correr", PowerShell: "Correr", Edit: "Editar", Write: "Escribir", MultiEdit: "Editar", WebFetch: "Abrir", WebSearch: "Buscar en la web", Skill: "Seguir el procedimiento", ToolSearch: "Cargar herramientas" };
const PEDIDOS = { Bash: "Quiere correr un comando", PowerShell: "Quiere correr un comando", Edit: "Quiere editar un archivo", MultiEdit: "Quiere editar un archivo", Write: "Quiere escribir un archivo", WebFetch: "Quiere abrir una página", WebSearch: "Quiere buscar en la web", ExitPlanMode: "Propone este plan" };
const RESULTADOS = { permitir: "Lo permitiste", negar: "No lo permitiste", cancelado: "Se canceló", contestada: "Contestaste" };
const SUGERENCIAS = [
  ["¿Cómo va el equipo?", "Preparación, casos abiertos y lo que espera por ti", "/estado-equipo"],
  ["Corregir un error", "Describe la falla y el Departamento de Bugs la atiende", "/bugs-corregir "],
  ["Agregar una funcionalidad", "Especificación, tests primero, código y revisión", "/des-implementar "],
  ["Configurar el equipo en este proyecto", "Solo la primera vez, o cuando el proyecto cambie", "/iniciar-equipo"]
];

export async function pedir(ruta, datos) {
  const opciones = { headers: { "X-Oficina-Clave": CLAVE }, cache: "no-store" };
  if (datos) {
    opciones.method = "POST";
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(datos);
  }
  const respuesta = await fetch(ruta, opciones);
  const cuerpo = await respuesta.json();
  if (respuesta.status === 403) throw Object.assign(new Error(cuerpo.error), { caduco: true });
  return cuerpo;
}

export function crearChat({ colorDe, hablar, alPendiente }) {
  const $ = id => document.getElementById(id);
  const caja = $("chat-mensajes");
  const texto = $("chat-texto");
  const menu = $("chat-menu");
  const conversaciones = $("chat-conversaciones");
  const textos = new Map();
  const pedidos = new Map();
  const relevos = new Map();
  const pasos = new Map();
  let grupo = null;
  let conversacion = "";
  let hasta = 0;
  let estado = "";
  let disponible = true;
  let comandos = [];
  let opciones = [];
  let elegida = 0;
  let enviando = false;
  let pegado = true;

  function avisar(mensaje) {
    $("chat-estado").textContent = mensaje;
    $("chat-estado").className = "estado-chat falla";
  }

  async function hacer(ruta, datos) {
    try {
      const r = await pedir(ruta, datos || {});
      if (!r.ok) avisar(r.error);
      return r.ok;
    } catch (error) {
      avisar(error.caduco ? error.message : "La Oficina no responde. Revisa que el servidor siga abierto.");
      return false;
    }
  }

  function agregar(nodo) {
    const inicio = caja.querySelector(".bienvenida");
    if (inicio) inicio.remove();
    caja.append(nodo);
    return nodo;
  }

  function bajar(forzar) {
    if (forzar) pegado = true;
    if (pegado) caja.scrollTop = caja.scrollHeight;
    $("chat-bajar").hidden = pegado;
  }

  function bienvenida() {
    const inicio = el("div", "bienvenida");
    inicio.append(el("h2", "", "Habla con el orquestador"));
    inicio.append(el("p", "", "Dile qué necesitas. Él lo reparte entre los departamentos y te pregunta antes de cualquier acción delicada."));
    const lista = el("ul");
    SUGERENCIAS.forEach(([titulo, ayuda, mensaje]) => {
      const item = el("li");
      const b = boton("", titulo, () => preparar(mensaje));
      b.append(el("small", "", ayuda));
      item.append(b);
      lista.append(item);
    });
    inicio.append(lista);
    caja.append(inicio);
  }

  function limpiar() {
    caja.replaceChildren();
    textos.clear(); pedidos.clear(); relevos.clear(); pasos.clear();
    grupo = null;
    pegado = true;
  }

  function preparar(mensaje) {
    texto.value = mensaje;
    crecer();
    texto.focus();
    texto.setSelectionRange(mensaje.length, mensaje.length);
    pintarMenu();
  }

  function crecer() {
    texto.style.height = "auto";
    texto.style.height = Math.min(texto.scrollHeight, 200) + "px";
  }

  function paso(e) {
    if (e.agente) {
      grupo = null;
      const linea = agregar(el("div", "relevo activo"));
      const marca = el("i");
      marca.style.background = colorDe(e.agente);
      linea.append(marca, el("span", "", "Le pasó el trabajo a " + e.agente + (e.resumen ? ": " + e.resumen : "")));
      relevos.set(e.id, linea);
      return;
    }
    if (!grupo) {
      grupo = agregar(el("details", "pasos"));
      grupo.append(el("summary"), el("ul"));
    }
    const item = el("li", "", (VERBOS[e.nombre] || "Usar " + e.nombre) + (e.resumen ? " " + e.resumen : ""));
    grupo.lastChild.append(item);
    pasos.set(e.id, item);
    const total = grupo.lastChild.children.length;
    grupo.firstChild.textContent = total === 1 ? item.textContent.slice(0, 70) : total + " pasos";
  }

  function pasoFin(e) {
    if (relevos.has(e.id)) {
      const linea = relevos.get(e.id);
      linea.classList.remove("activo");
      linea.lastChild.append(e.error ? " (no terminó bien)" : " (terminó)");
    }
    if (e.error && pasos.has(e.id)) {
      const item = pasos.get(e.id);
      item.className = "falla";
      item.append(" (no se completó)");
      const lista = item.parentElement;
      if (lista.children.length === 1) lista.previousElementSibling.textContent = item.textContent.slice(0, 90);
    }
  }

  function pedirPermiso(e) {
    grupo = null;
    const tarjeta = agregar(el("section", "pedido"));
    tarjeta.append(el("h3", "", PEDIDOS[e.herramienta] || "Quiere usar " + e.herramienta));
    if (e.descripcion) tarjeta.append(el("p", "", e.descripcion));
    if (e.motivo) tarjeta.append(el("p", "", e.motivo));
    if (e.entrada) tarjeta.append(el("pre", "", e.entrada));
    if (e.recortado) tarjeta.append(el("p", "", "Es más largo de lo que cabe aquí. Si necesitas verlo completo, no lo permitas y pídeselo al orquestador."));
    const zona = el("div", "por-resolver");
    const motivo = el("input");
    motivo.type = "text";
    motivo.maxLength = 1000;
    motivo.placeholder = "Si no lo permites, puedes decir por qué";
    motivo.setAttribute("aria-label", motivo.placeholder);
    const decidir = async decision => {
      acciones.querySelectorAll("button").forEach(b => { b.disabled = true; });
      const bien = await hacer("/api/chat/permiso", { id: e.id, decision, mensaje: motivo.value });
      if (!bien) acciones.querySelectorAll("button").forEach(b => { b.disabled = false; });
    };
    const acciones = el("div", "acciones");
    const permitir = boton("boton principal", "Permitir esta vez", () => decidir("permitir"));
    permitir.disabled = true;
    setTimeout(() => { permitir.disabled = false; }, 700);
    acciones.append(permitir, boton("boton", "No permitir", () => decidir("negar")));
    zona.append(motivo, acciones);
    tarjeta.append(zona);
    pedidos.set(e.id, tarjeta);
  }

  function preguntar(e) {
    grupo = null;
    const formulario = agregar(el("form", "pedido"));
    formulario.append(el("h3", "", "El orquestador te pregunta"));
    const lecturas = e.preguntas.map((p, i) => {
      const campo = el("fieldset");
      campo.append(el("legend", "", p.question));
      const entradas = (p.options || []).map(o => {
        const etiqueta = el("label");
        const control = el("input");
        control.type = p.multiSelect ? "checkbox" : "radio";
        control.name = e.id + "-" + i;
        control.value = o.label;
        const cuerpo = el("span", "", o.label);
        if (o.description) cuerpo.append(el("small", "", o.description));
        etiqueta.append(control, cuerpo);
        campo.append(etiqueta);
        return control;
      });
      const otra = el("input");
      otra.type = "text";
      otra.maxLength = 2000;
      otra.placeholder = "Otra respuesta";
      otra.setAttribute("aria-label", "Otra respuesta a: " + p.question);
      if (!p.multiSelect) {
        otra.addEventListener("input", () => { if (otra.value) entradas.forEach(c => { c.checked = false; }); });
        entradas.forEach(c => c.addEventListener("change", () => { otra.value = ""; }));
      }
      campo.append(otra);
      formulario.append(campo);
      return () => [p.question, entradas.filter(c => c.checked).map(c => c.value).concat(otra.value.trim() || []).join(", ")];
    });
    const acciones = el("div", "acciones por-resolver");
    const responder = el("button", "boton principal", "Responder");
    responder.type = "submit";
    acciones.append(responder);
    formulario.append(acciones);
    formulario.addEventListener("submit", async evento => {
      evento.preventDefault();
      responder.disabled = true;
      const bien = await hacer("/api/chat/pregunta", { id: e.id, respuestas: Object.fromEntries(lecturas.map(leer => leer())) });
      if (!bien) responder.disabled = false;
    });
    pedidos.set(e.id, formulario);
  }

  function resolver(e) {
    const tarjeta = pedidos.get(e.id);
    if (!tarjeta) return;
    tarjeta.classList.add("resuelto");
    tarjeta.querySelectorAll(".por-resolver, fieldset").forEach(n => n.remove());
    if (e.respuestas) Object.entries(e.respuestas).forEach(([p, r]) => tarjeta.append(el("p", "", p), el("p", "resultado", r)));
    else tarjeta.append(el("p", "resultado", RESULTADOS[e.decision] || e.decision));
    pedidos.delete(e.id);
  }

  function mostrarTexto(e, parcial) {
    let entrada = textos.get(e.id);
    if (!entrada) {
      grupo = null;
      entrada = { nodo: agregar(el("div", "mensaje respuesta")), texto: "" };
      textos.set(e.id, entrada);
    }
    entrada.texto = parcial ? entrada.texto + e.texto : e.texto;
    return entrada;
  }

  function recibir(eventos, enVivo) {
    const cambiados = new Set();
    for (const e of eventos) {
      if (e.tipo === "persona") { grupo = null; agregar(el("div", "mensaje persona", e.texto)); pegado = true; }
      else if (e.tipo === "parcial") cambiados.add(mostrarTexto(e, true));
      else if (e.tipo === "texto") { cambiados.add(mostrarTexto(e, false)); if (enVivo) hablar(e.texto); }
      else if (e.tipo === "herramienta") paso(e);
      else if (e.tipo === "herramienta_fin") pasoFin(e);
      else if (e.tipo === "permiso") { pedirPermiso(e); if (enVivo) hablar("Necesito tu permiso"); }
      else if (e.tipo === "pregunta") { preguntar(e); if (enVivo) hablar("Tengo una pregunta"); }
      else if (e.tipo === "resuelto") resolver(e);
      else if (e.tipo === "aviso") agregar(el("p", "nota", e.texto));
      else if (e.tipo === "error") agregar(el("p", "nota error", e.texto));
      else if (e.tipo === "fin") grupo = null;
    }
    cambiados.forEach(entrada => pintarTexto(entrada.nodo, entrada.texto));
  }

  function pintarEstado(f) {
    const activo = f.estado in FRASES;
    disponible = f.disponible;
    $("chat-titulo").textContent = f.titulo || "Orquestador";
    $("chat-titulo").title = f.titulo || "";
    $("chat-claude").hidden = !f.sesion;
    $("chat-claude").disabled = activo;
    $("chat-detener").hidden = !activo;
    texto.disabled = !disponible;
    $("chat-enviar").disabled = !disponible || enviando;
    const cambio = f.estado !== estado || f.eventos.length;
    if (!disponible) avisar(f.motivo);
    else if (cambio || activo) {
      $("chat-estado").textContent = FRASES[f.estado] || "";
      $("chat-estado").className = "estado-chat" + (activo ? " activo" : "");
    }
    alPendiente(f.pendientes.length);
  }

  async function escuchar() {
    let espera = 1000;
    let primera = true;
    while (true) {
      try {
        const consulta = new URLSearchParams({ conversacion, desde: hasta, estado });
        const f = await pedir("/api/chat?" + consulta);
        if (f.reiniciar) limpiar();
        recibir(f.eventos, !f.reiniciar && !primera);
        if (!caja.children.length) bienvenida();
        pintarEstado(f);
        conversacion = f.conversacion;
        hasta = f.hasta;
        estado = f.estado;
        if (f.eventos.length || f.reiniciar) bajar(false);
        espera = 1000;
        primera = false;
      } catch (error) {
        avisar(error.caduco ? "El servidor se reinició. Recarga la página para seguir." : "Sin conexión con La Oficina. Reintentando.");
        if (error.caduco) return;
        await new Promise(listo => setTimeout(listo, espera));
        espera = Math.min(espera * 2, 10000);
      }
    }
  }

  async function enviar() {
    const mensaje = texto.value.trim();
    if (!mensaje || enviando || !disponible) return;
    enviando = true;
    $("chat-enviar").disabled = true;
    const bien = await hacer("/api/chat/enviar", { texto: mensaje });
    enviando = false;
    $("chat-enviar").disabled = !disponible;
    if (bien) { texto.value = ""; crecer(); bajar(true); }
    texto.focus();
  }

  function pintarMenu() {
    const m = /^\/([\w-]*)$/.exec(texto.value);
    opciones = m ? comandos.filter(c => c.nombre.includes(m[1].toLowerCase())) : [];
    elegida = 0;
    menu.replaceChildren(...opciones.map((c, i) => {
      const item = el("li");
      item.id = "comando-" + i;
      item.setAttribute("role", "option");
      item.append(el("b", "", "/" + c.nombre), el("small", "", c.descripcion));
      item.addEventListener("mousedown", evento => { evento.preventDefault(); elegir(i); });
      return item;
    }));
    menu.hidden = !opciones.length;
    marcar();
  }

  function marcar() {
    [...menu.children].forEach((n, i) => n.setAttribute("aria-selected", String(i === elegida)));
    if (opciones.length) { texto.setAttribute("aria-activedescendant", "comando-" + elegida); menu.children[elegida].scrollIntoView({ block: "nearest" }); }
    else texto.removeAttribute("aria-activedescendant");
  }

  function elegir(i) {
    texto.value = "/" + opciones[i].nombre + " ";
    menu.hidden = true;
    opciones = [];
    crecer();
    texto.focus();
  }

  async function abrirLista() {
    const abrir = conversaciones.hidden;
    conversaciones.hidden = !abrir;
    $("chat-lista").setAttribute("aria-expanded", String(abrir));
    if (!abrir) return;
    conversaciones.replaceChildren(el("p", "tenue", "Cargando"));
    try {
      const r = await pedir("/api/chat/sesiones");
      if (!r.sesiones.length) { conversaciones.replaceChildren(el("p", "tenue", "Todavía no hay conversaciones guardadas.")); return; }
      conversaciones.replaceChildren(...r.sesiones.map(s => {
        const b = boton("", null, async () => { if (await cambiar("/api/chat/abrir", { sesion: s.sesion })) abrirLista(); });
        b.setAttribute("aria-current", String(s.actual));
        b.append(el("span", "", s.titulo), el("small", "", hace(s.ultimo)));
        return b;
      }));
    } catch {
      conversaciones.replaceChildren(el("p", "tenue", "No se pudieron leer las conversaciones."));
    }
  }

  async function cambiar(ruta, datos) {
    if (estado in FRASES && !window.confirm("El orquestador sigue trabajando. Si cambias de conversación, se detiene. ¿Continuar?")) return false;
    return hacer(ruta, datos);
  }

  $("chat-form").addEventListener("submit", evento => { evento.preventDefault(); enviar(); });
  texto.addEventListener("input", () => { crecer(); pintarMenu(); });
  texto.addEventListener("blur", () => { menu.hidden = true; });
  texto.addEventListener("keydown", evento => {
    if (evento.isComposing) return;
    if (!menu.hidden && opciones.length) {
      if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
        evento.preventDefault();
        elegida = (elegida + (evento.key === "ArrowDown" ? 1 : opciones.length - 1)) % opciones.length;
        marcar();
        return;
      }
      if (evento.key === "Escape") { menu.hidden = true; return; }
      if (evento.key === "Tab" || (evento.key === "Enter" && texto.value.slice(1) !== opciones[elegida].nombre)) { evento.preventDefault(); elegir(elegida); return; }
    }
    if (evento.key === "Enter" && !evento.shiftKey) { evento.preventDefault(); menu.hidden = true; enviar(); }
  });
  caja.addEventListener("scroll", () => {
    pegado = caja.scrollHeight - caja.scrollTop - caja.clientHeight < 40;
    $("chat-bajar").hidden = pegado;
  });
  $("chat-bajar").addEventListener("click", () => bajar(true));
  $("chat-detener").addEventListener("click", () => hacer("/api/chat/detener"));
  $("chat-lista").addEventListener("click", abrirLista);
  $("chat-nueva").addEventListener("click", async () => { if (await cambiar("/api/chat/nueva")) { conversaciones.hidden = true; $("chat-lista").setAttribute("aria-expanded", "false"); texto.focus(); } });
  $("chat-claude").addEventListener("click", async () => {
    $("chat-claude").disabled = true;
    if (await hacer("/api/chat/claude")) agregar(el("p", "nota", "La conversación se abrió en la app de Claude. Síguela en un solo lugar a la vez."));
    $("chat-claude").disabled = false;
    bajar(true);
  });
  pedir("/api/comandos").then(r => { comandos = r.comandos || []; }).catch(() => { comandos = []; });
  escuchar();
  return { preparar, mostrar: () => bajar(true) };
}
