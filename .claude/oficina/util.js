export function el(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined && texto !== null) nodo.textContent = String(texto);
  return nodo;
}

export function boton(clase, texto, alPulsar) {
  const nodo = el("button", clase, texto);
  nodo.type = "button";
  nodo.addEventListener("click", alPulsar);
  return nodo;
}

export function hace(iso) {
  const ms = Date.now() - new Date(iso || "").getTime();
  if (isNaN(ms)) return "";
  const m = Math.round(ms / 60000);
  if (m < 1) return "hace segundos";
  if (m < 60) return "hace " + m + " min";
  const h = Math.round(m / 60);
  if (h < 48) return "hace " + h + " h";
  return "hace " + Math.round(h / 24) + " días";
}

export function hash(texto) {
  let h = 0;
  for (const c of String(texto)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
