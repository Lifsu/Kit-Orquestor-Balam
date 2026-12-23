import { aclarar, alfa, azar, follaje, hash, mezclar, oscurecer, rampa, rect, rgb, sombra } from "/arte.js";

export const MEDIDAS = { capa: 5, muro: 42, celdaAncho: 64, celdaAlto: 62, margen: 15, pretil: 9, pasillo: 28, galeria: 22 };

const TINTA = "#231a33";
const CAPA = ["#2e2440", "#4a3b5c", "#6a587c"];
const MADERA = rampa("#a8693f");
const MADERA_CLARA = rampa("#d3a06a");
const METAL = rampa("#8d95ad");
const HOJA = "#4f9d57";

const HORAS = [
  { h: 0, alto: "#141a3f", bajo: "#2f3a73", ambiente: "#6d72ad", luz: "#8fa4ff", fuerza: 0.16, noche: 1 },
  { h: 5.3, alto: "#1b2250", bajo: "#4a4a86", ambiente: "#7a7cb4", luz: "#8fa4ff", fuerza: 0.14, noche: 1 },
  { h: 6.8, alto: "#6d83c4", bajo: "#ffc49c", ambiente: "#e2c4cc", luz: "#ffc58f", fuerza: 0.3, noche: 0.35 },
  { h: 8.5, alto: "#62b4ee", bajo: "#d4f0fb", ambiente: "#fffaf2", luz: "#fff0c0", fuerza: 0.42, noche: 0 },
  { h: 16.3, alto: "#5aabe8", bajo: "#d9f0f6", ambiente: "#fff8ec", luz: "#fff0c0", fuerza: 0.42, noche: 0 },
  { h: 18.2, alto: "#7a5fae", bajo: "#ff9d5c", ambiente: "#f3bd9c", luz: "#ff9a4a", fuerza: 0.5, noche: 0.35 },
  { h: 19.6, alto: "#2c2a66", bajo: "#b25a86", ambiente: "#9184b8", luz: "#b48cff", fuerza: 0.16, noche: 0.85 },
  { h: 20.8, alto: "#141a3f", bajo: "#2f3a73", ambiente: "#6d72ad", luz: "#8fa4ff", fuerza: 0.16, noche: 1 },
  { h: 24, alto: "#141a3f", bajo: "#2f3a73", ambiente: "#6d72ad", luz: "#8fa4ff", fuerza: 0.16, noche: 1 }
];

export function cieloA(hora) {
  let i = 0;
  while (i < HORAS.length - 2 && hora >= HORAS[i + 1].h) i++;
  const a = HORAS[i];
  const b = HORAS[i + 1];
  const parte = Math.max(0, Math.min(1, (hora - a.h) / (b.h - a.h)));
  return {
    hora,
    alto: mezclar(a.alto, b.alto, parte), bajo: mezclar(a.bajo, b.bajo, parte), ambiente: mezclar(a.ambiente, b.ambiente, parte),
    luz: mezclar(a.luz, b.luz, parte), fuerza: a.fuerza + (b.fuerza - a.fuerza) * parte, noche: a.noche + (b.noche - a.noche) * parte
  };
}

function caja(g, x, y, w, h, tonos, relleno = 3) {
  rect(g, x, y, w, h, tonos[0]);
  rect(g, x + 1, y + 1, w - 2, h - 2, tonos[relleno]);
  rect(g, x + 1, y + 1, w - 2, 1, tonos[Math.min(5, relleno + 1)]);
  rect(g, x + 1, y + h - 2, w - 2, 1, tonos[Math.max(0, relleno - 1)]);
}

function maceta(g, x, y, w, h, color) {
  const t = rampa(color);
  rect(g, x, y, w, 3, t[0]);
  rect(g, x + 1, y + 1, w - 2, 1, t[4]);
  rect(g, x + 1, y + 3, w - 2, h - 3, t[0]);
  rect(g, x + 2, y + 3, w - 4, h - 4, t[3]);
  rect(g, x + 2, y + 3, 2, h - 4, t[4]);
  rect(g, x + w - 4, y + 3, 2, h - 4, t[2]);
}

function linea(g, x0, y0, x1, y1, color) {
  const pasos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= pasos; i++) rect(g, x0 + ((x1 - x0) * i) / pasos, y0 + ((y1 - y0) * i) / pasos, 1, 1, color);
}

function disco(g, cx, cy, r, color) {
  g.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const medio = Math.round(Math.sqrt(Math.max(0, (r + 0.4) * (r + 0.4) - y * y)));
    g.fillRect(Math.round(cx - medio), Math.round(cy + y), medio * 2 + 1, 1);
  }
}

function pintarCielo(g, x, y, w, h, cielo, conAstro) {
  for (let j = 0; j < h; j++) {
    const nivel = Math.round((j / h) * 6) / 6;
    rect(g, x, y + j, w, 1, mezclar(cielo.alto, cielo.bajo, nivel));
  }
  if (cielo.noche > 0.6) {
    for (let i = 0; i < (w * h) / 42; i++) {
      const d = hash("estrella" + x + i);
      rect(g, x + (d % w), y + ((d >>> 8) % Math.max(1, h - 10)), 1, 1, d % 3 ? "#cdd8ff" : "#fff6d0");
    }
  } else {
    for (let i = 0; i < Math.ceil(w / 26); i++) {
      const d = hash("nube" + x + i);
      const nx = x + (d % Math.max(1, w - 9));
      const ny = y + 3 + ((d >>> 7) % 6);
      const tono = mezclar("#ffffff", cielo.bajo, 0.25);
      rect(g, nx, ny + 1, 9, 2, tono);
      rect(g, nx + 2, ny, 4, 1, tono);
    }
  }
  if (conAstro) {
    if (cielo.noche > 0.6) {
      disco(g, x + w - 9, y + 7, 4, "#fff3cf");
      disco(g, x + w - 7, y + 6, 3, cielo.alto);
    } else disco(g, x + w - 10, y + (cielo.noche > 0.1 ? 15 : 7), 4, cielo.noche > 0.1 ? "#ffe08a" : "#fff7cf");
  }
  const fondo = mezclar(mezclar("#7f9cc0", cielo.bajo, 0.35), "#1b1f45", cielo.noche * 0.75);
  const frente = mezclar(mezclar("#5e7f8e", cielo.bajo, 0.15), "#12142f", cielo.noche * 0.8);
  for (let i = 0; i < w; i++) {
    const a = hash("torre" + Math.floor((x + i) / 7)) % 9;
    const b = hash("casa" + Math.floor((x + i + 3) / 5)) % 5;
    rect(g, x + i, y + h - 6 - a, 1, 6 + a, fondo);
    rect(g, x + i, y + h - 2 - b, 1, 2 + b, frente);
    if (cielo.noche > 0.3 && (x + i) % 3 === 0 && hash("foco" + (x + i)) % 3) rect(g, x + i, y + h - 4 - (hash("piso" + (x + i)) % (3 + a)), 1, 1, "#ffd98a");
  }
}

function ventana(e, x, w, opciones = {}) {
  const { g, y } = e;
  const alto = opciones.alto || 26;
  const top = y + (opciones.arriba || 9);
  const marco = rampa(opciones.marco || "#efe0c6");
  rect(g, x, top, w, alto, marco[0]);
  rect(g, x + 1, top + 1, w - 2, alto - 2, marco[4]);
  rect(g, x + 1, top + alto - 2, w - 2, 1, marco[2]);
  pintarCielo(g, x + 3, top + 3, w - 6, alto - 6, e.cielo, opciones.astro);
  const hojas = Math.max(1, Math.round((w - 6) / (opciones.hoja || 16)));
  for (let i = 1; i < hojas; i++) {
    const mx = x + 3 + Math.round(((w - 6) * i) / hojas);
    rect(g, mx - 1, top + 2, 2, alto - 4, marco[4]);
    rect(g, mx + 1, top + 3, 1, alto - 6, alfa(TINTA, 0.25));
  }
  if (opciones.travesano !== false) rect(g, x + 2, top + Math.round(alto * 0.42), w - 4, 1, marco[4]);
  g.fillStyle = "rgba(255,255,255,0.28)";
  for (let i = 0; i < alto - 8; i++) {
    g.fillRect(x + 6 + Math.round((alto - 8 - i) * 0.6), top + 4 + i, 2, 1);
    if (w > 24) g.fillRect(x + 12 + Math.round((alto - 8 - i) * 0.6), top + 4 + i, 1, 1);
  }
  rect(g, x - 1, top + alto, w + 2, 2, marco[5]);
  rect(g, x - 1, top + alto + 2, w + 2, 1, marco[1]);
  e.ventanas.push({ x: x + 3, w: w - 6 });
}

function librero(e, x, w, alto = 38, tono = MADERA) {
  const { g, b } = e;
  const top = b + 3 - alto;
  sombra(g, x + w / 2, b + 4, w / 2 + 1, 2, 0.25);
  rect(g, x, top, w, alto, tono[0]);
  rect(g, x + 1, top + 1, w - 2, alto - 2, tono[3]);
  rect(g, x + 1, top + 1, w - 2, 1, tono[5]);
  const dado = azar(hash("libros" + x + w + e.semilla));
  const tintas = [e.color, "#d9694a", "#3f7fb8", "#e0b04a", "#5c9a5a", "#efe3cc", "#7b5aa8", "#b34a5c"];
  const filas = Math.floor((alto - 3) / 9);
  for (let f = 0; f < filas; f++) {
    const fy = top + 3 + f * 9;
    rect(g, x + 2, fy, w - 4, 7, tono[0]);
    rect(g, x + 2, fy + 7, w - 4, 1, tono[4]);
    let bx = x + 2;
    while (bx < x + w - 4) {
      const ancho = 1 + Math.floor(dado() * 2.6);
      if (dado() < 0.1) {
        bx += 3;
        continue;
      }
      const h = 4 + Math.floor(dado() * 3);
      const c = tintas[Math.floor(dado() * tintas.length)];
      const real = Math.min(ancho, x + w - 2 - bx);
      rect(g, bx, fy + 7 - h, real, h, c);
      if (real > 1) rect(g, bx + real - 1, fy + 7 - h, 1, h, oscurecer(c, 0.35));
      if (dado() < 0.4) rect(g, bx, fy + 8 - h + 1, real, 1, aclarar(c, 0.55));
      bx += ancho;
    }
  }
}

function cuadro(e, x, w, h, pintar, marco = MADERA) {
  const { g, y } = e;
  const top = y + 10;
  rect(g, x + 1, top + 1, w, h, alfa(TINTA, 0.25));
  rect(g, x, top, w, h, marco[0]);
  rect(g, x + 1, top + 1, w - 2, h - 2, marco[4]);
  pintar(g, x + 2, top + 2, w - 4, h - 4);
}

function retratoChispa(e, x) {
  cuadro(e, x, 20, 20, (g, a, b, w, h) => {
    rect(g, a, b, w, h, "#f3dcc2");
    const cx = a + 7;
    const cy = b + 7;
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) linea(g, cx - dx * 5, cy - dy * 5, cx + 1 + dx * 5, cy + 1 + dy * 5, "#d96b43");
    rect(g, cx - 1, cy - 1, 4, 4, "#d96b43");
    rect(g, cx, cy, 2, 2, "#fff0c4");
  }, rampa("#d8a441"));
}

