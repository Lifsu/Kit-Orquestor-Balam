"use strict";

const COLORES_ESTADO = { trabajando: "#1D9E75", espera: "#EF9F27", dormido: "#878787", bloqueado: "#E24B4A", sin_configurar: "#B3B3B3" };
const NOMBRES_ESTADO = { trabajando: "Trabajando", espera: "Espera tu aprobación", dormido: "Dormido", bloqueado: "Bloqueado", sin_configurar: "Sin configurar" };
const NOMBRES_EVENTO = {
  agente_inicio: "empezó", agente_fin: "terminó", herramienta: "usó", bloqueo: "BLOQUEADO", aprobacion_pedida: "pide aprobación",
  alerta_inyeccion: "ALERTA de inyección", espera: "espera", turno_inicio: "recibió un pedido", turno_fin: "terminó el turno",
  sesion_inicio: "abrió sesión", sesion_fin: "cerró sesión", subagente_fin: "subagente terminó", uso: "consumo"
};
const U = 2;
const ALTO_FILA = 84;
const ENCABEZADO = 30;

const lienzo = document.getElementById("oficina");
const ctx = lienzo.getContext("2d");
const contenedor = document.getElementById("lienzo");
const tip = document.getElementById("tip");
const detalle = document.getElementById("detalle");

let datos = null;
let zonas = [];
let seleccion = null;
let ancho = 800;
let alto = 400;

function el(etiqueta, texto, estilo) {
  const nodo = document.createElement(etiqueta);
  if (texto !== undefined && texto !== null) nodo.textContent = String(texto);
  if (estilo) nodo.style.cssText = estilo;
  return nodo;
}

