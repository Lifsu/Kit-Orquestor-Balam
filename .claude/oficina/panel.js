import { crearEscena } from "/escena.js";
import { iconoEstado } from "/arte.js";
import { crearChat } from "/chat.js";
import { el, boton, hace, hash } from "/util.js";
import { demostrar } from "/demo.js";

const ESTADOS = { trabajando: "Trabajando", espera: "Espera tu aprobación", dormido: "Descansando", bloqueado: "Bloqueado", sin_configurar: "Sin configurar" };
const EVENTOS = {
  agente_inicio: "empezó", agente_fin: "terminó", herramienta: "usó", bloqueo: "fue bloqueado", aprobacion_pedida: "pide aprobación",
  alerta_inyeccion: "alerta de inyección", espera: "espera", turno_inicio: "recibió un pedido", turno_fin: "terminó el turno",
  sesion_inicio: "abrió sesión", sesion_fin: "cerró sesión", subagente_fin: "terminó", uso: "consumo"
};
const DEMO = new URLSearchParams(location.search).has("demo");
const $ = id => document.getElementById(id);
const firmas = new Map();
let datos = null;
let seleccion = null;
let pendientesChat = 0;
let ultimoTip = null;

const escena = crearEscena($("oficina"), { alSeleccionar: elegir, alPasar: mostrarTip });
const chat = crearChat({
  colorDe: agente => { const d = deptoDe(agente); return d ? colorDepto(d.carpeta) : "#878787"; },
  hablar: texto => escena.hablar("orquestador", resumir(texto)),
  alPendiente: total => { pendientesChat = total; pintarAvisos(); }
});