function relojPared(e, x) {
  const { g, y } = e;
  disco(g, x + 7, y + 18, 7, TINTA);
  disco(g, x + 7, y + 18, 6, e.oscuro);
  disco(g, x + 7, y + 18, 5, "#fffaf0");
  const giro = (valor, largo, color) => linea(g, x + 7, y + 18, x + 7 + Math.sin(valor) * largo, y + 18 - Math.cos(valor) * largo, color);
  giro((e.cielo.hora / 12) * Math.PI * 2, 3, TINTA);
  giro((e.cielo.hora % 1) * Math.PI * 2, 4, "#d9473f");
}

function plantaPiso(e, x, alto = 30, color = HOJA) {
  const { g, b } = e;
  sombra(g, x + 8, b + 5, 8, 2, 0.28);
  maceta(g, x + 3, b - 4, 11, 9, "#d98a5a");
  const t = rampa(color);
  for (const [dx, dy, largo] of [[-6, -14, 9], [6, -13, 9], [-3, -21, 10], [4, -22, 10], [0, -26, 9], [-7, -7, 7], [7, -6, 7]]) {
    const escala = alto / 30;
    const px = x + 8 + dx;
    const py = b - 4 + dy * escala;
    linea(g, x + 8, b - 5, px, py + 2, t[1]);
    for (let i = 0; i < largo; i++) {
      const medio = Math.round(Math.sin((i / largo) * Math.PI) * 2.4);
      rect(g, px - medio + (dx * i) / 14, py - largo / 2 + i, medio * 2 + 1, 1, t[dx < 0 ? 4 : 3]);
      rect(g, px + (dx * i) / 14, py - largo / 2 + i, 1, 1, t[2]);
    }
  }
}

function cafetera(e, x) {
  const { g, b } = e;
  sombra(g, x + 17, b + 9, 18, 2, 0.28);
  caja(g, x, b - 8, 34, 17, MADERA, 3);
  rect(g, x + 1, b - 8, 32, 4, "#f0e2cc");
  rect(g, x + 1, b - 8, 32, 1, "#fffaf0");
  rect(g, x + 16, b - 3, 1, 10, MADERA[1]);
  rect(g, x + 13, b + 1, 2, 1, "#ffd257");
  rect(g, x + 19, b + 1, 2, 1, "#ffd257");
  rect(g, x + 3, b - 26, 16, 20, TINTA);
  rect(g, x + 4, b - 25, 14, 18, "#c9473f");
  rect(g, x + 4, b - 25, 14, 2, "#ff8f74");
  rect(g, x + 15, b - 23, 3, 16, "#8f2b38");
  rect(g, x + 6, b - 21, 9, 4, "#2b2438");
  rect(g, x + 7, b - 20, 2, 1, "#7df0b0");
  rect(g, x + 6, b - 16, 9, 8, "#3a2030");
  rect(g, x + 9, b - 16, 3, 2, "#cdd3df");
  rect(g, x + 8, b - 12, 5, 4, "#fffaf0");
  rect(g, x + 13, b - 11, 1, 2, "#fffaf0");
  for (const [dx, c] of [[21, "#f58a42"], [26, "#3f8ae0"]]) {
    rect(g, x + dx, b - 12, 5, 6, TINTA);
    rect(g, x + dx + 1, b - 11, 3, 4, c);
    rect(g, x + dx + 1, b - 11, 3, 1, "#fffaf0");
  }
  vapor(e, x + 10, b - 26);
}

function vapor(e, x, y) {
  e.anim.push((g, t) => {
    for (let i = 0; i < 5; i++) {
      const vida = ((t + i * 560) % 2800) / 2800;
      const talla = vida < 0.4 ? 2 : 3;
      g.fillStyle = "rgba(255,255,255," + (0.62 * (1 - vida)).toFixed(2) + ")";
      g.fillRect(Math.round(x + Math.sin(vida * 7 + i) * 2.6), Math.round(y - vida * 17), talla, talla - 1);
    }
  });
}

function plano(e, x, w = 32) {
  const { g, y } = e;
  const top = y + 10;
  rect(g, x + 1, top + 1, w, 25, alfa(TINTA, 0.25));
  rect(g, x, top, w, 25, "#1f4f8f");
  rect(g, x + 1, top + 1, w - 2, 23, "#2f6fc0");
  for (let i = 4; i < w - 1; i += 4) rect(g, x + i, top + 1, 1, 23, "#3d7ecf");
  for (let j = 4; j < 23; j += 4) rect(g, x + 1, top + j, w - 2, 1, "#3d7ecf");
  const c = "#eaf5ff";
  rect(g, x + 5, top + 11, 14, 1, c);
  rect(g, x + 5, top + 11, 1, 9, c);
  rect(g, x + 18, top + 11, 1, 9, c);
  rect(g, x + 5, top + 19, 14, 1, c);
  linea(g, x + 4, top + 11, x + 12, top + 4, c);
  linea(g, x + 12, top + 4, x + 20, top + 11, c);
  rect(g, x + 10, top + 14, 4, 6, c);
  rect(g, x + 11, top + 15, 2, 4, "#2f6fc0");
  rect(g, x + w - 9, top + 6, 6, 1, c);
  rect(g, x + w - 9, top + 9, 4, 1, c);
  rect(g, x + w - 9, top + 17, 6, 5, c);
  rect(g, x, top - 1, 4, 3, "#ffd257");
  rect(g, x + w - 4, top - 1, 4, 3, "#ffd257");
}

function mapaMural(e, x, w = 46) {
  cuadro(e, x, w, 26, (g, a, b, an, al) => {
    rect(g, a, b, an, al, "#8fcbe6");
    for (let j = 0; j < al; j += 5) rect(g, a, b + j, an, 1, "#a6d8ee");
    const dado = azar(77);
    for (const [px, py, rx, ry, c] of [[0.2, 0.35, 0.16, 0.28, "#e3c878"], [0.28, 0.75, 0.09, 0.22, "#9cc66a"], [0.55, 0.3, 0.13, 0.2, "#d9a56a"], [0.56, 0.68, 0.1, 0.24, "#e3c878"], [0.8, 0.38, 0.15, 0.24, "#9cc66a"], [0.88, 0.8, 0.08, 0.1, "#d9a56a"]]) {
      for (let j = -Math.ceil(ry * al); j <= ry * al; j++) {
        const medio = Math.max(0, Math.round(rx * an * Math.sqrt(Math.max(0, 1 - (j / (ry * al)) ** 2)) + (dado() - 0.5) * 3));
        const izq = Math.max(a, Math.round(a + px * an - medio));
        const der = Math.min(a + an, Math.round(a + px * an + medio));
        const yy = Math.round(b + py * al + j);
        if (yy >= b && yy < b + al) rect(g, izq, yy, der - izq, 1, c);
      }
    }
    const puntos = [[0.2, 0.4], [0.5, 0.32], [0.62, 0.62], [0.82, 0.36]];
    puntos.forEach(([px, py], i) => {
      if (i) linea(g, a + puntos[i - 1][0] * an, b + puntos[i - 1][1] * al, a + px * an, b + py * al, "#c43c45");
    });
    puntos.forEach(([px, py]) => {
      rect(g, a + px * an - 1, b + py * al - 2, 3, 3, "#ea4f45");
      rect(g, a + px * an, b + py * al - 2, 1, 1, "#ffd6cc");
    });
  });
}

function rollosPlanos(e, x) {
  const { g, b } = e;
  sombra(g, x + 10, b + 4, 11, 2, 0.25);
  caja(g, x, b - 12, 20, 16, MADERA_CLARA, 3);
  rect(g, x + 2, b - 12, 16, 3, MADERA[1]);
  for (const [dx, h, c] of [[2, 14, "#fffaf0"], [6, 19, "#a5d0f5"], [10, 16, "#f8e6bd"], [14, 21, "#fffaf0"]]) {
    rect(g, x + dx, b - 11 - h, 4, h, TINTA);
    rect(g, x + dx + 1, b - 10 - h, 2, h - 1, c);
    rect(g, x + dx + 1, b - 10 - h, 2, 1, "#8d93a8");
  }
}

function pizarron(e, x, w = 50) {
  const { g, y } = e;
  const top = y + 9;
  rect(g, x + 1, top + 1, w, 27, alfa(TINTA, 0.25));
  rect(g, x, top, w, 27, METAL[1]);
  rect(g, x + 1, top + 1, w - 2, 25, METAL[5]);
  rect(g, x + 2, top + 2, w - 4, 22, "#fbfdff");
  const nodo = (nx, ny, c) => {
    rect(g, x + nx, top + ny, 9, 6, c);
    rect(g, x + nx + 1, top + ny + 1, 7, 4, "#ffffff");
    rect(g, x + nx + 2, top + ny + 2, 4, 1, c);
  };
  nodo(4, 5, "#3f8ae0");
  nodo(18, 5, "#ea4f45");
  nodo(18, 15, "#2f8043");
  rect(g, x + 13, top + 8, 5, 1, TINTA);
  rect(g, x + 22, top + 11, 1, 4, TINTA);
  if (w > 40) {
    for (let i = 0; i < 4; i++) rect(g, x + 32, top + 6 + i * 4, 6 + (hash("n" + i) % (w - 42)), 1, ["#3f8ae0", "#4d5268", "#ea4f45", "#4d5268"][i]);
    rect(g, x + w - 9, top + 15, 6, 6, "#ffd257");
    rect(g, x + w - 9, top + 20, 6, 1, "#d8902a");
  }
  rect(g, x + 6, top + 25, w - 12, 3, METAL[2]);
  rect(g, x + 9, top + 24, 5, 1, "#ea4f45");
  rect(g, x + 16, top + 24, 5, 1, "#3f8ae0");
}

function servidores(e, x, w = 18) {
  const { g, b } = e;
  const top = b - 34;
  sombra(g, x + w / 2, b + 5, w / 2 + 1, 2, 0.35);
  rect(g, x, top, w, 39, "#191428");
  rect(g, x + 1, top + 1, w - 2, 37, "#3c3a57");
  rect(g, x + 1, top + 1, w - 2, 2, "#625f86");
  const luces = [];
  for (let i = 0; i < 6; i++) {
    const fy = top + 5 + i * 5;
    rect(g, x + 2, fy, w - 4, 4, "#211d33");
    rect(g, x + 2, fy, w - 4, 1, "#524e74");
    for (let j = 0; j < 3; j++) rect(g, x + w - 8 + j * 2, fy + 2, 1, 1, "#4a4668");
    luces.push([x + 4, fy + 2], [x + 6, fy + 2], [x + 8, fy + 2]);
  }
  rect(g, x + 2, b + 3, 3, 2, "#191428");
  rect(g, x + w - 5, b + 3, 3, 2, "#191428");
  e.brillos.push({ x: x + w / 2, y: top + 18, r: 20, color: "#3fa8ff", fuerza: 0.26 });
  e.anim.push((gg, t, apagado) => {
    luces.forEach(([lx, ly], i) => {
      const d = hash("led" + i + x + Math.floor(t / (180 + (i % 5) * 70)));
      if (!apagado && d % 5 < 3) rect(gg, lx, ly, 1, 1, i % 3 === 0 ? "#6fffb0" : i % 3 === 1 ? "#5fc4ff" : d % 11 === 0 ? "#ff7a5a" : "#ffd257");
    });
  }, true);
}