function hash(texto) {
  let h = 0;
  for (const c of String(texto)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function estiloDepto(carpeta) {
  if (carpeta === "_sueltos") return { color: "#878787", oscuro: "#5E5E5E", piso: "#EFEFEF" };
  const e = datos.estilos.departamentos[carpeta];
  if (e && e.color) return e;
  const paleta = datos.estilos.paleta_libre.length ? datos.estilos.paleta_libre : [{ color: "#878787", oscuro: "#5E5E5E", piso: "#EFEFEF" }];
  return paleta[hash(carpeta) % paleta.length];
}

function accesorioDe(agente) {
  const a = datos.estilos.accesorios[agente];
  if (a) return a;
  const cat = datos.estilos.catalogo.length ? datos.estilos.catalogo : ["gorra"];
  return cat[hash(agente) % cat.length];
}

function textoAjustado(texto, maximo) {
  const completo = String(texto);
  if (ctx.measureText(completo).width <= maximo) return completo;
  let corto = completo;
  while (corto.length > 1 && ctx.measureText(corto + "...").width > maximo) corto = corto.slice(0, -1);
  return corto + "...";
}

function px(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function p(ox, oy, x, y, w, h, c) {
  px(ox + x * U, oy + y * U, w * U, h * U, c);
}

function accesorio(ox, oy, a) {
  const q = (x, y, w, h, c) => p(ox, oy, x, y, w, h, c);
  switch (a) {
    case "corona": q(3, -1, 10, 3, "#EF9F27"); q(3, -3, 2, 2, "#EF9F27"); q(7, -4, 2, 3, "#EF9F27"); q(11, -3, 2, 2, "#EF9F27"); q(7, 0, 2, 1, "#E24B4A"); break;
    case "casco": q(1, -1, 14, 4, "#FAC775"); q(0, 2, 16, 1, "#BA7517"); q(7, -2, 2, 1, "#BA7517"); break;
    case "gorra": q(2, -1, 12, 3, "#3C3489"); q(12, 1, 5, 2, "#26215C"); q(7, 0, 2, 1, "#FAC775"); break;
    case "audifonos": q(1, -1, 14, 2, "#2C2C2C"); q(-1, 3, 3, 5, "#2C2C2C"); q(14, 3, 3, 5, "#2C2C2C"); break;
    case "lentes": q(3, 4, 4, 4, "#2C2C2C"); q(9, 4, 4, 4, "#2C2C2C"); q(4, 5, 2, 2, "#B5D4F4"); q(10, 5, 2, 2, "#B5D4F4"); q(7, 5, 2, 1, "#2C2C2C"); break;
    case "binoculares": q(3, 3, 4, 5, "#444444"); q(9, 3, 4, 5, "#444444"); q(7, 4, 2, 2, "#444444"); q(4, 4, 2, 2, "#85B7EB"); q(10, 4, 2, 2, "#85B7EB"); break;
    case "lupa": q(15, 4, 6, 6, "#5E5E5E"); q(16, 5, 4, 4, "#B5D4F4"); q(14, 10, 2, 4, "#712B13"); break;
    case "llave": q(16, 4, 2, 9, "#878787"); q(15, 3, 4, 2, "#878787"); q(15, 2, 1, 1, "#878787"); q(18, 2, 1, 1, "#878787"); break;
    case "mazo": q(15, 2, 7, 4, "#854F0B"); q(18, 6, 2, 8, "#633806"); break;
    case "lapiz": q(17, 2, 2, 10, "#EF9F27"); q(17, 12, 2, 2, "#F0997B"); q(17, 1, 2, 1, "#D4537E"); break;
    case "matraz": q(17, 3, 2, 3, "#D1D1D1"); q(15, 6, 6, 6, "#D1D1D1"); q(16, 9, 4, 3, "#97C459"); break;
    case "tablilla": q(15, 4, 7, 9, "#854F0B"); q(16, 5, 5, 7, "#FFFFFF"); q(17, 7, 3, 1, "#878787"); q(17, 9, 3, 1, "#878787"); break;
    case "mapa": q(15, 4, 8, 7, "#FAC775"); q(16, 6, 2, 2, "#E24B4A"); q(19, 8, 3, 1, "#378ADD"); break;
    case "etiqueta": q(15, 5, 7, 5, "#F0997B"); q(16, 7, 1, 1, "#2C2C2C"); break;
    case "medalla": q(6, 12, 4, 2, "#378ADD"); q(6, 14, 4, 4, "#EF9F27"); break;
    case "sello": q(15, 4, 7, 7, "#3B6D11"); q(16, 7, 1, 1, "#EAF3DE"); q(17, 8, 1, 1, "#EAF3DE"); q(18, 7, 1, 1, "#EAF3DE"); q(19, 6, 1, 1, "#EAF3DE"); break;
    case "escudo": q(15, 3, 7, 7, "#5E5E5E"); q(16, 10, 5, 2, "#5E5E5E"); q(17, 12, 3, 1, "#5E5E5E"); q(16, 4, 5, 6, "#E24B4A"); q(18, 5, 1, 6, "#FCEBEB"); break;
    case "linterna": q(15, 7, 6, 3, "#444444"); q(21, 6, 2, 5, "#FAC775"); q(23, 5, 3, 7, "rgba(250,199,117,0.45)"); break;
    case "libro": q(15, 5, 7, 8, "#185FA5"); q(16, 6, 5, 6, "#E6F1FB"); q(18, 6, 1, 6, "#185FA5"); break;
    case "megafono": q(15, 6, 3, 4, "#5E5E5E"); q(18, 4, 4, 8, "#E24B4A"); break;
    case "brujula": q(15, 4, 7, 7, "#BA7517"); q(16, 5, 5, 5, "#FAEEDA"); q(18, 6, 1, 3, "#E24B4A"); break;
    case "reloj": q(15, 4, 7, 7, "#444444"); q(16, 5, 5, 5, "#FFFFFF"); q(18, 6, 1, 2, "#2C2C2C"); q(18, 8, 2, 1, "#2C2C2C"); break;
    case "cohete": q(17, 2, 3, 9, "#D1D1D1"); q(18, 1, 1, 1, "#E24B4A"); q(16, 9, 1, 3, "#E24B4A"); q(20, 9, 1, 3, "#E24B4A"); q(18, 11, 1, 2, "#EF9F27"); break;
    case "paleta": q(15, 5, 8, 6, "#FAC775"); q(16, 6, 2, 2, "#E24B4A"); q(19, 6, 2, 2, "#378ADD"); q(17, 9, 2, 1, "#639922"); break;
    case "taza": q(15, 6, 5, 6, "#FFFFFF"); q(20, 7, 2, 3, "#FFFFFF"); q(16, 7, 3, 2, "#854F0B"); break;
    case "bandera": q(15, 2, 1, 12, "#444444"); q(16, 2, 6, 4, "#D85A30"); break;
    default: break;
  }
}

function mascota(ox, oy, colores, estado, acc, t) {
  const mueve = estado === "trabajando" ? Math.floor(t / 220) % 2 : 0;
  const y = oy - mueve * U;
  const q = (x, yy, w, h, c) => p(ox, y, x, yy, w, h, c);
  q(7, -3, 2, 4, "#F0997B"); q(5, -2, 6, 2, "#F0997B"); q(7, -5, 2, 2, "#FAC775");
  q(2, 1, 12, 13, colores.color); q(0, 3, 16, 9, colores.color); q(2, 11, 12, 3, colores.oscuro);
  if (estado === "dormido" || estado === "sin_configurar") {
    q(4, 6, 3, 1, "#2C2C2C"); q(9, 6, 3, 1, "#2C2C2C");
  } else {
    q(4, 5, 2, 3, "#2C2C2C"); q(10, 5, 2, 3, "#2C2C2C"); q(4, 5, 1, 1, "#FFFFFF"); q(10, 5, 1, 1, "#FFFFFF");
  }
  if (estado === "bloqueado") { q(5, 9, 6, 1, colores.oscuro); } else { q(6, 9, 4, 1, colores.oscuro); }
  if (estado === "trabajando") { q(-2, 8 + mueve, 3, 3, colores.color); q(15, 9 - mueve, 3, 3, colores.color); }
  accesorio(ox, y, acc);
}

function escritorio(ox, oy, estado, t) {
  const q = (x, y, w, h, c) => p(ox, oy, x, y, w, h, c);
  q(-4, 17, 46, 3, "#993C1D"); q(-3, 20, 2, 7, "#712B13"); q(39, 20, 2, 7, "#712B13");
  q(24, 5, 15, 11, "#2C2C2C");
  let pantalla = "#5E5E5E";
  if (estado === "trabajando") pantalla = Math.floor(t / 400) % 2 ? "#5DCAA5" : "#9FE1CB";
  if (estado === "espera") pantalla = "#FAC775";
  if (estado === "bloqueado") pantalla = "#F09595";
  q(26, 7, 11, 7, pantalla);
  q(30, 16, 3, 1, "#2C2C2C");
}

function indicador(ox, oy, estado, t) {
  const q = (x, y, w, h, c) => p(ox, oy, x, y, w, h, c);
  if (estado === "dormido") {
    const d = (t / 70) % 20;
    ctx.fillStyle = "#5E5E5E";
    ctx.font = "bold 11px monospace";
    ctx.fillText("z", ox + 30, oy - 2 - d / 2);
    ctx.fillText("Z", ox + 38, oy - 10 - d / 1.5);
  }
  if (estado === "espera" && Math.floor(t / 500) % 2) { q(17, -4, 5, 7, "#EF9F27"); q(19, -3, 1, 3, "#412402"); q(19, 1, 1, 1, "#412402"); }
  if (estado === "bloqueado") { q(17, -3, 6, 6, "#E24B4A"); q(18, -1, 4, 1, "#FCEBEB"); q(19, -2, 1, 4, "#FCEBEB"); }
  if (estado === "sin_configurar") { ctx.fillStyle = "#878787"; ctx.font = "bold 13px monospace"; ctx.fillText("?", ox + 38, oy - 4); }
  q(-4, 23, 3, 3, COLORES_ESTADO[estado] || "#878787");
}

function distribuir() {
  const deptos = datos.equipo.departamentos;
  const columnas = Math.max(1, Math.min(4, Math.floor(ancho / 300)));
  const margen = 10;
  const anchoCuarto = Math.floor((ancho - margen * (columnas + 1)) / columnas);
  const cuartos = [];
  let y = margen;
  for (let i = 0; i < deptos.length; i += columnas) {
    const fila = deptos.slice(i, i + columnas);
    const altoFila = Math.max(...fila.map(d => ENCABEZADO + Math.max(1, Math.ceil(d.roles.length / 2)) * ALTO_FILA + 16));
    fila.forEach((d, j) => cuartos.push({ d, x: margen + j * (anchoCuarto + margen), y, w: anchoCuarto, h: altoFila }));
    y += altoFila + margen;
  }
  return { cuartos, alto: y };
}

function ajustarTamano() {
  const disponible = Math.max(320, contenedor.clientWidth - 20);
  ancho = disponible;
  if (!datos) return;
  const plan = distribuir();
  alto = plan.alto;
  const dpr = window.devicePixelRatio || 1;
  lienzo.width = Math.round(ancho * dpr);
  lienzo.height = Math.round(alto * dpr);
  lienzo.style.height = alto + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

function dibujar(t) {
  requestAnimationFrame(dibujar);
  if (!datos) return;
  const plan = distribuir();
  if (Math.abs(plan.alto - alto) > 1) ajustarTamano();
  ctx.clearRect(0, 0, ancho, alto);
  zonas = [];
  for (const cuarto of plan.cuartos) {
    const { d, x, y, w, h } = cuarto;
    const c = estiloDepto(d.carpeta);
    px(x, y, w, h, "#5E5E5E");
    px(x + 3, y + 3, w - 6, h - 6, c.piso || "#EFEFEF");
    for (let i = 0; i * 16 < w - 6; i++) {
      for (let j = 0; j * 16 < h - ENCABEZADO; j++) {
        if ((i + j) % 2) px(x + 3 + i * 16, y + ENCABEZADO + j * 16, Math.min(16, w - 6 - i * 16), Math.min(16, h - ENCABEZADO - 3 - j * 16), "rgba(0,0,0,0.035)");
      }
    }
    px(x + 3, y + 3, w - 6, ENCABEZADO - 6, c.oscuro);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "12px monospace";
    ctx.fillText(textoAjustado(d.nombre + (d.configurado ? "" : "  (sin configurar)"), w - 40), x + 10, y + 19);
    px(x + w - 22, y + 8, 12, 12, c.color); px(x + w - 20, y + 10, 8, 8, "#FFFFFF"); px(x + w - 18, y + 12, 4, 4, c.color);
    zonas.push({ tipo: "depto", x, y, w, h: ENCABEZADO, d });
    if (d.carpeta === "direccion") {
      px(x + w - 46, y + h - 52, 22, 30, "#5E5E5E"); px(x + w - 43, y + h - 49, 16, 9, "#D85A30"); px(x + w - 39, y + h - 36, 8, 8, "#FFFFFF");
      ctx.fillStyle = "#444444"; ctx.font = "10px monospace"; ctx.fillText("café", x + w - 50, y + h - 10);
    }
    const anchoCelda = (w - 20) / 2;
    d.roles.forEach((r, i) => {
      const col = d.roles.length === 1 ? 0 : i % 2;
      const fila = Math.floor(i / 2);
      const cx = d.roles.length === 1 ? x + 24 : x + 18 + col * anchoCelda;
      const cy = y + ENCABEZADO + 22 + fila * ALTO_FILA;
      const est = (datos.estado[r.agente] || {}).estado || "dormido";
      mascota(cx, cy + 4, c, est, accesorioDe(r.agente), t);
      escritorio(cx, cy, est, t);
      indicador(cx, cy, est, t);
      ctx.fillStyle = "#2C2C2C";
      ctx.font = "11px monospace";
      ctx.fillText(textoAjustado(r.rol, d.roles.length === 1 ? w - 30 : anchoCelda - 6), cx - 6, cy + 66);
      if (seleccion && seleccion.agente === r.agente) {
        ctx.strokeStyle = c.oscuro; ctx.lineWidth = 2; ctx.strokeRect(cx - 12, cy - 22, 104, 96);
      }
      zonas.push({ tipo: "agente", x: cx - 12, y: cy - 22, w: 104, h: 96, r, d });
    });
  }
}

function minutosDesde(iso) {
  if (!iso) return "";
  const ms = Date.now() - new Date(iso).getTime();
  if (isNaN(ms)) return "";
  const m = Math.round(ms / 60000);
  if (m < 1) return "hace segundos";
  if (m < 60) return "hace " + m + " min";
  const h = Math.round(m / 60);
  return h < 48 ? "hace " + h + " h" : "hace " + Math.round(h / 24) + " días";
}

function mostrarTip(zona, ex, ey) {
  tip.replaceChildren();
  if (zona.tipo === "agente") {
    const r = zona.r;
    const s = datos.estado[r.agente] || {};
    const est = s.estado || "dormido";
    tip.appendChild(el("div", r.rol + " · " + zona.d.nombre, "font-weight:600;font-size:13px"));
    tip.appendChild(el("div", NOMBRES_ESTADO[est], "color:" + COLORES_ESTADO[est]));
    tip.appendChild(el("div", "Agente: " + r.agente, "color:#888"));
    tip.appendChild(el("div", "Modelo: " + r.modelo + (r.esfuerzo ? " · esfuerzo " + r.esfuerzo : ""), "color:#888"));
    tip.appendChild(el("div", "Preparación: " + r.preparacion, "color:#888"));
    if (s.caso) tip.appendChild(el("div", "Caso: " + s.caso));
    if (s.ultima_accion) tip.appendChild(el("div", "Última acción: " + s.ultima_accion, "margin-top:4px"));
    if (s.ultima_vez) tip.appendChild(el("div", minutosDesde(s.ultima_vez), "color:#888"));
  } else {
    const d = zona.d;
    const c = datos.departamentos[d.carpeta] || {};
    tip.appendChild(el("div", d.nombre, "font-weight:600;font-size:13px"));
    tip.appendChild(el("div", d.roles.length + " roles · " + (d.configurado ? "configurado" : "sin configurar")));
    tip.appendChild(el("div", "Casos abiertos: " + (c.abiertos || 0) + " · esperan: " + (c.espera || 0) + " · cerrados: " + (c.cerrados || 0), "color:#888"));
  }
  const caja = contenedor.getBoundingClientRect();
  let x = ex - caja.left + 16;
  let y = ey - caja.top + 16;
  if (x > caja.width - 270) x -= 290;
  if (y > caja.height - 170) y -= 180;
  tip.style.left = x + "px";
  tip.style.top = y + "px";
  tip.style.display = "block";
}

function fila(etiqueta, valor) {
  const f = el("div", null);
  f.className = "fila";
  f.appendChild(el("span", etiqueta));
  f.appendChild(el("span", valor === null || valor === undefined || valor === "" ? "-" : valor));
  return f;
}

function lineaEvento(e) {
  const caja = el("div", null);
  caja.className = "evento";
  const hora = el("span", String(e.ts || "").slice(11, 19));
  hora.className = "hora";
  const quien = el("span", e.agente || "");
  quien.className = "quien";
  const partes = [NOMBRES_EVENTO[e.evento] || e.evento];
  if (e.herramienta) partes.push(e.herramienta);
  if (e.objetivo) partes.push(e.objetivo);
  if (e.caso) partes.push(e.caso);
  if (e.detalle) partes.push(e.detalle);
  const que = el("span", partes.join(" · "));
  que.className = "que";
  que.title = partes.join(" · ");
  if (e.evento === "bloqueo" || e.evento === "alerta_inyeccion") que.style.color = "#E24B4A";
  if (e.evento === "aprobacion_pedida" || e.evento === "espera") que.style.color = "#BA7517";
  caja.append(hora, quien, que);
  return caja;
}

function pintarDetalle() {
  detalle.replaceChildren();
  if (!seleccion || !datos) {
    detalle.appendChild(el("h2", "Detalle"));
    detalle.appendChild(el("p", "Pasa el cursor sobre una mascota para ver un resumen. Haz clic para ver todo su detalle aquí.", "color:var(--suave)"));
    return;
  }
  if (seleccion.tipo === "depto") {
    const d = datos.equipo.departamentos.find(x => x.carpeta === seleccion.carpeta);
    if (!d) { seleccion = null; pintarDetalle(); return; }
    const c = datos.departamentos[d.carpeta] || {};
    detalle.appendChild(el("h2", d.nombre));
    detalle.appendChild(fila("Estado", d.configurado ? "Configurado" : "Sin configurar"));
    detalle.appendChild(fila("Casos abiertos", c.abiertos || 0));
    detalle.appendChild(fila("Esperan a una persona", c.espera || 0));
    detalle.appendChild(fila("Cerrados", c.cerrados || 0));
    detalle.appendChild(fila("Reabiertos", c.reabiertos || 0));
    detalle.appendChild(fila("Calificación media", c.calificacion_media));
    detalle.appendChild(el("h2", "Roles", "margin-top:14px"));
    d.roles.forEach(r => {
      const est = (datos.estado[r.agente] || {}).estado || "dormido";
      detalle.appendChild(fila(r.rol + " (" + r.preparacion + ")", NOMBRES_ESTADO[est]));
    });
    detalle.appendChild(el("h2", "Casos recientes", "margin-top:14px"));
    const casos = datos.casos.filter(x => x.departamento === d.carpeta).slice(0, 12);
    if (!casos.length) detalle.appendChild(el("p", "Sin casos.", "color:var(--suave)"));
    casos.forEach(x => detalle.appendChild(fila(x.id, x.estado)));
    return;
  }
  const d = datos.equipo.departamentos.find(x => x.roles.some(r => r.agente === seleccion.agente));
  const r = d ? d.roles.find(x => x.agente === seleccion.agente) : null;
  if (!r) { seleccion = null; pintarDetalle(); return; }
  const s = datos.estado[r.agente] || {};
  const m = datos.agentes[r.agente] || {};
  const est = s.estado || "dormido";
  detalle.appendChild(el("h2", r.rol + " · " + d.nombre));
  const pastilla = el("span", NOMBRES_ESTADO[est]);
  pastilla.className = "estado";
  pastilla.style.background = COLORES_ESTADO[est];
  detalle.appendChild(pastilla);
  detalle.appendChild(el("p", r.funcion, "color:var(--suave);font-size:13px"));
  detalle.appendChild(fila("Agente", r.agente));
  detalle.appendChild(fila("Modelo", r.modelo + (r.esfuerzo ? " · " + r.esfuerzo : "")));
  detalle.appendChild(fila("Accesorio", accesorioDe(r.agente)));
  detalle.appendChild(fila("Preparación", r.preparacion));
  detalle.appendChild(fila("Caso actual", s.caso));
  detalle.appendChild(fila("Trabajando desde", s.desde ? minutosDesde(s.desde) : ""));
  detalle.appendChild(fila("Última acción", s.ultima_accion));
  detalle.appendChild(el("h2", "Métricas (7 días)", "margin-top:14px"));
  detalle.appendChild(fila("Veces llamado", m.invocaciones || 0));
  detalle.appendChild(fila("Duración media", m.duracion_media_s ? m.duracion_media_s + " s" : ""));
  detalle.appendChild(fila("Acciones", m.acciones || 0));
  detalle.appendChild(fila("Bloqueos", m.bloqueos || 0));
  detalle.appendChild(fila("Alertas de inyección", m.alertas_inyeccion || 0));
  detalle.appendChild(fila("Devoluciones", m.devoluciones || 0));
  detalle.appendChild(fila("Calificación media", m.calificacion_media));
  detalle.appendChild(fila("Tokens", m.tokens || 0));
  const ev = datos.evals[r.agente];
  if (ev) detalle.appendChild(fila("Última eval", ev.pasan + "/" + ev.total + " (" + ev.porcentaje + "%) " + ev.fecha));
  detalle.appendChild(el("h2", "Su actividad reciente", "margin-top:14px"));
  const propios = datos.eventos.filter(e => e.agente === r.agente).slice(-15).reverse();
  if (!propios.length) detalle.appendChild(el("p", "Sin actividad registrada.", "color:var(--suave)"));
  propios.forEach(e => detalle.appendChild(lineaEvento(e)));
}

function pintarPaneles() {
  document.getElementById("proyecto").textContent = datos.proyecto;
  document.getElementById("pausa").classList.toggle("activa", !!datos.pausa);
  const estados = Object.values(datos.estado);
  document.getElementById("m-trabajando").textContent = estados.filter(s => s.estado === "trabajando").length;
  const esperandoAgentes = estados.filter(s => s.estado === "espera").length;
  document.getElementById("m-esperan").textContent = datos.esperan.length + esperandoAgentes;
  document.getElementById("m-abiertos").textContent = Object.values(datos.departamentos).reduce((a, c) => a + (c.abiertos || 0), 0);
  document.getElementById("m-alertas").textContent = datos.alertas.length;
  document.getElementById("m-tokens").textContent = Number(datos.tokens || 0).toLocaleString("es") + (datos.costo !== null && datos.costo !== undefined ? " · $" + datos.costo : "");

  const esperan = document.getElementById("esperan");
  esperan.replaceChildren();
  if (!datos.esperan.length && !esperandoAgentes) esperan.appendChild(el("p", "Nada espera por ti.", "color:var(--suave)"));
  Object.entries(datos.estado).filter(([, s]) => s.estado === "espera").forEach(([nombre, s]) => esperan.appendChild(fila(nombre, "pide aprobación" + (s.caso ? " · " + s.caso : ""))));
  datos.esperan.forEach(c => esperan.appendChild(fila(c.id, c.estado)));

  const alertas = document.getElementById("alertas");
  alertas.replaceChildren();
  if (!datos.alertas.length) alertas.appendChild(el("p", "Sin alertas.", "color:var(--suave)"));
  datos.alertas.forEach(a => {
    const caja = el("div", null);
    caja.className = "alerta";
    caja.appendChild(el("strong", a.para + " "));
    caja.appendChild(el("code", a.procedimiento));
    caja.appendChild(el("div", a.motivo, "color:var(--suave)"));
    alertas.appendChild(caja);
  });

  const actividad = document.getElementById("actividad");
  actividad.replaceChildren();
  const recientes = datos.eventos.slice(-40).reverse();
  if (!recientes.length) actividad.appendChild(el("p", "Todavía no hay actividad registrada. Aparecerá en cuanto el equipo trabaje.", "color:var(--suave)"));
  recientes.forEach(e => actividad.appendChild(lineaEvento(e)));
  pintarDetalle();
}

async function actualizar() {
  const conexion = document.getElementById("conexion");
  try {
    const respuesta = await fetch("/api/estado", { cache: "no-store" });
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const nuevo = await respuesta.json();
    const primera = !datos;
    datos = nuevo;
    if (primera) ajustarTamano();
    pintarPaneles();
    conexion.textContent = "En vivo";
    conexion.className = "pildora vivo";
  } catch (error) {
    conexion.textContent = "Sin conexión";
    conexion.className = "pildora caido";
  }
}

function zonaEn(evento) {
  const caja = lienzo.getBoundingClientRect();
  const x = evento.clientX - caja.left;
  const y = evento.clientY - caja.top;
  for (let i = zonas.length - 1; i >= 0; i--) {
    const z = zonas[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}

lienzo.addEventListener("mousemove", evento => {
  const z = zonaEn(evento);
  lienzo.style.cursor = z ? "pointer" : "default";
  if (z) mostrarTip(z, evento.clientX, evento.clientY); else tip.style.display = "none";
});
lienzo.addEventListener("mouseleave", () => { tip.style.display = "none"; });
lienzo.addEventListener("click", evento => {
  const z = zonaEn(evento);
  if (!z) return;
  seleccion = z.tipo === "agente" ? { tipo: "agente", agente: z.r.agente } : { tipo: "depto", carpeta: z.d.carpeta };
  pintarDetalle();
});
window.addEventListener("resize", ajustarTamano);

actualizar();
setInterval(actualizar, 2000);
requestAnimationFrame(dibujar);