function resumir(texto) {
  const limpio = String(texto).replace(/```[\s\S]*?```/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`#>|]/g, "").replace(/\s+/g, " ").trim();
  return limpio.length > 90 ? limpio.slice(0, 88).replace(/\s\S*$/, "") + "..." : limpio;
}

function colorDepto(carpeta) {
  if (carpeta === "_sueltos" || !datos) return "#878787";
  const propio = datos.estilos.departamentos[carpeta];
  if (propio && propio.color) return propio.color;
  const libres = datos.estilos.paleta_libre;
  return libres.length ? libres[hash(carpeta) % libres.length].color : "#878787";
}

function deptoDe(agente) {
  return datos ? datos.equipo.departamentos.find(d => d.roles.some(r => r.agente === agente)) : null;
}

function estadoDe(agente) {
  return (datos.estado[agente] || {}).estado || "dormido";
}

function capital(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function etiquetaEstado(estado) {
  return el("span", "est " + estado, ESTADOS[estado] || estado);
}

function siCambia(clave, valor, pintar) {
  const firma = JSON.stringify(valor);
  if (firmas.get(clave) === firma) return;
  firmas.set(clave, firma);
  pintar();
}

function tabla(filas) {
  const lista = el("dl", "datos");
  filas.forEach(([nombre, valor]) => {
    if (valor === null || valor === undefined || valor === "") return;
    lista.append(el("dt", "", nombre), el("dd", "", valor));
  });
  return lista;
}

function suceso(e, conAgente) {
  const linea = el("li", "suceso" + (["bloqueo", "alerta_inyeccion"].includes(e.evento) ? " grave" : ["aprobacion_pedida", "espera"].includes(e.evento) ? " atento" : ""));
  linea.append(el("time", "", String(e.ts || "").slice(11, 19)));
  const cuerpo = el("div");
  const accion = [EVENTOS[e.evento] || e.evento, e.herramienta].filter(Boolean).join(" ");
  if (conAgente) cuerpo.append(el("strong", "", e.agente || "desconocido"), " " + accion);
  else cuerpo.append(capital(accion));
  const resto = [e.objetivo, e.caso, e.detalle].filter(Boolean).join(" · ");
  if (resto) cuerpo.append(el("p", "", resto));
  linea.append(cuerpo);
  return linea;
}

function mostrarTip(sel, x, y) {
  const tip = $("tip");
  const zona = sel && datos;
  ultimoTip = sel ? [sel, x, y] : null;
  tip.hidden = !zona;
  if (!zona) return;
  const nodos = [];
  if (sel.tipo === "agente") {
    const d = deptoDe(sel.agente);
    const rol = d && d.roles.find(r => r.agente === sel.agente);
    if (!rol) { tip.hidden = true; return; }
    const s = datos.estado[sel.agente] || {};
    nodos.push(el("strong", "", capital(rol.rol) + ", " + d.nombre), etiquetaEstado(estadoDe(sel.agente)));
    if (s.caso) nodos.push(el("p", "", "Caso " + s.caso));
    if (s.ultima_accion) nodos.push(el("p", "", s.ultima_accion.slice(0, 110)));
    if (s.ultima_vez) nodos.push(el("p", "", hace(s.ultima_vez)));
  } else {
    const d = datos.equipo.departamentos.find(x => x.carpeta === sel.carpeta);
    if (!d) { tip.hidden = true; return; }
    const c = datos.departamentos[d.carpeta] || {};
    nodos.push(el("strong", "", d.nombre), el("p", "", d.roles.length + (d.roles.length === 1 ? " rol" : " roles") + ", " + (c.abiertos || 0) + " casos abiertos"));
  }
  tip.replaceChildren(...nodos);
  const marco = tip.parentElement.getBoundingClientRect();
  let px = x - marco.left + 16;
  let py = y - marco.top + 16;
  if (px + 250 > marco.width) px = Math.max(6, px - 272);
  if (py + tip.offsetHeight + 8 > marco.height) py = Math.max(6, py - tip.offsetHeight - 32);
  tip.style.left = px + "px";
  tip.style.top = py + "px";
}

function elegir(sel) {
  seleccion = sel;
  escena.seleccionar(sel);
  if (sel) { abrirPanel(true); abrirPestana("equipo"); $("v-equipo").scrollTop = 0; }
  if (datos) pintarEquipo();
}

function pintarLista(vista) {
  const nodos = datos.equipo.departamentos.map(d => {
    const grupo = el("section", "depto");
    const titulo = el("h2");
    const marca = el("i");
    marca.style.background = colorDepto(d.carpeta);
    titulo.append(marca, boton("", d.nombre, () => elegir({ tipo: "depto", carpeta: d.carpeta })));
    grupo.append(titulo);
    d.roles.forEach(r => {
      const b = boton("agente", null, () => elegir({ tipo: "agente", agente: r.agente }));
      b.append(el("span", "", capital(r.rol)), etiquetaEstado(estadoDe(r.agente)));
      grupo.append(b);
    });
    return grupo;
  });
  vista.replaceChildren(...nodos);
}

function pintarDepto(vista, d) {
  const c = datos.departamentos[d.carpeta] || {};
  const cabeza = el("div", "ficha-titulo");
  cabeza.append(el("h2", "", d.nombre));
  vista.append(cabeza, tabla([["Preparación", d.configurado ? "Configurado" : "Sin configurar"], ["Casos abiertos", c.abiertos || 0], ["Esperan a una persona", c.espera || 0],
    ["Cerrados", c.cerrados || 0], ["Reabiertos", c.reabiertos || 0], ["Calificación media", c.calificacion_media]]));
  vista.append(el("h2", "", "Roles"));
  d.roles.forEach(r => {
    const b = boton("agente", null, () => elegir({ tipo: "agente", agente: r.agente }));
    b.append(el("span", "", capital(r.rol)), etiquetaEstado(estadoDe(r.agente)));
    vista.append(b);
  });
  vista.append(el("h2", "", "Casos recientes"));
  const casos = datos.casos.filter(x => x.departamento === d.carpeta).slice(0, 12);
  vista.append(casos.length ? tabla(casos.map(x => [x.id, x.estado])) : el("p", "tenue", "Todavía no hay casos."));
}

function pintarAgente(vista, d, r) {
  const s = datos.estado[r.agente] || {};
  const m = datos.agentes[r.agente] || {};
  const ev = datos.evals[r.agente];
  const cabeza = el("div", "ficha-titulo");
  cabeza.append(el("h2", "", capital(r.rol)), etiquetaEstado(estadoDe(r.agente)));
  vista.append(cabeza, el("p", "tenue", r.funcion));
  const orquestador = r.agente === "orquestador";
  vista.append(boton("boton", orquestador ? "Escribirle" : "Preguntarle al orquestador por este agente", () => {
    abrirPestana("chat");
    chat.preparar(orquestador ? "" : "Sobre el agente " + r.agente + ": ");
  }));
  vista.append(tabla([["Agente", r.agente], ["Departamento", d.nombre], ["Modelo", r.modelo + (r.esfuerzo ? ", esfuerzo " + r.esfuerzo : "")], ["Preparación", r.preparacion],
    ["Caso actual", s.caso], ["Trabajando desde", s.desde ? hace(s.desde) : ""], ["Última acción", s.ultima_accion]]));
  vista.append(el("h2", "", "Últimos 7 días"));
  vista.append(tabla([["Veces llamado", m.invocaciones || 0], ["Duración media", m.duracion_media_s ? m.duracion_media_s + " s" : ""], ["Acciones", m.acciones || 0], ["Bloqueos", m.bloqueos || 0],
    ["Alertas de inyección", m.alertas_inyeccion || 0], ["Devoluciones", m.devoluciones || 0], ["Calificación media", m.calificacion_media], ["Tokens", Number(m.tokens || 0).toLocaleString("es")],
    ["Última eval", ev ? ev.pasan + " de " + ev.total + " (" + ev.porcentaje + "%)" : ""]]));
  vista.append(el("h2", "", "Su actividad"));
  const propios = datos.eventos.filter(e => e.agente === r.agente).slice(-15).reverse();
  if (!propios.length) { vista.append(el("p", "tenue", "Sin actividad registrada.")); return; }
  const lista = el("ul", "lista");
  propios.forEach(e => lista.append(suceso(e, false)));
  vista.append(lista);
}

function pintarEquipo() {
  const propios = seleccion && seleccion.tipo === "agente" ? datos.eventos.filter(e => e.agente === seleccion.agente).slice(-15) : null;
  siCambia("equipo", [seleccion, datos.equipo, datos.estado, datos.departamentos, seleccion && datos.agentes, seleccion && datos.casos, propios], () => {
    const vista = $("v-equipo");
    const alto = vista.scrollTop;
    const d = seleccion && (seleccion.tipo === "agente" ? deptoDe(seleccion.agente) : datos.equipo.departamentos.find(x => x.carpeta === seleccion.carpeta));
    if (!d) { pintarLista(vista); return; }
    vista.replaceChildren(boton("boton chico volver", "Ver todo el equipo", () => elegir(null)));
    if (seleccion.tipo === "agente") pintarAgente(vista, d, d.roles.find(r => r.agente === seleccion.agente));
    else pintarDepto(vista, d);
    vista.scrollTop = alto;
  });
}

function pintarPendientes() {
  const agentes = Object.entries(datos.estado).filter(([, s]) => s.estado === "espera");
  siCambia("pendientes", [agentes, datos.esperan, datos.alertas], () => {
    const vista = $("v-pendientes");
    const lista = el("ul", "lista");
    agentes.forEach(([nombre, s]) => {
      const item = el("li");
      item.append(boton("enlace", nombre + " pide aprobación", () => elegir({ tipo: "agente", agente: nombre })), el("small", "", s.caso ? "Caso " + s.caso : "Contéstale en el chat o en la sesión de Claude donde trabaja."));
      lista.append(item);
    });
    datos.esperan.forEach(c => {
      const item = el("li");
      const cabeza = el("div", "cabeza");
      cabeza.append(el("strong", "", c.id), el("span", "", c.estado));
      item.append(cabeza, boton("boton chico", "Verlo con el orquestador", () => { abrirPestana("chat"); chat.preparar("Muéstrame el caso " + c.id + " y qué decisión necesitas de mí."); }));
      lista.append(item);
    });
    const alertas = el("ul", "lista");
    datos.alertas.forEach(a => {
      const item = el("li");
      item.append(el("strong", "", a.para), el("small", "", a.motivo), boton("boton chico", "Atender con " + a.procedimiento, () => { abrirPestana("chat"); chat.preparar(a.procedimiento + " "); }));
      alertas.append(item);
    });
    vista.replaceChildren(el("h2", "", "Esperan tu decisión"), lista.children.length ? lista : el("p", "tenue", "Nada espera por ti."),
      el("h2", "", "Alertas"), alertas.children.length ? alertas : el("p", "tenue", "Sin alertas."));
  });
}

function pintarActividad() {
  const recientes = datos.eventos.slice(-60).reverse();
  siCambia("actividad", recientes, () => {
    if (!recientes.length) { $("v-actividad").replaceChildren(el("p", "tenue", "Todavía no hay actividad. Aparecerá en cuanto el equipo trabaje.")); return; }
    const lista = el("ul", "lista");
    recientes.forEach(e => lista.append(suceso(e, true)));
    $("v-actividad").replaceChildren(lista);
  });
}

function pintarAvisos() {
  const agentes = datos ? Object.values(datos.estado).filter(s => s.estado === "espera").length : 0;
  const casos = datos ? datos.esperan.length : 0;
  const total = casos + Math.max(agentes, pendientesChat);
  $("m-esperan").textContent = datos ? total : "-";
  $("c-esperan").classList.toggle("aviso", total > 0);
  $("g-pendientes").hidden = !total;
  $("g-pendientes").textContent = total;
  document.title = (pendientesChat ? "Te espera el orquestador - " : "") + "La Oficina";
}

function pintarTodo() {
  const estados = Object.values(datos.estado);
  $("proyecto").textContent = datos.demo ? "Demostración con datos inventados" : datos.proyecto;
  $("pausa").hidden = !datos.pausa;
  const instalados = datos.equipo.departamentos.filter(d => !["direccion", "_sueltos"].includes(d.carpeta));
  $("sin-configurar").hidden = datos.pausa || !instalados.length || instalados.some(d => d.configurado);
  $("m-trabajando").textContent = estados.filter(s => s.estado === "trabajando").length;
  $("m-abiertos").textContent = Object.values(datos.departamentos).reduce((a, c) => a + (c.abiertos || 0), 0);
  $("m-alertas").textContent = datos.alertas.length;
  $("c-alertas").classList.toggle("aviso", datos.alertas.length > 0);
  $("m-tokens").textContent = Number(datos.tokens || 0).toLocaleString("es", { notation: "compact" });
  pintarAvisos();
  pintarEquipo();
  pintarPendientes();
  pintarActividad();
}

async function actualizar() {
  const conexion = $("conexion");
  try {
    const respuesta = await fetch("/api/estado", { cache: "no-store" });
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    datos = await respuesta.json();
    if (DEMO) datos = demostrar(datos);
    escena.actualizar(datos);
    pintarTodo();
    if (ultimoTip) mostrarTip(...ultimoTip);
    if (conexion.textContent !== "En vivo") conexion.textContent = "En vivo";
    conexion.className = "conexion vivo";
  } catch (error) {
    conexion.textContent = "Sin conexión";
    conexion.className = "conexion caido";
    console.error(error);
  }
  setTimeout(actualizar, document.hidden ? 6000 : 2000);
}

const pestanas = [...document.querySelectorAll("[role=tab]")];

function abrirPestana(nombre) {
  pestanas.forEach(t => {
    const activa = t.id === "t-" + nombre;
    t.setAttribute("aria-selected", String(activa));
    t.tabIndex = activa ? 0 : -1;
    $(t.getAttribute("aria-controls")).hidden = !activa;
  });
  if (nombre === "chat") chat.mostrar();
}

function abrirPanel(abierto) {
  $("principal").classList.toggle("solo", !abierto);
  $("plegar").replaceChildren(abierto ? "Ocultar" : "Mostrar", el("span", "", " panel"));
  $("plegar").setAttribute("aria-expanded", String(abierto));
}

pestanas.forEach((t, i) => {
  t.addEventListener("click", () => abrirPestana(t.id.slice(2)));
  t.addEventListener("keydown", evento => {
    const salto = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!salto) return;
    const otra = pestanas[(i + salto + pestanas.length) % pestanas.length];
    abrirPestana(otra.id.slice(2));
    otra.focus();
  });
});
$("configurar").addEventListener("click", () => { abrirPanel(true); abrirPestana("chat"); chat.preparar("/iniciar-equipo"); });
Object.entries(ESTADOS).forEach(([estado, nombre]) => {
  const item = el("li");
  const muestra = el("canvas");
  const icono = iconoEstado(estado);
  muestra.width = icono.width;
  muestra.height = icono.height;
  muestra.getContext("2d").drawImage(icono, 0, 0);
  item.append(muestra, nombre);
  $("leyenda").append(item);
});
$("plegar").addEventListener("click", () => abrirPanel($("principal").classList.contains("solo")));
actualizar();