function monitorMural(e, x, w = 36) {
  const { g, y } = e;
  const top = y + 9;
  rect(g, x, top, w, 24, "#191428");
  rect(g, x + 1, top + 1, w - 2, 1, "#625f86");
  rect(g, x + 2, top + 2, w - 4, 19, "#102338");
  e.brillos.push({ x: x + w / 2, y: top + 12, r: 26, color: "#38d6c4", fuerza: 0.22 });
  e.anim.push((gg, t, apagado) => {
    if (apagado) return;
    for (let i = 0; i < 4; i++) {
      const valor = 4 + Math.round((Math.sin(t / 900 + i * 1.7) + 1) * 4);
      rect(gg, x + 4 + i * 3, top + 19 - valor, 2, valor, ["#7df0c4", "#5fc4ff", "#ffd257", "#ff8a7a"][i]);
    }
    for (let i = 0; i < w - 22; i++) {
      const v = Math.sin((i + Math.floor(t / 130)) * 0.5) * 3 + Math.sin((i + Math.floor(t / 130)) * 0.17) * 3;
      rect(gg, x + 18 + i, top + 11 + v, 1, 2, "#7df0c4");
    }
  }, true);
}

function neonCodigo(e, x) {
  const { g, y } = e;
  const top = y + 13;
  const trazos = [[4, 0, 0, 5], [0, 5, 4, 10], [12, 0, 8, 10], [16, 0, 20, 5], [20, 5, 16, 10]];
  for (const [a, b, c, d] of trazos) linea(g, x + a + 1, top + b + 1, x + c + 1, top + d + 1, alfa(TINTA, 0.35));
  e.brillos.push({ x: x + 10, y: top + 5, r: 22, color: "#ff5fa8", fuerza: 0.4 });
  e.anim.push((gg, t, apagado) => {
    const falla = Math.floor(t / 90) % 61 === 0;
    const c = apagado || falla ? "#7a4a68" : "#ff9ccc";
    for (const [a, b, d, f] of trazos) {
      linea(gg, x + a, top + b, x + d, top + f, c);
      linea(gg, x + a + 1, top + b, x + d + 1, top + f, apagado || falla ? c : "#ffe3f0");
    }
  }, true);
}

function repisaFrascos(e, x, w = 40) {
  const { g, y } = e;
  const colores = ["#e65fb0", "#5fd0e6", "#ffc53d", "#8f6fe6", "#7be05a", "#ff7a4a"];
  let n = 0;
  for (const fila of [23, 37]) {
    rect(g, x, y + fila, w, 2, MADERA_CLARA[4]);
    rect(g, x, y + fila + 2, w, 1, MADERA[1]);
    for (let bx = x + 2; bx < x + w - 6; bx += 9) {
      const c = colores[(n + e.semilla) % colores.length];
      const redondo = n % 2;
      const by = y + fila;
      rect(g, bx + 2, by - 10, 3, 4, "#dff1f5");
      rect(g, bx + 1, by - 11, 5, 1, "#8fa6b5");
      rect(g, bx + (redondo ? 0 : 1), by - 6, redondo ? 7 : 5, 6, "#eafaff");
      rect(g, bx + (redondo ? 0 : 1), by - 4, redondo ? 7 : 5, 4, c);
      rect(g, bx + (redondo ? 1 : 2), by - 5, 1, 4, "#ffffff");
      rect(g, bx + (redondo ? 5 : 4), by - 3, 1, 3, oscurecer(c, 0.3));
      const fase = n * 370;
      e.anim.push((gg, t) => {
        const vida = ((t + fase) % 1500) / 1500;
        rect(gg, bx + 3 + (vida > 0.5 ? 1 : 0), by - 1 - vida * 8, 1, 1, vida < 0.5 ? "#ffffff" : c);
      });
      n++;
    }
  }
}

function corcho(e, x, w = 42) {
  cuadro(e, x, w, 27, (g, a, b, an, al) => {
    rect(g, a, b, an, al, "#c98f58");
    const dado = azar(hash("corcho" + x));
    for (let i = 0; i < an * 2; i++) rect(g, a + dado() * an, b + dado() * al, 1, 1, i % 2 ? "#b27a45" : "#dba770");
    const fotos = [[3, 2, "#fffaf0"], [17, 1, "#ffe08a"], [30, 4, "#fffaf0"], [8, 13, "#cfe8ff"], [23, 13, "#fffaf0"]].filter(f => f[0] + 8 < an);
    const clavos = [];
    fotos.forEach(([fx, fy, c], i) => {
      rect(g, a + fx + 1, b + fy + 1, 8, 8, alfa(TINTA, 0.3));
      rect(g, a + fx, b + fy, 8, 8, c);
      if (i % 2 === 0) {
        rect(g, a + fx + 2, b + fy + 2, 4, 4, "#5a7a4a");
        rect(g, a + fx + 3, b + fy + 3, 2, 2, "#231a33");
      } else {
        rect(g, a + fx + 1, b + fy + 3, 5, 1, "#8a7a6a");
        rect(g, a + fx + 1, b + fy + 5, 4, 1, "#8a7a6a");
      }
      clavos.push([a + fx + 4, b + fy]);
    });
    clavos.forEach((c, i) => {
      if (i) linea(g, clavos[i - 1][0], clavos[i - 1][1], c[0], c[1], "#e0303c");
    });
    if (clavos.length > 3) linea(g, clavos[0][0], clavos[0][1], clavos[3][0], clavos[3][1], "#e0303c");
    clavos.forEach(c => rect(g, c[0] - 1, c[1] - 1, 2, 2, "#ff5a4a"));
  });
}

function terrario(e, x) {
  const { g, b } = e;
  sombra(g, x + 13, b + 6, 14, 2, 0.28);
  caja(g, x, b - 9, 27, 14, METAL, 4);
  rect(g, x + 1, b - 29, 25, 21, TINTA);
  rect(g, x + 2, b - 28, 23, 19, "#bfeee0");
  rect(g, x + 2, b - 28, 23, 2, "#5b6280");
  rect(g, x + 2, b - 13, 23, 4, "#8a5a38");
  follaje(g, x + 8, b - 17, 5, 5, "#57a548", 3);
  follaje(g, x + 19, b - 15, 4, 4, "#3f8f4a", 5);
  rect(g, x + 4, b - 25, 1, 9, "#ffffff");
  e.anim.push((gg, t) => {
    const p = Math.abs(((t / 170) % 30) - 15);
    const bx = x + 5 + p;
    rect(gg, bx, b - 14, 4, 3, "#c2352f");
    rect(gg, bx + 1, b - 14, 1, 1, "#ffb0a0");
    rect(gg, bx + ((t / 170) % 30 > 15 ? 4 : -1), b - 13, 1, 2, "#231a33");
    if (Math.floor(t / 120) % 2) rect(gg, bx, b - 11, 1, 1, "#231a33");
    else rect(gg, bx + 3, b - 11, 1, 1, "#231a33");
  });
}

function balanza(e, x) {
  const { g, y } = e;
  const oro = rampa("#e0b040");
  disco(g, x + 13, y + 21, 13, oscurecer(e.oscuro, 0.35));
  disco(g, x + 13, y + 21, 12, oro[2]);
  disco(g, x + 13, y + 21, 11, e.oscuro);
  rect(g, x + 12, y + 13, 3, 16, oro[4]);
  rect(g, x + 14, y + 13, 1, 16, oro[2]);
  rect(g, x + 8, y + 28, 11, 2, oro[4]);
  rect(g, x + 5, y + 14, 17, 2, oro[5]);
  for (const lado of [5, 21]) {
    linea(g, x + lado, y + 15, x + lado - 2, y + 21, oro[3]);
    linea(g, x + lado, y + 15, x + lado + 2, y + 21, oro[3]);
    rect(g, x + lado - 3, y + 21, 7, 1, oro[5]);
    rect(g, x + lado - 2, y + 22, 5, 1, oro[3]);
  }
}

function columna(e, x) {
  const { g, y, b } = e;
  const t = rampa("#e4dccf");
  sombra(g, x + 6, b + 4, 8, 2, 0.25);
  rect(g, x - 1, y + 2, 14, 5, t[0]);
  rect(g, x, y + 3, 12, 3, t[5]);
  rect(g, x + 1, y + 7, 10, 34, t[1]);
  for (let i = 0; i < 4; i++) rect(g, x + 2 + i * 2, y + 7, 1, 34, t[[5, 4, 3, 2][i]]);
  rect(g, x - 1, b - 2, 14, 6, t[0]);
  rect(g, x, b - 1, 12, 4, t[4]);
}

function grafica(e, x, w = 40) {
  cuadro(e, x, w, 26, (g, a, b, an, al) => {
    rect(g, a, b, an, al, "#fffaf0");
    for (let j = 4; j < al; j += 5) rect(g, a, b + j, an, 1, "#f0dfe2");
    rect(g, a + 2, b + 2, 1, al - 4, "#7a6a7c");
    rect(g, a + 2, b + al - 3, an - 4, 1, "#7a6a7c");
    const barras = Math.floor((an - 8) / 5);
    for (let i = 0; i < barras; i++) {
      const alto = 3 + Math.round((i / barras) * (al - 11));
      rect(g, a + 5 + i * 5, b + al - 3 - alto, 3, alto, i % 2 ? mezclar(e.color, "#ffffff", 0.45) : mezclar(e.color, "#ffffff", 0.2));
    }
    const puntos = Array.from({ length: barras }, (_, i) => [a + 6 + i * 5, b + al - 8 - (i / barras) * (al - 12) + (i % 2 ? 1 : -1)]);
    e.anim.push((gg, t) => {
      const visibles = Math.min(barras, ((t / 420) % (barras + 7)) + 1);
      for (let i = 1; i < visibles; i++) linea(gg, puntos[i - 1][0], puntos[i - 1][1], puntos[i][0], puntos[i][1], "#2f8043");
      const fin = puntos[Math.min(barras - 1, Math.floor(visibles) - 1)];
      if (fin) rect(gg, fin[0] - 1, fin[1] - 1, 3, 3, "#4fb85a");
    });
  });
}

function repisaPlantas(e, x, w = 40) {
  const { g, y } = e;
  let n = 0;
  for (const fila of [22, 38]) {
    rect(g, x, y + fila, w, 2, MADERA_CLARA[4]);
    rect(g, x, y + fila + 2, w, 1, MADERA[1]);
    for (let bx = x + 2; bx < x + w - 7; bx += 10) {
      const etapa = n % 4;
      maceta(g, bx, y + fila - 6, 8, 6, ["#e0835a", "#f2efe6", "#d4537e", "#6fa8c8"][n % 4]);
      const cx = bx + 4;
      const cy = y + fila - 6;
      const verde = rampa(["#5fae52", "#3f9a5f", "#7fbf4a", "#4f9d57"][n % 4]);
      if (etapa === 0) {
        rect(g, cx, cy - 3, 1, 3, verde[2]);
        rect(g, cx - 2, cy - 4, 2, 1, verde[4]);
        rect(g, cx + 1, cy - 4, 2, 1, verde[3]);
      } else if (etapa === 1) follaje(g, cx, cy - 2, 4, 3, verde[3], n + 9);
      else if (etapa === 2) {
        follaje(g, cx, cy - 3, 4, 4, verde[3], n + 9);
        for (const [dx, dy] of [[-2, -5], [2, -3], [0, -2]]) rect(g, cx + dx, cy + dy, 2, 2, "#ff8fb4");
      } else {
        for (const dx of [-3, 0, 3]) {
          linea(g, cx, cy, cx + dx, cy - 6 + Math.abs(dx) / 2, verde[2]);
          rect(g, cx + dx, cy - 7 + Math.abs(dx) / 2, 1, 5, verde[4]);
        }
      }
      n++;
    }
  }
}

