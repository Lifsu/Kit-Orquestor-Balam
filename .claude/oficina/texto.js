import { el } from "/util.js";

const EN_LINEA = /(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)|\*\*([^\s*](?:[\s\S]*?[^\s*])?)\*\*|(?<![\w*])\*([^\s*](?:[^*]*[^\s*])?)\*(?![\w*])|\[([^\]\n]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()"'`]+[^\s<>()"'`.,;:!?])/g;
const LISTA = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

function enlace(texto, destino) {
  let direccion = null;
  try { direccion = new URL(destino); } catch { direccion = null; }
  if (!direccion || !["http:", "https:"].includes(direccion.protocol)) return el("code", "", texto === destino ? texto : texto + " (" + destino + ")");
  const nodo = el("a", "", texto);
  nodo.href = direccion.href;
  nodo.target = "_blank";
  nodo.rel = "noopener noreferrer";
  nodo.title = direccion.href;
  return nodo;
}

function enLinea(padre, texto) {
  let ultimo = 0;
  for (const m of texto.matchAll(EN_LINEA)) {
    if (m.index > ultimo) padre.append(texto.slice(ultimo, m.index));
    if (m[1]) padre.append(el("code", "", m[2]));
    else if (m[3]) { const n = el("strong"); enLinea(n, m[3]); padre.append(n); }
    else if (m[4]) { const n = el("em"); enLinea(n, m[4]); padre.append(n); }
    else if (m[5]) padre.append(enlace(m[5], m[6]));
    else padre.append(enlace(m[7], m[7]));
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) padre.append(texto.slice(ultimo));
}

function celdas(linea) {
  return linea.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
}

function tabla(lineas) {
  const caja = el("div", "tabla");
  const t = el("table");
  lineas.filter((_, i) => i !== 1).forEach((linea, i) => {
    const fila = el("tr");
    celdas(linea).forEach(c => { const n = el(i ? "td" : "th"); enLinea(n, c); fila.append(n); });
    t.append(fila);
  });
  caja.append(t);
  return caja;
}

function lista(lineas) {
  const raiz = el("div");
  const pila = [{ sangria: -1, nodo: raiz, ultimo: raiz }];
  for (const linea of lineas) {
    const m = LISTA.exec(linea);
    if (!m) { const destino = pila.at(-1).ultimo; destino.append(" "); enLinea(destino, linea.trim()); continue; }
    const sangria = m[1].length;
    while (pila.length > 1 && pila.at(-1).sangria > sangria) pila.pop();
    if (pila.at(-1).sangria < sangria) {
      const numerada = /\d/.test(m[2]);
      const nodo = el(numerada ? "ol" : "ul");
      if (numerada) nodo.start = parseInt(m[2], 10);
      pila.at(-1).ultimo.append(nodo);
      pila.push({ sangria, nodo, ultimo: nodo });
    }
    const item = el("li");
    enLinea(item, m[3].replace(/^\[ \]\s/, "[pendiente] ").replace(/^\[[xX]\]\s/, "[hecho] "));
    pila.at(-1).nodo.append(item);
    pila.at(-1).ultimo = item;
  }
  return raiz.firstChild;
}

export function pintarTexto(padre, texto) {
  const lineas = String(texto).replace(/\r/g, "").split("\n");
  const nodos = [];
  let i = 0;
  while (i < lineas.length) {
    const linea = lineas[i];
    const cerca = /^\s*(```+|~~~+)/.exec(linea);
    if (cerca) {
      const codigo = [];
      i++;
      while (i < lineas.length && !lineas[i].trim().startsWith(cerca[1])) codigo.push(lineas[i++]);
      i++;
      const pre = el("pre");
      pre.append(el("code", "", codigo.join("\n")));
      nodos.push(pre);
      continue;
    }
    if (!linea.trim()) { i++; continue; }
    const titulo = /^(#{1,6})\s+(.*)$/.exec(linea);
    if (titulo) {
      const nodo = el(titulo[1].length < 3 ? "h3" : "h4");
      enLinea(nodo, titulo[2]);
      nodos.push(nodo);
      i++;
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(linea)) { nodos.push(el("hr")); i++; continue; }
    if (linea.includes("|") && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(lineas[i + 1] || "") && lineas[i + 1].includes("|")) {
      const filas = [];
      while (i < lineas.length && lineas[i].includes("|")) filas.push(lineas[i++]);
      nodos.push(tabla(filas));
      continue;
    }
    if (/^\s*>/.test(linea)) {
      const cita = [];
      while (i < lineas.length && /^\s*>/.test(lineas[i])) cita.push(lineas[i++].replace(/^\s*>\s?/, ""));
      const nodo = el("blockquote");
      enLinea(nodo, cita.join(" "));
      nodos.push(nodo);
      continue;
    }
    if (LISTA.test(linea)) {
      const grupo = [];
      while (i < lineas.length && (LISTA.test(lineas[i]) || (/^\s+\S/.test(lineas[i]) && !/^\s*(```|~~~)/.test(lineas[i])))) grupo.push(lineas[i++]);
      nodos.push(lista(grupo));
      continue;
    }
    const parrafo = [];
    do parrafo.push(lineas[i++]); while (i < lineas.length && lineas[i].trim() && !/^\s*(```|~~~|#{1,6}\s|>)/.test(lineas[i]) && !LISTA.test(lineas[i]));
    const nodo = el("p");
    enLinea(nodo, parrafo.join("\n"));
    nodos.push(nodo);
  }
  padre.replaceChildren(...nodos);
}