function tablero(e, x) {
  const { g, y } = e;
  const top = y + 10;
  rect(g, x + 1, top + 1, 30, 26, alfa(TINTA, 0.25));
  rect(g, x, top, 30, 26, MADERA[1]);
  rect(g, x + 1, top + 1, 28, 24, "#e9c795");
  for (let i = 3; i < 28; i += 4) for (let j = 3; j < 24; j += 4) rect(g, x + i, top + j, 1, 1, "#c79a62");
  rect(g, x + 5, top + 4, 2, 9, "#b5713f");
  rect(g, x + 3, top + 3, 6, 3, "#5b6280");
  rect(g, x + 13, top + 4, 3, 5, "#ea4f45");
  rect(g, x + 14, top + 9, 1, 8, "#8d93a8");
  rect(g, x + 21, top + 4, 2, 12, "#8d93a8");
  rect(g, x + 20, top + 3, 1, 3, "#8d93a8");
  rect(g, x + 23, top + 3, 1, 3, "#8d93a8");
  rect(g, x + 4, top + 18, 8, 4, "#3f8ae0");
  rect(g, x + 4, top + 18, 8, 1, "#a5dcf7");
  rect(g, x + 17, top + 19, 9, 3, "#ffd257");
  for (let i = 0; i < 9; i += 2) rect(g, x + 17 + i, top + 19, 1, 1, TINTA);
}

function camaras(e, x, columnas = 3) {
  const { g, y } = e;
  const w = columnas * 16 + 3;
  rect(g, x, y + 8, w, 29, "#15111f");
  rect(g, x + 1, y + 9, w - 2, 1, "#57526f");
  const pantallas = [];
  for (let f = 0; f < 2; f++) {
    for (let c = 0; c < columnas; c++) {
      const px = x + 3 + c * 16;
      const py = y + 11 + f * 13;
      rect(g, px - 1, py - 1, 15, 12, "#3b3750");
      rect(g, px, py, 13, 10, "#14303a");
      pantallas.push([px, py, f * columnas + c]);
    }
  }
  e.brillos.push({ x: x + w / 2, y: y + 22, r: 34, color: "#4fc0d8", fuerza: 0.26 });
  e.anim.push((gg, t, apagado) => {
    if (apagado) return;
    for (const [px, py, i] of pantallas) {
      const tono = ["#2f6f7c", "#3f7a5c", "#5a5f8c"][i % 3];
      rect(gg, px, py + 6, 13, 4, tono);
      rect(gg, px, py + 5, 13, 1, aclarar(tono, 0.25));
      if (i % 3 === 0) {
        rect(gg, px + 8, py + 2, 4, 5, "#10222b");
        const mx = Math.abs(((t / 200 + i * 5) % 18) - 9);
        rect(gg, px + mx, py + 5, 3, 3, "#ffb08a");
      } else if (i % 3 === 1) {
        rect(gg, px + 2, py + 3, 2, 5, "#a8f0c8");
        rect(gg, px + 6, py + 1, 2, 7, "#a8f0c8");
        rect(gg, px + 10, py + 4, 2, 4, "#a8f0c8");
      } else {
        const a = t / 500 + i;
        linea(gg, px + 6, py + 5, px + 6 + Math.cos(a) * 5, py + 5 + Math.sin(a) * 4, "#b8d0ff");
        rect(gg, px + 9, py + 3, 1, 1, "#ff8a7a");
      }
      const barrido = Math.floor(t / 110 + i * 3) % 14;
      if (barrido < 10) rect(gg, px, py + barrido, 13, 1, "rgba(255,255,255,0.18)");
      if (Math.floor(t / 600) % 2) rect(gg, px + 11, py + 1, 1, 1, "#ff4a4a");
    }
  }, true);
}

function boveda(e, x) {
  const { g, b } = e;
  const t = rampa("#97a0b8");
  const cy = b - 15;
  const cx = x + 18;
  rect(g, x, b - 37, 37, 39, TINTA);
  rect(g, x + 1, b - 36, 35, 37, t[2]);
  rect(g, x + 1, b - 36, 35, 1, t[4]);
  for (const [dx, dy] of [[3, -34], [32, -34], [3, -2], [32, -2]]) rect(g, x + dx, b + dy, 2, 2, t[5]);
  disco(g, cx, cy, 16, TINTA);
  disco(g, cx, cy, 15, t[1]);
  disco(g, cx, cy, 14, t[4]);
  disco(g, cx + 1, cy + 1, 13, t[3]);
  disco(g, cx, cy, 10, t[1]);
  disco(g, cx, cy, 9, t[3]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    rect(g, cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 2, 2, i < 4 ? t[1] : t[5]);
  }
  for (const [dx, dy] of [[1, 0], [0, 1], [0.7, 0.7], [0.7, -0.7]]) {
    linea(g, cx - dx * 7, cy - dy * 7, cx + dx * 7, cy + dy * 7, TINTA);
    linea(g, cx - dx * 6, cy - dy * 6 - 1, cx + dx * 6, cy + dy * 6 - 1, "#ffd257");
  }
  disco(g, cx, cy, 2, "#ffe9a0");
  rect(g, x + 1, b, 35, 2, "#ffd257");
  for (let i = 0; i < 35; i += 6) rect(g, x + 1 + i, b, 3, 2, TINTA);
}

function acceso(e, x) {
  const { g, y } = e;
  rect(g, x, y + 16, 11, 16, TINTA);
  rect(g, x + 1, y + 17, 9, 14, METAL[4]);
  rect(g, x + 2, y + 18, 7, 4, "#12302a");
  for (let i = 0; i < 9; i++) rect(g, x + 2 + (i % 3) * 3, y + 24 + Math.floor(i / 3) * 2, 1, 1, TINTA);
  e.anim.push((gg, t, apagado) => rect(gg, x + 3, y + 19, 5, 2, apagado ? "#ff4a4a" : Math.floor(t / 1400) % 4 ? "#6fffb0" : "#ffd257"), true);
}

function extintor(e, x) {
  const { g, b } = e;
  rect(g, x + 1, b - 17, 7, 14, TINTA);
  rect(g, x + 2, b - 16, 5, 12, "#e2443f");
  rect(g, x + 2, b - 16, 2, 12, "#ff8f7a");
  rect(g, x + 2, b - 12, 5, 3, "#fffaf0");
  rect(g, x + 3, b - 20, 3, 3, TINTA);
  rect(g, x, b - 20, 4, 1, TINTA);
}

function poster(e, x) {
  const dado = e.semilla % 3;
  cuadro(e, x, 18, 23, (g, a, b, w, h) => {
    rect(g, a, b, w, h, aclarar(e.color, 0.55));
    if (dado === 0) {
      disco(g, a + 9, b + 6, 4, "#ffd257");
      for (let i = 0; i < w; i++) rect(g, a + i, b + h - 5 - (i < 7 ? i : 13 - i) * 0.8, 1, 9, e.oscuro);
      rect(g, a, b + h, w, 2, MADERA[4]);
    } else if (dado === 1) {
      for (let i = 0; i < 4; i++) rect(g, a + 2 + i * 3, b + 12 - i * 3, 2, 4 + i * 3, e.oscuro);
    } else {
      disco(g, a + 7, b + 9, 5, e.oscuro);
      disco(g, a + 7, b + 9, 3, "#fffaf0");
      disco(g, a + 7, b + 9, 1, "#ea4f45");
    }
  });
}

function archivero(e, x) {
  const { g, b } = e;
  sombra(g, x + 9, b + 5, 10, 2, 0.28);
  caja(g, x, b - 26, 18, 31, METAL, 3);
  for (let i = 0; i < 3; i++) {
    rect(g, x + 2, b - 23 + i * 9, 14, 7, METAL[1]);
    rect(g, x + 3, b - 22 + i * 9, 12, 5, METAL[4]);
    rect(g, x + 7, b - 20 + i * 9, 4, 1, TINTA);
  }
  rect(g, x + 3, b - 31, 11, 5, TINTA);
  rect(g, x + 4, b - 30, 9, 2, "#f8e6bd");
  rect(g, x + 4, b - 28, 9, 2, e.color);
}

function garrafon(e, x) {
  const { g, b } = e;
  sombra(g, x + 7, b + 5, 8, 2, 0.28);
  caja(g, x, b - 14, 14, 19, rampa("#e8edf5"), 3);
  rect(g, x + 4, b - 9, 2, 3, "#3f8ae0");
  rect(g, x + 8, b - 9, 2, 3, "#ea4f45");
  rect(g, x + 3, b - 5, 8, 2, "#8d93a8");
  rect(g, x + 1, b - 30, 12, 16, "#2f6fa8");
  rect(g, x + 2, b - 29, 10, 15, "#8fd4f5");
  rect(g, x + 3, b - 28, 2, 12, "#d8f4ff");
  e.anim.push((gg, t) => {
    const vida = (t % 2600) / 2600;
    if (vida < 0.6) rect(gg, x + 7, b - 16 - vida * 18, 2, 2, "#e8faff");
  });
}

function vitrinaCajas(e, x, w = 40) {
  const { g, b } = e;
  sombra(g, x + w / 2, b + 4, w / 2, 2, 0.28);
  for (const f of [38, 22, 6]) {
    rect(g, x, b - f, w, 2, METAL[4]);
    rect(g, x, b - f + 2, w, 1, METAL[1]);
  }
  rect(g, x, b - 38, 2, 42, METAL[1]);
  rect(g, x + w - 2, b - 38, 2, 42, METAL[1]);
  const dado = azar(e.semilla);
  for (const f of [22, 6]) {
    let bx = x + 3;
    while (bx < x + w - 12) {
      const an = 8 + Math.floor(dado() * 5);
      cajaCarton(g, bx, b - f - 9 - Math.floor(dado() * 2), an, 9);
      bx += an + 1;
    }
  }
}

function cajaCarton(g, x, y, w, h) {
  const t = rampa("#c99a62");
  rect(g, x, y, w, h, t[0]);
  rect(g, x + 1, y + 1, w - 2, h - 2, t[3]);
  rect(g, x + 1, y + 1, w - 2, 2, t[5]);
  rect(g, x + Math.floor(w / 2) - 1, y + 1, 2, h - 2, "#efd9a8");
  rect(g, x + w - 3, y + 3, 2, h - 4, t[2]);
}

function maqueta(e, x, y) {
  const { g } = e;
  sombra(g, x + 26, y + 40, 27, 3, 0.3);
  caja(g, x, y + 18, 52, 14, MADERA_CLARA, 4);
  rect(g, x + 1, y + 31, 50, 5, MADERA_CLARA[1]);
  rect(g, x + 3, y + 36, 4, 5, MADERA[1]);
  rect(g, x + 45, y + 36, 4, 5, MADERA[1]);
  rect(g, x + 4, y + 20, 44, 9, "#8fc46f");
  rect(g, x + 4, y + 25, 44, 2, "#e8e4da");
  rect(g, x + 24, y + 20, 3, 9, "#e8e4da");
  for (const [dx, w, h, c] of [[6, 9, 14, "#f3efe6"], [16, 7, 21, "#cfe3f5"], [30, 8, 17, "#f3efe6"], [39, 8, 11, "#ffcf9a"]]) {
    rect(g, x + dx, y + 25 - h, w, h, TINTA);
    rect(g, x + dx + 1, y + 26 - h, w - 2, h - 1, c);
    rect(g, x + dx + w - 3, y + 26 - h, 2, h - 1, oscurecer(c, 0.22));
    for (let j = 0; j < h - 5; j += 3) for (let i = 2; i < w - 3; i += 2) rect(g, x + dx + i, y + 28 - h + j, 1, 1, "#5a82a8");
  }
  follaje(g, x + 28, y + 27, 2, 2, "#3f8f4a", 2);
  follaje(g, x + 45, y + 28, 2, 2, "#3f8f4a", 4);
}

function globo(e, x, y) {
  const { g } = e;
  sombra(g, x + 14, y + 40, 12, 2, 0.3);
  const oro = rampa("#d8a441");
  rect(g, x + 12, y + 28, 4, 10, MADERA[2]);
  rect(g, x + 6, y + 37, 16, 3, MADERA[1]);
  disco(g, x + 14, y + 15, 14, oro[1]);
  disco(g, x + 14, y + 15, 12, "#2f78b8");
  disco(g, x + 12, y + 13, 9, "#4f9fdc");
  e.anim.push((gg, t) => {
    const giro = Math.floor(t / 240) % 26;
    for (const [dx, dy, w, h] of [[2, 6, 7, 6], [6, 12, 4, 7], [15, 8, 6, 5], [18, 14, 5, 5], [0, 17, 4, 3]]) {
      for (let j = 0; j < h; j++) {
        const yy = dy + j;
        const medio = Math.sqrt(Math.max(0, 132 - (yy - 13) * (yy - 13)));
        for (let i = 0; i < w - (j % 3 === 0 ? 2 : 0); i++) {
          const xx = (dx + i + giro) % 26 - 12;
          if (Math.abs(xx) < medio) rect(gg, x + 14 + xx, y + 2 + yy, 1, 1, xx > 5 ? "#5a9a52" : "#8fd070");
        }
      }
    }
    rect(gg, x + 7, y + 7, 3, 2, "#d8f2ff");
  });
  linea(g, x + 4, y + 26, x + 24, y + 3, oro[4]);
}

function mesaJuntas(e, x, y) {
  const { g } = e;
  sombra(g, x + 26, y + 34, 26, 4, 0.3);
  const t = rampa("#8f5a3a");
  for (const [dx, dy] of [[6, 2], [22, 0], [38, 2]]) {
    rect(g, x + dx, y + dy, 9, 11, TINTA);
    rect(g, x + dx + 1, y + dy + 1, 7, 9, e.oscuro);
    rect(g, x + dx + 1, y + dy + 1, 7, 2, e.color);
  }
  for (let j = 0; j < 18; j++) {
    const nx = (j - 9) / 9.4;
    const medio = Math.round(26 * Math.pow(Math.max(0, 1 - Math.abs(nx) ** 3), 0.4));
    rect(g, x + 26 - medio, y + 9 + j, medio * 2, 1, j < 1 || j > 16 ? t[0] : j < 3 ? t[5] : t[4]);
    rect(g, x + 26 - medio, y + 9 + j, 1, 1, t[0]);
    rect(g, x + 25 + medio, y + 9 + j, 1, 1, t[0]);
  }
  rect(g, x + 6, y + 27, 40, 3, t[0]);
  rect(g, x + 22, y + 29, 8, 5, t[1]);
  rect(g, x + 10, y + 14, 8, 6, "#fffaf0");
  rect(g, x + 11, y + 16, 5, 1, "#a7a2b8");
  rect(g, x + 32, y + 15, 9, 6, "#f2c14a");
  rect(g, x + 33, y + 16, 7, 1, "#fff0b8");
  rect(g, x + 22, y + 13, 5, 5, TINTA);
  rect(g, x + 23, y + 13, 3, 4, "#fffaf0");
  vapor(e, x + 23, y + 12);
}

function sofa(e, x, y, color) {
  const { g } = e;
  const t = rampa(color || e.color);
  sombra(g, x + 22, y + 32, 23, 3, 0.3);
  rect(g, x, y + 8, 44, 22, t[0]);
  rect(g, x + 4, y + 2, 36, 16, t[0]);
  rect(g, x + 5, y + 3, 34, 14, t[3]);
  rect(g, x + 5, y + 3, 34, 2, t[4]);
  rect(g, x + 21, y + 5, 1, 11, t[2]);
  rect(g, x + 5, y + 16, 16, 7, t[4]);
  rect(g, x + 22, y + 16, 17, 7, t[4]);
  rect(g, x + 5, y + 16, 34, 1, t[5]);
  rect(g, x + 5, y + 23, 34, 5, t[2]);
  rect(g, x + 1, y + 9, 5, 19, t[3]);
  rect(g, x + 38, y + 9, 5, 19, t[2]);
  rect(g, x + 1, y + 9, 5, 2, t[5]);
  rect(g, x + 38, y + 9, 5, 2, t[4]);
  rect(g, x + 8, y + 9, 9, 8, "#ffd257");
  rect(g, x + 8, y + 9, 9, 1, "#fff0b8");
  rect(g, x + 3, y + 30, 3, 2, TINTA);
  rect(g, x + 38, y + 30, 3, 2, TINTA);
}

function arcade(e, x, y) {
  const { g } = e;
  sombra(g, x + 12, y + 42, 13, 2, 0.35);
  rect(g, x, y, 24, 42, TINTA);
  rect(g, x + 1, y + 1, 22, 40, "#5a3fa8");
  rect(g, x + 1, y + 1, 3, 40, "#8a6fe0");
  rect(g, x + 4, y + 2, 17, 6, "#ffd257");
  rect(g, x + 6, y + 4, 13, 2, "#d9473f");
  rect(g, x + 4, y + 10, 17, 14, "#120e1c");
  rect(g, x + 2, y + 25, 21, 6, "#2b2438");
  rect(g, x + 6, y + 23, 1, 4, "#cdd3df");
  rect(g, x + 5, y + 22, 3, 2, "#ea4f45");
  rect(g, x + 13, y + 27, 2, 2, "#7df0b0");
  rect(g, x + 17, y + 27, 2, 2, "#5fc4ff");
  rect(g, x + 8, y + 34, 8, 5, "#2b2438");
  e.brillos.push({ x: x + 12, y: y + 17, r: 18, color: "#8f7aff", fuerza: 0.3 });
  e.anim.push((gg, t, apagado) => {
    if (apagado) return;
    const paso = Math.floor(t / 420) % 6;
    const dx = paso < 3 ? paso : 5 - paso;
    for (let i = 0; i < 3; i++) {
      rect(gg, x + 6 + dx + i * 4, y + 12, 3, 2, "#7df0b0");
      rect(gg, x + 6 + dx + i * 4, y + 15, 3, 2, "#ff8fb4");
    }
    const nave = 6 + Math.abs(((t / 160) % 22) - 11);
    rect(gg, x + nave, y + 21, 3, 1, "#fffaf0");
    rect(gg, x + nave + 1, y + 20 - (Math.floor(t / 90) % 7), 1, 2, "#ffd257");
  }, true);
}

function bancoLaboratorio(e, x, y) {
  const { g } = e;
  sombra(g, x + 26, y + 40, 27, 3, 0.3);
  caja(g, x, y + 18, 52, 10, rampa("#e6edf0"), 4);
  rect(g, x, y + 27, 52, 12, TINTA);
  rect(g, x + 1, y + 27, 50, 11, "#7f93a3");
  for (const dx of [2, 19, 36]) {
    rect(g, x + dx, y + 28, 14, 9, "#a8bac6");
    rect(g, x + dx + 5, y + 30, 4, 1, TINTA);
  }
  rect(g, x + 5, y + 19, 12, 2, TINTA);
  rect(g, x + 7, y + 6, 4, 13, "#4d5268");
  rect(g, x + 9, y + 3, 5, 9, TINTA);
  rect(g, x + 10, y + 4, 3, 7, "#cdd3df");
  rect(g, x + 8, y + 14, 8, 2, "#8d93a8");
  rect(g, x + 26, y + 4, 4, 6, "#eafaff");
  disco(g, x + 28, y + 14, 6, "#8fa6b5");
  disco(g, x + 28, y + 14, 5, "#eafaff");
  disco(g, x + 28, y + 15, 4, "#7be05a");
  rect(g, x + 25, y + 11, 1, 4, "#ffffff");
  rect(g, x + 38, y + 16, 12, 2, MADERA[2]);
  for (const [dx, c] of [[39, "#e65fb0"], [43, "#ffc53d"], [47, "#5fd0e6"]]) {
    rect(g, x + dx, y + 7, 2, 11, "#eafaff");
    rect(g, x + dx, y + 11, 2, 7, c);
  }
  e.brillos.push({ x: x + 28, y: y + 14, r: 14, color: "#7bff5a", fuerza: 0.3 });
  e.anim.push((gg, t) => {
    for (let i = 0; i < 4; i++) {
      const vida = ((t + i * 410) % 1640) / 1640;
      const px = x + 27 + Math.sin(vida * 8 + i * 2) * 2;
      if (vida < 0.35) rect(gg, px, y + 18 - vida * 18, 1, 1, "#eaffd8");
      else {
        gg.fillStyle = "rgba(170,240,130," + (0.7 * (1 - vida)).toFixed(2) + ")";
        gg.fillRect(Math.round(px), Math.round(y + 8 - vida * 16), 3, 2);
      }
    }
  });
}

function atril(e, x, y) {
  const { g } = e;
  sombra(g, x + 15, y + 40, 14, 2, 0.32);
  rect(g, x + 7, y + 20, 16, 19, MADERA[0]);
  rect(g, x + 8, y + 20, 14, 18, MADERA[2]);
  rect(g, x + 8, y + 20, 4, 18, MADERA[3]);
  rect(g, x + 4, y + 37, 22, 4, MADERA[0]);
  rect(g, x + 5, y + 37, 20, 2, MADERA[4]);
  rect(g, x + 1, y + 7, 28, 14, MADERA[0]);
  rect(g, x + 2, y + 8, 26, 12, MADERA[3]);
  rect(g, x + 3, y + 5, 12, 13, "#8a7a6a");
  rect(g, x + 15, y + 5, 12, 13, "#8a7a6a");
  rect(g, x + 3, y + 4, 12, 13, "#fff6e0");
  rect(g, x + 15, y + 4, 12, 13, "#f2e4c4");
  rect(g, x + 14, y + 4, 2, 13, "#d8c49a");
  for (let i = 0; i < 4; i++) {
    rect(g, x + 5, y + 7 + i * 2, 7 - (i === 3 ? 3 : 0), 1, "#8a7a8c");
    rect(g, x + 17, y + 7 + i * 2, 7 - (i % 2), 1, "#8a7a8c");
  }
  rect(g, x + 20, y + 3, 3, 17, "#d9473f");
  disco(g, x + 15, y + 29, 3, "#ffd257");
}

function jardinera(e, x, y) {
  const { g } = e;
  sombra(g, x + 26, y + 40, 27, 3, 0.3);
  const plantas = [[6, "brote"], [17, "tomate"], [29, "girasol"], [42, "arbusto"]];
  caja(g, x, y + 26, 52, 13, MADERA, 3);
  rect(g, x + 2, y + 25, 48, 4, "#5a3826");
  for (let i = 0; i < 48; i += 5) rect(g, x + 3 + i, y + 26, 2, 1, "#8a5a3c");
  for (const dx of [13, 26, 39]) rect(g, x + dx, y + 30, 1, 8, MADERA[1]);
  const verde = rampa("#5aa84e");
  e.anim.push((gg, t) => {
    for (const [dx, tipo] of plantas) {
      const vaiven = Math.round(Math.sin(t / 700 + dx) * 0.9);
      const px = x + dx;
      const py = y + 26;
      if (tipo === "brote") {
        const h = 3 + Math.floor((t / 1500) % 8);
        rect(gg, px, py - h, 1, h, verde[2]);
        rect(gg, px - 3, py - h - 1, 3, 2, verde[4]);
        rect(gg, px + 1, py - h - 1, 3, 2, verde[3]);
        if (h > 6) rect(gg, px - 2, py - 4, 2, 1, verde[4]);
      } else if (tipo === "girasol") {
        rect(gg, px, py - 17, 1, 17, verde[1]);
        rect(gg, px - 4, py - 8, 4, 2, verde[4]);
        rect(gg, px + 1, py - 11, 4, 2, verde[3]);
        disco(gg, px + vaiven, py - 20, 5, "#e09a2b");
        disco(gg, px + vaiven, py - 20, 4, "#ffd257");
        disco(gg, px + vaiven, py - 20, 2, "#7a4628");
      }
    }
  });
  follaje(g, x + 17, y + 17, 6, 9, "#4f9d57", 21);
  for (const [dx, dy] of [[13, 13], [19, 18], [15, 21], [20, 11]]) {
    rect(g, x + dx, y + dy, 3, 3, "#d8323a");
    rect(g, x + dx, y + dy, 1, 1, "#ffb0a0");
  }
  follaje(g, x + 43, y + 19, 7, 7, "#7ab648", 25);
  for (const [dx, dy] of [[39, 16], [45, 20], [44, 14], [41, 21]]) rect(g, x + dx, y + dy, 2, 2, "#ff9dc0");
}

function consola(e, x, y) {
  const { g } = e;
  sombra(g, x + 26, y + 40, 27, 3, 0.35);
  rect(g, x, y + 14, 52, 25, TINTA);
  rect(g, x + 1, y + 15, 50, 9, "#6a6f8c");
  rect(g, x + 1, y + 15, 50, 1, "#a7adc8");
  rect(g, x + 1, y + 24, 50, 14, "#3b3750");
  rect(g, x + 1, y + 34, 50, 2, e.color);
  rect(g, x + 6, y, 18, 15, TINTA);
  rect(g, x + 7, y + 1, 16, 12, "#0f2c22");
  rect(g, x + 28, y + 2, 18, 13, TINTA);
  rect(g, x + 29, y + 3, 16, 10, "#1a2744");
  const botones = [[4, "#ea4f45"], [9, "#ffd257"], [14, "#6fce52"], [30, "#5fc4ff"], [35, "#ea4f45"], [40, "#ffd257"], [45, "#6fce52"]];
  for (const [dx, c] of botones) rect(g, x + dx, y + 18, 3, 2, oscurecer(c, 0.3));
  e.brillos.push({ x: x + 15, y: y + 7, r: 18, color: "#5affa0", fuerza: 0.28 });
  e.anim.push((gg, t, apagado) => {
    if (apagado) return;
    const a = t / 620;
    for (let r = 2; r < 7; r++) rect(gg, x + 15 + Math.cos(a) * r, y + 7 + Math.sin(a) * r * 0.75, 1, 1, "#8affb8");
    rect(gg, x + 15, y + 7, 1, 1, "#eaffef");
    rect(gg, x + 11, y + 4, 1, 1, Math.floor(t / 500) % 2 ? "#8affb8" : "#2f7a4a");
    rect(gg, x + 19, y + 9, 1, 1, Math.floor(t / 700) % 2 ? "#ff8a7a" : "#2f7a4a");
    for (let i = 0; i < 14; i++) rect(gg, x + 30 + i, y + 8 + Math.sin((i + t / 120) * 0.8) * 3, 1, 1, "#9fd0ff");
    botones.forEach(([dx, c], i) => {
      if (hash("b" + i + Math.floor(t / 600)) % 3) rect(gg, x + dx, y + 18, 3, 1, aclarar(c, 0.3));
    });
  }, true);
}

function cajas(e, x, y) {
  const { g } = e;
  sombra(g, x + 19, y + 39, 20, 3, 0.3);
  cajaCarton(g, x, y + 20, 20, 18);
  cajaCarton(g, x + 21, y + 24, 16, 14);
  cajaCarton(g, x + 6, y + 6, 17, 14);
}

function plantaGrande(e, x, y) {
  const { g } = e;
  sombra(g, x + 11, y + 40, 11, 3, 0.3);
  rect(g, x + 10, y + 18, 3, 14, "#7a5230");
  maceta(g, x + 3, y + 28, 17, 12, aclarar(e.oscuro, 0.18));
  follaje(g, x + 11, y + 14, 10, 12, HOJA, hash("p" + x + y));
}

function lamparaPie(e, x, y) {
  const { g } = e;
  sombra(g, x + 8, y + 40, 7, 2, 0.3);
  rect(g, x + 7, y + 12, 2, 27, "#4d4458");
  rect(g, x + 3, y + 38, 10, 2, "#4d4458");
  for (let i = 0; i < 11; i++) rect(g, x + 4 - i * 0.35, y + 2 + i, 8 + i * 0.7, 1, i < 2 ? "#fff6d0" : i > 9 ? "#d8902a" : "#ffdf8f");
  e.luces.push({ x: x + 8, y: y + 14, r: 42, color: "#ffcf80", fuerza: 0.95 });
}

const item = (ancho, dibujar, maximo = ancho) => ({ ancho, maximo, dibujar });
const mueble = (ancho, dibujar) => ({ ancho, dibujar });

const TEMAS = {
  direccion: {
    piso: "espiga", tonoPiso: "#c98f5c", muro: "madera", alfombra: true,
    pared: [item(46, (e, x, w) => ventana(e, x, w, { astro: true, alto: 29, arriba: 7, hoja: 20 }), 96), item(34, cafetera), item(20, retratoChispa), item(24, (e, x) => librero(e, x, 24)), item(17, plantaPiso)],
    muebles: [mueble(52, mesaJuntas), mueble(44, sofa), mueble(16, lamparaPie), mueble(22, plantaGrande)]
  },
  arquitectura: {
    piso: "duela", tonoPiso: "#d9b283", muro: "yeso", alfombra: true,
    pared: [item(46, mapaMural, 60), item(32, plano, 38), item(20, rollosPlanos), item(26, (e, x, w) => ventana(e, x, w), 44), item(32, plano, 34)],
    muebles: [mueble(52, maqueta), mueble(28, globo), mueble(22, plantaGrande), mueble(16, lamparaPie)]
  },
  desarrollo: {
    piso: "alfombra", tonoPiso: "#5f7496", muro: "panel", alfombra: false,
    pared: [item(18, servidores), item(44, pizarron, 62), item(18, servidores), item(22, neonCodigo), item(34, monitorMural, 52), item(18, servidores), item(26, (e, x, w) => ventana(e, x, w), 48)],
    muebles: [mueble(24, arcade), mueble(44, (e, x, y) => sofa(e, x, y, "#e8834a")), mueble(22, plantaGrande), mueble(16, lamparaPie)]
  },
  bugs: {
    piso: "loseta", tonoPiso: "#dfe8dc", muro: "azulejo", alfombra: false,
    pared: [item(40, corcho, 46), item(38, repisaFrascos, 56), item(27, terrario), item(26, (e, x, w) => ventana(e, x, w), 44), item(9, extintor), item(38, repisaFrascos, 48)],
    muebles: [mueble(52, bancoLaboratorio), mueble(22, plantaGrande)]
  },
  normas: {
    piso: "espiga", tonoPiso: "#9a6b4e", muro: "tapiz", alfombra: true,
    pared: [item(30, (e, x, w) => librero(e, x, w), 48), item(26, balanza), item(28, (e, x, w) => librero(e, x, w), 48), item(12, columna), item(26, (e, x, w) => ventana(e, x, w, { alto: 29, arriba: 7, hoja: 9, marco: "#c9a06a" }), 36), item(12, columna)],
    muebles: [mueble(30, atril), mueble(16, lamparaPie), mueble(44, sofa), mueble(22, plantaGrande)]
  },
  mejora: {
    piso: "terracota", tonoPiso: "#d99a78", muro: "invernadero", alfombra: false,
    pared: [item(38, grafica, 50), item(38, repisaPlantas, 56), item(30, (e, x, w) => ventana(e, x, w, { marco: "#dff0e4", hoja: 10, alto: 30, arriba: 6 }), 70), item(30, tablero), item(17, plantaPiso)],
    muebles: [mueble(52, jardinera), mueble(22, plantaGrande), mueble(16, lamparaPie)]
  },
  seguridad: {
    piso: "metal", tonoPiso: "#6d7389", muro: "acero", alfombra: false,
    pared: [item(37, boveda), item(35, (e, x, w) => camaras(e, x, Math.floor((w - 3) / 16)), 67), item(11, acceso), item(9, extintor), item(18, servidores)],
    muebles: [mueble(52, consola), mueble(18, (e, x, y) => servidores({ ...e, b: y + 35 }, x)), mueble(22, plantaGrande)]
  },
  _sueltos: {
    piso: "duela", tonoPiso: "#b5a694", muro: "yeso", alfombra: false,
    pared: [item(40, vitrinaCajas, 60), item(15, relojPared), item(26, (e, x, w) => ventana(e, x, w), 44), item(18, archivero)],
    muebles: [mueble(38, cajas), mueble(16, lamparaPie), mueble(22, plantaGrande)]
  }
};

const COMUNES = [mueble(22, plantaGrande), mueble(16, lamparaPie), mueble(44, sofa)];

function temaGenerico(semilla) {
  const pisos = [["duela", "#cfa274"], ["alfombra", "#8a8fa0"], ["loseta", "#e2dccf"], ["espiga", "#b98860"]][semilla % 4];
  return {
    piso: pisos[0], tonoPiso: pisos[1], muro: ["yeso", "madera", "tapiz"][semilla % 3], alfombra: pisos[0] !== "alfombra",
    pared: [item(28, (e, x, w) => ventana(e, x, w), 56), item(18, poster), item(26, (e, x, w) => librero(e, x, w), 40), item(15, relojPared), item(18, archivero), item(14, garrafon), item(17, plantaPiso)],
    muebles: [mueble(44, sofa), mueble(52, mesaJuntas), mueble(22, plantaGrande), mueble(16, lamparaPie)]
  };
}

export function temaDe(carpeta) {
  return TEMAS[carpeta] || temaGenerico(hash(carpeta));
}

function pintarPiso(g, x, y, w, h, tipo, tono, color) {
  const base = mezclar(tono, color, 0.1);
  const t = rampa(base);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  rect(g, x, y, w, h, base);
  if (tipo === "duela") {
    for (let f = 0; f * 7 < h; f++) {
      let bx = x - (hash("d" + f + x) % 30);
      while (bx < x + w) {
        const largo = 24 + (hash("e" + f + bx) % 22);
        const c = mezclar(base, hash("c" + f + bx) % 2 ? t[4] : t[2], (hash("v" + bx + f) % 5) / 9);
        rect(g, bx, y + f * 7, largo, 7, c);
        rect(g, bx, y + f * 7, largo, 1, mezclar(c, t[5], 0.22));
        rect(g, bx + 5, y + f * 7 + 3, largo - 14, 1, mezclar(c, t[2], 0.4));
        rect(g, bx + largo - 1, y + f * 7, 1, 7, mezclar(c, t[1], 0.55));
        bx += largo;
      }
      rect(g, x, y + f * 7 + 6, w, 1, mezclar(base, t[1], 0.42));
    }
  } else if (tipo === "espiga") {
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const banda = Math.floor(px / 12);
        const d = banda % 2 ? py + (px % 12) : py - (px % 12) + 1200;
        const tabla = Math.floor(d / 6);
        const borde = d % 6 === 0 || px % 12 === 0;
        const n = (hash("h" + banda + "." + tabla) % 7) / 7;
        rect(g, x + px, y + py, 1, 1, borde ? mezclar(base, t[1], 0.36) : mezclar(base, n > 0.5 ? t[4] : t[2], Math.abs(n - 0.5) * 0.8));
      }
    }
  } else if (tipo === "loseta" || tipo === "terracota") {
    const lado = tipo === "loseta" ? 14 : 16;
    for (let j = 0; j * lado < h; j++) {
      for (let i = 0; i * lado < w; i++) {
        const n = hash("l" + i + "." + j + x) % 5;
        const c = tipo === "loseta" ? ((i + j) % 2 ? mezclar(base, color, 0.16) : mezclar(base, "#ffffff", 0.2)) : mezclar(base, n % 2 ? t[4] : t[2], n / 14);
        rect(g, x + i * lado, y + j * lado, lado, lado, c);
        rect(g, x + i * lado, y + j * lado, lado - 1, 1, mezclar(c, "#ffffff", 0.32));
        rect(g, x + i * lado, y + j * lado, 1, lado - 1, mezclar(c, "#ffffff", 0.2));
        rect(g, x + i * lado, y + (j + 1) * lado - 1, lado, 1, mezclar(c, t[1], 0.4));
        rect(g, x + (i + 1) * lado - 1, y + j * lado, 1, lado, mezclar(c, t[1], 0.34));
      }
    }
  } else if (tipo === "alfombra") {
    for (let j = 0; j * 18 < h; j++) for (let i = 0; i * 18 < w; i++) if ((i + j) % 2) rect(g, x + i * 18, y + j * 18, 18, 18, mezclar(base, t[2], 0.45));
    const dado = azar(hash("a" + x + y));
    for (let i = 0; i < (w * h) / 9; i++) rect(g, x + dado() * w, y + dado() * h, 1, 1, dado() > 0.5 ? mezclar(base, t[4], 0.45) : mezclar(base, t[1], 0.34));
  } else {
    for (let j = 0; j * 20 < h; j++) {
      for (let i = 0; i * 28 < w; i++) {
        const px = x + i * 28;
        const py = y + j * 20;
        rect(g, px, py, 28, 20, mezclar(base, t[4], (hash("m" + i + "." + j) % 4) / 12));
        rect(g, px, py, 27, 1, mezclar(base, t[5], 0.4));
        rect(g, px, py + 19, 28, 1, mezclar(base, t[1], 0.7));
        rect(g, px + 27, py, 1, 20, mezclar(base, t[1], 0.6));
        for (const [dx, dy] of [[2, 3], [24, 3], [2, 16], [24, 16]]) rect(g, px + dx, py + dy, 1, 1, t[5]);
        for (let k = 0; k < 4; k++) rect(g, px + 7 + k * 4, py + 8 + (k % 2) * 3, 2, 1, mezclar(base, t[4], 0.55));
      }
    }
  }
  g.restore();
}

function pintarMuro(g, x, y, w, h, tipo, d) {
  const claro = mezclar(d.piso, "#fff3dc", 0.3);
  const bases = {
    madera: mezclar("#a5673e", d.color, 0.16), yeso: mezclar(claro, d.color, 0.2), panel: mezclar("#3f5378", d.color, 0.22),
    azulejo: mezclar("#eef5ea", d.color, 0.14), tapiz: mezclar(d.oscuro, "#5a4a7c", 0.3), invernadero: mezclar("#fbe9e4", d.color, 0.16),
    acero: mezclar("#545a74", d.oscuro, 0.2)
  };
  const base = bases[tipo] || bases.yeso;
  const t = rampa(base);
  rect(g, x, y, w, h, base);
  if (tipo === "madera") {
    for (let i = 0; i < w; i += 9) {
      rect(g, x + i, y, 9, h, mezclar(base, i % 18 ? t[2] : t[4], 0.3));
      rect(g, x + i, y, 1, h, t[1]);
      rect(g, x + i + 1, y, 1, h, mezclar(base, t[4], 0.7));
    }
  } else if (tipo === "tapiz") {
    for (let j = 3; j < h - 14; j += 8) {
      for (let i = (j % 16 === 3 ? 4 : 9); i < w - 3; i += 10) {
        rect(g, x + i, y + j, 1, 3, t[4]);
        rect(g, x + i - 1, y + j + 1, 3, 1, t[4]);
      }
    }
  } else if (tipo === "azulejo") {
    for (let j = 0; j < h; j += 7) rect(g, x, y + j, w, 1, mezclar(base, t[2], 0.6));
    for (let j = 0; j < h; j += 7) for (let i = j % 14 ? 6 : 0; i < w; i += 12) rect(g, x + i, y + j, 1, 7, mezclar(base, t[2], 0.6));
  } else if (tipo === "acero" || tipo === "panel") {
    for (let i = 0; i < w; i += 22) {
      rect(g, x + i, y, 1, h, t[1]);
      rect(g, x + i + 1, y, 1, h, mezclar(base, t[4], 0.6));
      if (tipo === "acero") for (const dy of [5, h - 8]) rect(g, x + i + 4, y + dy, 1, 1, t[5]);
    }
    if (tipo === "acero") rect(g, x, y + 26, w, 1, t[1]);
  } else if (tipo === "invernadero") {
    for (let i = 0; i < w; i += 6) rect(g, x + i, y, 1, h, mezclar(base, t[2], 0.25));
  } else {
    const dado = azar(hash("yeso" + x));
    for (let i = 0; i < w * 1.4; i++) rect(g, x + dado() * w, y + dado() * h, 2, 1, mezclar(base, dado() > 0.5 ? t[4] : t[2], 0.22));
  }
  const zocalo = rampa(tipo === "madera" || tipo === "tapiz" ? "#6e4230" : mezclar(d.oscuro, base, 0.18));
  if (tipo !== "acero") {
    rect(g, x, y + h - 13, w, 1, zocalo[4]);
    rect(g, x, y + h - 12, w, 9, zocalo[2]);
    for (let i = 3; i < w - 4; i += 15) {
      rect(g, x + i, y + h - 10, 12, 1, zocalo[1]);
      rect(g, x + i, y + h - 10, 1, 6, zocalo[1]);
      rect(g, x + i, y + h - 5, 12, 1, zocalo[3]);
      rect(g, x + i + 11, y + h - 10, 1, 6, zocalo[3]);
    }
  } else {
    rect(g, x, y + h - 9, w, 5, "#ffcf4a");
    for (let i = 0; i < w; i++) for (let j = 0; j < 5; j++) if ((i + j) % 10 < 5) rect(g, x + i, y + h - 9 + j, 1, 1, "#2b2438");
  }
  rect(g, x, y + h - 3, w, 3, zocalo[0]);
  rect(g, x, y + h - 3, w, 1, zocalo[3]);
  for (let i = 0; i < 5; i++) rect(g, x, y + i, w, 1, alfa(TINTA, 0.3 - i * 0.055));
  for (let i = 0; i < 3; i++) {
    rect(g, x + i, y, 1, h, alfa(TINTA, 0.2 - i * 0.06));
    rect(g, x + w - 1 - i, y, 1, h, alfa(TINTA, 0.12 - i * 0.035));
  }
}

export function pintarCapa(g, x, y, w, h) {
  rect(g, x, y, w, h, CAPA[1]);
  if (w > h) {
    rect(g, x, y, w, 1, CAPA[2]);
    rect(g, x, y + h - 1, w, 1, CAPA[0]);
  } else {
    rect(g, x, y, 1, h, CAPA[2]);
    rect(g, x + w - 1, y, 1, h, CAPA[0]);
  }
}

function pintarAlfombra(g, x, y, w, h, d) {
  const t = rampa(mezclar(d.color, "#f0dcc0", 0.12));
  rect(g, x + 1, y + 1, w, h, alfa(TINTA, 0.18));
  rect(g, x, y, w, h, t[1]);
  rect(g, x + 1, y + 1, w - 2, h - 2, mezclar(t[2], "#8a6a5a", 0.25));
  rect(g, x + 3, y + 3, w - 6, h - 6, mezclar(t[4], "#f5e4c8", 0.35));
  rect(g, x + 4, y + 4, w - 8, h - 8, mezclar(t[2], "#8a6a5a", 0.32));
  for (let i = 8; i < w - 8; i += 8) {
    for (let j = 8; j < h - 6; j += 8) if ((i + j) % 16 === 0) rect(g, x + i, y + j, 2, 2, mezclar(t[3], "#f5e4c8", 0.35));
  }
  for (let j = 1; j < h; j += 2) {
    rect(g, x - 2, y + j, 2, 1, "#efe0c4");
    rect(g, x + w, y + j, 2, 1, "#efe0c4");
  }
}

function luzDeVentana(g, v, base, fin, cielo) {
  const [r, v2, a] = rgb(cielo.luz);
  const largo = Math.min(58, fin - base - 2);
  g.save();
  g.globalCompositeOperation = "soft-light";
  for (let j = 0; j < largo; j++) {
    const avance = Math.round(j * 0.42);
    const fuerza = cielo.fuerza * (1.5 - (j / largo) * 1.1);
    g.fillStyle = "rgba(" + r + "," + v2 + "," + a + "," + Math.max(0, fuerza).toFixed(3) + ")";
    const hojas = Math.max(1, Math.round(v.w / 16));
    const parte = v.w / hojas;
    if (Math.abs(j - largo * 0.45) < 1) continue;
    for (let i = 0; i < hojas; i++) g.fillRect(Math.round(v.x + i * parte + avance), base + j, Math.round(parte) - 2, 1);
  }
  g.restore();
}

function puertaFondo(g, x, b, d) {
  const t = rampa("#8a5636");
  rect(g, x - 2, b - 35, 24, 36, TINTA);
  rect(g, x - 1, b - 34, 22, 35, rampa("#efe0c6")[4]);
  rect(g, x + 1, b - 32, 18, 33, "#2c2138");
  rect(g, x + 1, b - 32, 14, 33, t[0]);
  rect(g, x + 1, b - 31, 13, 32, t[3]);
  rect(g, x + 1, b - 31, 1, 32, t[5]);
  rect(g, x + 3, b - 28, 9, 11, t[1]);
  rect(g, x + 4, b - 27, 8, 10, "#a9d6e8");
  rect(g, x + 5, b - 26, 2, 8, "#e4f6fc");
  rect(g, x + 3, b - 13, 9, 10, t[2]);
  rect(g, x + 11, b - 15, 2, 2, "#ffd257");
  rect(g, x - 2, b + 1, 24, 6, d.oscuro);
  rect(g, x - 1, b + 2, 22, 4, mezclar(d.color, "#f5e4c8", 0.25));
  for (let i = 0; i < 22; i += 3) rect(g, x - 1 + i, b + 3, 1, 2, d.oscuro);
}

function repartirPared(tema, x, ancho) {
  const elegidos = [];
  let usado = 6;
  for (const pieza of tema.pared) {
    if (usado + pieza.ancho + 5 <= ancho) {
      elegidos.push({ pieza, w: pieza.ancho });
      usado += pieza.ancho + 5;
    }
  }
  let libre = ancho - usado;
  for (const e of elegidos) {
    const suma = Math.max(0, Math.min(libre, e.pieza.maximo - e.w));
    e.w += suma;
    libre -= suma;
  }
  const hueco = 5 + libre / (elegidos.length + 1);
  let px = x + 3 + libre / (elegidos.length + 1);
  for (const e of elegidos) {
    e.x = Math.round(px);
    px += e.w + hueco;
  }
  return elegidos;
}

export function pintarCuarto(g, c, cielo) {
  const M = MEDIDAS;
  const d = c.estilo;
  const tema = temaDe(c.carpeta);
  const semilla = hash(c.carpeta);
  const yMuro = c.y + M.capa;
  const base = yMuro + M.muro;
  const fin = c.y + c.h - M.pretil;
  const detras = [];
  const encima = [];
  const anim = { push: (f, brilla) => (brilla ? encima : detras).push(f) };
  const e = { g, x: c.x, y: yMuro, b: base, color: d.color, oscuro: d.oscuro, piso: d.piso, cielo, semilla, anim, luces: [], brillos: [], ventanas: [] };

  pintarPiso(g, c.x, base, c.w, fin - base + M.pretil, tema.piso, tema.tonoPiso, d.color);
  if (tema.alfombra) {
    const filas = Math.max(...c.celdas.map(s => s.y)) + 50;
    const izq = Math.min(...c.celdas.map(s => s.x)) - 1;
    const der = Math.max(...c.celdas.map(s => s.x)) + 65;
    pintarAlfombra(g, Math.max(c.x + 3, izq), base + 26, Math.min(c.x + c.w - 4, der) - Math.max(c.x + 3, izq), Math.min(fin - 2, filas + 4) - base - 26, d);
  }
  pintarMuro(g, c.x, yMuro, c.w, M.muro, tema.muro, d);
  for (let i = 0; i < 5; i++) rect(g, c.x, base + i, c.w, 1, alfa(TINTA, 0.26 - i * 0.05));
  for (let i = 0; i < 4; i++) rect(g, c.x + i, base, 1, fin - base, alfa(TINTA, 0.2 - i * 0.05));

  const puertaArriba = c.puerta === "arriba";
  const anchoPared = c.w - (puertaArriba ? 27 : 0);
  if (puertaArriba) puertaFondo(g, c.x + c.w - 24, base, d);
  const piezas = repartirPared(tema, c.x, anchoPared);
  for (const { pieza, x, w } of piezas) pieza.dibujar(e, x, w);
  for (const v of e.ventanas) luzDeVentana(g, v, base + 2, fin, cielo);

  const pendientes = [...(c.configurado ? [] : [mueble(38, cajas)]), ...tema.muebles.filter(m => c.configurado || m.dibujar !== cajas), ...COMUNES.filter(m => !tema.muebles.some(n => n.dibujar === m.dibujar))];
  const usados = [];
  for (const h of [...c.huecos].sort((a, b) => b.w - a.w)) {
    let px = h.x;
    const puestos = [];
    for (const m of [...pendientes, ...usados.filter(u => u.dibujar === plantaGrande)]) {
      if (px + m.ancho > h.x + h.w || puestos.some(p => p[0] === m)) continue;
      puestos.push([m, px]);
      px += m.ancho + 8;
      const i = pendientes.indexOf(m);
      if (i >= 0) usados.push(...pendientes.splice(i, 1));
    }
    const ajuste = Math.max(0, (h.x + h.w - (px - 8)) / 2);
    for (const [m, mx] of puestos) m.dibujar(e, Math.round(mx + ajuste), Math.round(h.y + Math.max(0, h.h - 44)));
  }
  if (!c.configurado && !c.huecos.length) {
    const cx = c.x + c.w - 19;
    if (!c.celdas.some(s => s.x + 62 > cx && s.y + 48 > fin - 14)) {
      sombra(g, cx + 7, fin - 2, 9, 2, 0.3);
      cajaCarton(g, cx, fin - 14, 15, 12);
    }
  }
  return { detras, encima, luces: e.luces, brillos: e.brillos, ventanas: e.ventanas.map(v => ({ ...v, y: yMuro + 12, base, fin })) };
}

export function pintarPretil(g, c, puertaX) {
  const M = MEDIDAS;
  const y = c.y + c.h - M.pretil;
  const tono = rampa(mezclar(c.estilo.oscuro, "#6a5a7a", 0.4));
  const tramo = (x, w) => {
    if (w <= 0) return;
    rect(g, x, y - 2, w, 2, alfa(TINTA, 0.16));
    pintarCapa(g, x, y, w, 4);
    rect(g, x, y + 4, w, 5, tono[2]);
    rect(g, x, y + 4, w, 1, tono[1]);
    rect(g, x, y + 8, w, 1, tono[0]);
    for (let i = 5; i < w - 6; i += 14) rect(g, x + i, y + 6, 8, 1, tono[3]);
  };
  if (puertaX === null) {
    tramo(c.x, c.w);
    return;
  }
  tramo(c.x, puertaX - c.x);
  tramo(puertaX + 22, c.x + c.w - puertaX - 22);
  rect(g, puertaX, y + 1, 22, 8, c.estilo.oscuro);
  rect(g, puertaX + 1, y + 2, 20, 6, mezclar(c.estilo.color, "#f5e4c8", 0.25));
  for (let i = 0; i < 20; i += 3) rect(g, puertaX + 2 + i, y + 4, 1, 3, c.estilo.oscuro);
  rect(g, puertaX - 2, y - 3, 2, 12, CAPA[2]);
  rect(g, puertaX + 22, y - 3, 2, 12, CAPA[0]);
}

function banca(g, x, y) {
  sombra(g, x + 16, y + 11, 17, 1, 0.3);
  rect(g, x + 2, y + 6, 3, 6, MADERA[0]);
  rect(g, x + 27, y + 6, 3, 6, MADERA[0]);
  rect(g, x, y, 32, 4, MADERA[0]);
  rect(g, x + 1, y + 1, 30, 2, MADERA[4]);
  rect(g, x, y + 5, 32, 4, MADERA[0]);
  rect(g, x + 1, y + 5, 30, 2, MADERA[5]);
  rect(g, x + 1, y + 7, 30, 1, MADERA[3]);
}

export function pintarPasillo(g, p, semilla) {
  const { x, y, w, h } = p;
  pintarPiso(g, x, y, w, h, "loseta", "#d9cbb8", "#a58a76");
  const horizontal = w > h;
  const tela = rampa("#a8434a");
  if (horizontal) {
    const ry = y + Math.round(h / 2) - 5;
    rect(g, x, ry, w, 13, tela[1]);
    rect(g, x, ry + 1, w, 11, tela[3]);
    rect(g, x, ry + 2, w, 1, "#f0c878");
    rect(g, x, ry + 10, w, 1, "#f0c878");
    for (let i = 6; i < w; i += 14) {
      rect(g, x + i, ry + 5, 3, 3, tela[4]);
      rect(g, x + i + 1, ry + 6, 1, 1, "#f0c878");
    }
    for (let i = 0; i < 4; i++) rect(g, x, y + i, w, 1, alfa(TINTA, 0.22 - i * 0.05));
  } else {
    const rx = x + Math.round(w / 2) - 5;
    rect(g, rx, y, 11, h, tela[1]);
    rect(g, rx + 1, y, 9, h, tela[3]);
    rect(g, rx + 2, y, 1, h, "#f0c878");
    rect(g, rx + 8, y, 1, h, "#f0c878");
    for (let i = 6; i < h; i += 14) rect(g, rx + 4, y + i, 3, 3, tela[4]);
    for (let i = 0; i < 3; i++) rect(g, x + i, y, 1, h, alfa(TINTA, 0.2 - i * 0.06));
  }
  const luces = [];
  if (horizontal) {
    for (let i = 0; i < w; i += 92) {
      const px = x + 8 + i;
      if (px + 14 > x + w || (p.puertas || []).some(d => Math.abs(d - px) < 28)) continue;
      sombra(g, px + 6, y + h - 3, 7, 1, 0.3);
      maceta(g, px + 1, y + h - 11, 11, 9, "#e8dcc8");
      follaje(g, px + 6, y + h - 15, 6, 6, HOJA, semilla + i);
    }
    for (let px = x + 60; px + 40 < x + w; px += 184) {
      if ((p.puertas || []).some(d => px + 38 > d - 4 && px < d + 26)) continue;
      banca(g, px, y + 1);
    }
    for (let i = 46; i < w; i += 110) luces.push({ x: x + i, y: y + h / 2, r: 48, color: "#ffc77a", fuerza: 0.75 });
  } else for (let i = 40; i < h; i += 110) luces.push({ x: x + w / 2, y: y + i, r: 44, color: "#ffc77a", fuerza: 0.75 });
  return luces;
}

export function pintarExterior(g, w, h, oscuro) {
  const base = oscuro ? "#2f5a48" : "#7fb069";
  const t = rampa(base);
  rect(g, 0, 0, w, h, base);
  const dado = azar(4242);
  for (let i = 0; i < (w * h) / 22; i++) {
    const x = Math.floor(dado() * w);
    const y = Math.floor(dado() * h);
    const c = dado() > 0.5 ? mezclar(base, t[4], 0.55) : mezclar(base, t[2], 0.8);
    rect(g, x, y, 1, 2, c);
    if (dado() > 0.6) rect(g, x + 1, y - 1, 1, 2, c);
  }
  for (let i = 0; i < (w * h) / 900; i++) {
    const x = Math.floor(dado() * w);
    const y = Math.floor(dado() * h);
    rect(g, x, y, 2, 2, ["#fff3cf", "#ffb0c8", "#ffd257"][i % 3]);
    rect(g, x, y + 2, 1, 2, t[1]);
  }
}

export function pintarSeto(g, w, h, edificio) {
  const dado = azar(99);
  const abajo = edificio.y + edificio.h;
  for (let x = 4; x < w; x += 15 + dado() * 12) {
    const r = 5 + dado() * 3;
    sombra(g, x + 2, abajo + 14, r, 2, 0.25);
    if (abajo + 10 < h + 6) follaje(g, x, abajo + 11, r, r * 0.8, dado() > 0.5 ? "#4d8f4f" : "#5fa056", Math.floor(dado() * 1e6));
  }
  const libre = h - abajo;
  if (libre > 44) {
    for (let x = 22; x < w - 10; x += 54 + dado() * 40) {
      const y = abajo + 34 + dado() * Math.max(0, libre - 58);
      sombra(g, x + 3, y + 11, 13, 4, 0.28);
      rect(g, x - 2, y, 5, 12, "#6e4a30");
      rect(g, x - 2, y, 2, 12, "#8f6442");
      follaje(g, x, y - 8, 14, 13, dado() > 0.5 ? "#4f9d57" : "#6aa84a", Math.floor(dado() * 1e6));
    }
  }
}
