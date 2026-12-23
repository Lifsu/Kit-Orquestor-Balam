const TINTA = "#231a33";
const LUZ = "#fff1cf";

const PALETA = {
  k: "#2b2438", w: "#fffaf0", g: "#cdd3df", G: "#8d93a8", D: "#4d5268", y: "#ffd257", Y: "#d8902a", o: "#f58a42",
  O: "#c25d28", r: "#ea4f45", R: "#a82b3a", b: "#a5dcf7", B: "#3f8ae0", N: "#28478c", v: "#6fce52", V: "#2f8043",
  n: "#b5713f", M: "#734428", c: "#f8e6bd", p: "#ff9dc0", m: "#a066e0"
};

const MAPAS = {
  corona: [
    ".......rr.......", ".y.....yy.....y.", ".yy...yyyy...yy.", ".ycy.yycyyy.yyY.", ".yccyyccyyyyyyY.",
    ".yyyyyyyyyyyyYY.", ".ybyyyyrryyyybY.", ".YYYYYYYYYYYYYY."
  ],
  casco: [
    ".......yyyy.......", "....yyyyccyyyy....", "...yccyyccyyyyY...", "..yccyyyccyyyyYY..", "..yyyyyyccyyyyYY..",
    "..yyyyyyccyyyYYY..", "yyyyyyyyyyyyyyyyyY", ".YYYYYYYYYYYYYYYY."
  ],
  gorra: [
    "....NNNNNNNNNN....", "..NNBBBBBBNNNNNN..", ".NNBBBBNyyNNNNNNN.", ".NNNNNNyyyyNNNNNN.", "...NNNNNyyNNNNN...",
    "...yyyyyyyyyyyy...", "...kkkkkkkkkkkk...", "....kDDDDDDDDk...."
  ],
  lupa: [
    "...gggggg...", "..gbbbbbbG..", ".gbbwwbbbbG.", ".gbwwbbbbbG.", ".gbwbbbbbbG.", ".gbbbbbbbbG.", ".gbbbbbbwbG.",
    "..gbbbbbbG..", "...gGGGGG...", ".......nnn..", "........nnM.", ".........nnM", "..........MM"
  ],
  llave: [
    "..gg....gG..", ".ggg....ggG.", ".ggg....ggG.", ".gwgg..gggG.", "..gwggggGG..", "...gwggGG...", "....gwgG....",
    "....gwgG....", "....gwgG....", "....gwgG....", "...gggGGG...", "...gg..GG...", "....gggG...."
  ],
  mazo: [
    ".yynnnnnnyY.", "yyynccnnnyYY", "yyyncnnnnyYY", "yyynnnnnnyYY", "yyynnnnMMyYY", ".yyMMMMMMyY.", ".....nM.....",
    ".....nM.....", ".....nM.....", ".....nM.....", ".....nM.....", "....nnMM....", "....nnMM...."
  ],
  lapiz: [
    "........pp..", ".......pppp.", "......gpppp.", ".....yggpp..", "....yyyggo..", "...yyyyyo...", "..yyyyyo....",
    ".yyyyyo.....", ".cyyyo......", ".cccc.......", "kccc........", "kk.........."
  ],
  matraz: [
    "...gggggG...", "....wbbG....", "....wbbG....", "....wbbG....", "...wbbbbG...", "...wbbbbG...", "..wmmmmmmG..",
    "..wmpmmmmG..", ".wmmmmpmmmG.", ".wmpmmmmmmG.", "wmmmmmmmpmmG", "wmmmpmmmmmmG", ".GGGGGGGGGG."
  ],
  tablilla: [
    "....GggG....", ".nnnGGGGnnM.", ".nwwwwwwwwM.", ".nvvwDDDDwM.", ".nvvwwwwwwM.", ".nwwwwwwwwM.", ".nvvwDDDwwM.",
    ".nvvwwwwwwM.", ".nwwwwwwwwM.", ".nrrwDDDDwM.", ".nrrwwwwwwM.", ".nwwwwwwwwM.", ".MMMMMMMMMM."
  ],
  mapa: [
    "ccc......ccc", "ccccYccccccc", "cvvcYccccbbb", "cvvvYcrcrbbb", "ccvvYccrccbb", "ccccYcrcrccc", "cckcYkccYccc",
    "ckccYckkYccc", "ckccYcccYvvc", "cckkkcccYvvc", "ccccYcccYccc", "....YYYYY..."
  ],
  etiqueta: [
    ".....ww.....", "....w..w....", "....woow....", "...oowooo...", "..oowkwooO..", "..ooowoooO..", "..oooooooO..",
    "..owwwwwoO..", "..oooooooO..", "..owwwwooO..", "..oooooooO..", "..owwwwwoO..", "..OOOOOOOO.."
  ],
  medalla: [
    ".BBB....rrr.", ".BBBB..rrrR.", "..BBBwwrrR..", "...BBwwrR...", "....yyyy....", "..yyyyyyyY..", ".yycccyyyyY.",
    ".yccyyryyyY.", ".ycyyrryyyY.", ".yyyyyryyYY.", ".yyyyyryyYY.", "..yyyrrrYY..", "....YYYY...."
  ],
  sello: [
    "....nnnM....", "...ncnnnM...", "...nnnnnM...", "....nnM.....", "....nnM.....", "..rrrrrrrR..", "..RRRRRRRR..",
    "wwwwwwwwwwwg", "wwwwwwwwvvwg", "wvvwwwwvvwwg", "wwvvwwvvwwwg", "wwwvvvvwwwwg", "wwwwvvwwwwwg", "gggggggggggg"
  ],
  escudo: [
    "gggggggggggG", "gBBBBBwwwwwG", "gBbBBBwwwwwG", "gBbBBBwwwwwG", "gBBBBBwwwwwG", "gwwwwwBBBBNG", "gwwwwwBBBBNG",
    "gwwwwwBBBBNG", ".gwwwwBBBNG.", ".gwwwwBBBNG.", "..gwwwBBNG..", "...gwwBNG...", "....gGGG...."
  ],
  linterna: [
    "..wwwwwwww..", ".cccccccccy.", ".kkkkkkkkkk.", "..yyyyyyyY..", "...ycyyyY...", "...ycyyyY...", "...yckkyY...",
    "...yckryY...", "...yckkyY...", "...ycyyyY...", "...ycyyyY...", "...kkkkkk...", "...DDDDDk..."
  ],
  libro: [
    "..BBBBBBBBB.", ".NBBBBBBBBB.", ".NBByyyyyBB.", ".NBBBBBBBBB.", ".NBBByyyBBB.", ".NBBBBBBBBB.", ".NBbBBBBBBB.",
    ".NBbBBBBrrB.", ".NBBBBBBrrB.", ".Nwwwwwwrrw.", ".NgggggGrrG.", ".NBBBBBBrBr.", "..NNNNNNNNN."
  ],
  megafono: [
    "wr..........", "wrrr........", "wrrrrr...gg.", "wrrrrrrrggG.", "wrccrrrrgggG", "wrrrrrrrgggG", "wrrrrrRRggG.",
    "wrrRRR...GG.", "wRRR...kk...", "wR.....kk...", ".......kk..."
  ],
  brujula: [
    ".....GG.....", "....yyyy....", "..yywwwwyY..", ".ywwwkwwwwY.", ".ywwwwwwrwY.", "ywwwwwrrwwwY", "ywkwwrrrwkwY",
    "ywwBBBwwwwwY", "ywwBBwwwwwwY", ".yBwwwwwwwY.", ".ywwwwkwwwY.", "..yywwwwYY..", "....YYYY...."
  ],
  reloj: [
    ".rr..GG..rR.", "rrr.gggg.rrR", "rrggwwwwggRR", "..gwwkkwwwG.", ".gwwwkkwwwG.", "gwwwwkkwwwwG", "gwwwwkkkkwwG",
    "gwwwwwkkkwwG", ".gwwwwwwwwG.", ".gwwwwwwwwG.", "..ggwwwwGG..", "..kkGGGGkk..", ".kk......kk."
  ],
  cohete: [
    ".....rr.....", "....rrrR....", "....rrrR....", "...wwwwgG...", "...wNNNNG...", "...wNbbNG...", "...wNNNNG...",
    "...wwwwgG...", "..rwwwwgGR..", ".rrwwwwgGRR.", ".rrwwwwgGRR.", ".r..GGGG..R.", "....oyyo....", ".....yy....."
  ],
  paleta: [
    "....cccc....", "..ccrrccBBc.", ".ccrrrccBBBc", ".cccrrcccBcc", "cccccccccccc", "cvvcccccccyy", "cvvvcccccyyy",
    "ccvccccc.ccy", ".cccmmcc.ccY", ".cccmmmcccY.", "..YcmmccYY..", "....YYYY...."
  ],
  taza: [
    ".gggggggg...", "gMMMMMMMMg..", "gwMMMMMMwg..", "wwwwwwwwwggg", "wwwwwwwwwg.g", "wwrwwrwwwg.g", "wrrrrrrwwg.g",
    "wwrrrrwwwggg", "wwwrrwwwwg..", "wwwwwwwwwg..", ".wwwwwwwg...", "..gggggg...."
  ],
  bandera: [
    "yy..........", "Grrrr.......", "Grrrrrrrrrr.", "Grwwrrrrrrrr", "Grwwwwrrrrrr", "Grwwwwwwrrrr", "Grwwwwrrrrrr",
    "Grwwrrrrrrrr", "Grrrr.RRRRRR", "G........RRR", "G...........", "G...........", "GG.........."
  ],
  binoculares: [
    "..kDk..kDk..", "..kGk..kGk..", ".kGDk..kGDk.", ".kGDkyykGDk.", ".kGDkyykGDk.", "kGDDkkkkGDDk", "kDDDkkkkDDDk",
    "gggggkkggggg", "gbbbgkkgbbbg", "gwbbgkkgwbbg", "gbbbgkkgbbbg", ".ggg....ggg."
  ]
};

const PUESTOS_EN_CABEZA = new Set(["corona", "casco", "gorra", "audifonos", "lentes"]);
const ALTURA_CHISPA = { corona: 6, casco: 5, gorra: 6, audifonos: 2 };

const GLIFOS = {
  menor: ["...11", "..11.", ".11..", "..11.", "...11"],
  mayor: ["11...", ".11..", "..11.", ".11..", "11..."],
  barra: ["...11", "...11", "..11.", ".11..", ".11.."],
  igual: ["1111", "1111", "....", "1111", "1111"],
  mas: [".11.", "1111", "1111", ".11."],
  uno: [".11", "111", ".11", ".11", ".11"]
};
const NOMBRES_GLIFOS = Object.keys(GLIFOS);

const ZETAS = [["1111", "..1.", ".1..", "1111"], ["11111", "...1.", "..1..", ".1...", "11111"], ["111111", "...11.", "..11..", ".11...", "111111"]];

const CHISPAS = [
  ["...1...", ".1.1.1.", "..121..", "1122211", "..121..", ".1.1.1.", "...1..."],
  [".......", ".1.1.1.", "..121..", ".12221.", "..121..", ".1.1.1.", "......."],
  ["...1...", "...1...", "..121..", "1122211", "..121..", "...1...", "...1..."]
];

const cache = new Map();

export function guardado(clave, crear) {
  let valor = cache.get(clave);
  if (valor === undefined) {
    if (cache.size > 900) cache.clear();
    valor = crear();
    cache.set(clave, valor);
  }
  return valor;
}

export function hash(texto) {
  let h = 2166136261;
  for (const letra of String(texto)) h = Math.imul(h ^ letra.charCodeAt(0), 16777619);
  return (h ^ (h >>> 13)) >>> 0;
}

export function azar(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let v = Math.imul(s ^ (s >>> 15), 1 | s);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

export function rgb(color) {
  const n = parseInt(color.slice(1), 16);
  return [n >>> 16, (n >>> 8) & 255, n & 255];
}

export function mezclar(a, b, parte) {
  const x = rgb(a);
  const y = rgb(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * parte).toString(16).padStart(2, "0")).join("");
}

export function alfa(color, opacidad) {
  return "rgba(" + rgb(color).join(",") + "," + opacidad + ")";
}

export const aclarar = (color, parte) => mezclar(color, LUZ, parte);
export const oscurecer = (color, parte) => mezclar(color, TINTA, parte);

export function rampa(color) {
  return guardado("rampa" + color, () => [
    oscurecer(color, 0.74), oscurecer(color, 0.4), oscurecer(color, 0.17), color, aclarar(color, 0.26), aclarar(color, 0.58)
  ]);
}

export function crearLienzo(ancho, alto) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(ancho));
  c.height = Math.max(1, Math.round(alto));
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return { c, g };
}

export function rect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function desdeMapa(filas, paleta) {
  const { c, g } = crearLienzo(Math.max(...filas.map(f => f.length)), filas.length);
  filas.forEach((fila, y) => {
    for (let x = 0; x < fila.length; x++) if (paleta[fila[x]]) rect(g, x, y, 1, 1, paleta[fila[x]]);
  });
  return c;
}

export function silueta(origen, color) {
  const { c, g } = crearLienzo(origen.width, origen.height);
  g.drawImage(origen, 0, 0);
  g.globalCompositeOperation = "source-in";
  rect(g, 0, 0, c.width, c.height, color);
  return c;
}

export function contornear(origen, color) {
  const mancha = silueta(origen, color);
  const { c, g } = crearLienzo(origen.width + 2, origen.height + 2);
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(mancha, dx, dy);
  g.drawImage(origen, 1, 1);
  return c;
}

export function esfera(paleta, w, h, blando = 2.5, base = 3.4) {
  return guardado(["esfera", paleta[3], w, h, blando, base].join("|"), () => {
    const { c, g } = crearLienzo(w + 2, h + 2);
    const cx = (w - 1) / 2;
    const cy = (h - 1) / 2;
    const dentro = (x, y) => {
      const nx = Math.abs(x - cx) / (w / 2);
      const ny = (y - cy) / (h / 2);
      const e = ny < 0 ? blando : base;
      return Math.pow(nx, e) + Math.pow(Math.abs(ny), e) <= 1;
    };
    for (let y = -1; y <= h; y++) {
      for (let x = -1; x <= w; x++) {
        let tono = -1;
        if (dentro(x, y)) {
          const nx = (x - cx) / (w / 2);
          const ny = (y - cy) / (h / 2);
          const luz = -0.42 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - 0.8 * nx * nx - 0.8 * ny * ny));
          tono = luz > 0.93 ? 5 : luz > 0.7 ? 4 : luz > 0.22 ? 3 : luz > -0.12 ? 2 : 1;
          if (tono === 1 && nx > 0.5 && ny > 0.1 && ny < 0.75 && !dentro(x + 2, y)) tono = 3;
        } else if (dentro(x - 1, y) || dentro(x + 1, y) || dentro(x, y - 1) || dentro(x, y + 1)) {
          tono = 0;
        }
        if (tono >= 0) rect(g, x + 1, y + 1, 1, 1, paleta[tono]);
      }
    }
    return c;
  });
}

export function halo(radio, color, aplastado = 1) {
  return guardado(["halo", radio, color, aplastado].join("|"), () => {
    const alto = Math.max(1, Math.round(radio * aplastado));
    const { c, g } = crearLienzo(radio * 2, alto * 2);
    const datos = g.createImageData(c.width, c.height);
    const [r, v, a] = rgb(color);
    const trama = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const d = Math.hypot((x + 0.5 - radio) / radio, (y + 0.5 - alto) / alto);
        const fuerza = Math.max(0, 1 - d);
        const nivel = Math.min(1, Math.floor(Math.pow(fuerza, 1.35) * 26 + trama[(y % 4) * 4 + (x % 4)] / 16) / 26);
        const i = (y * c.width + x) * 4;
        datos.data[i] = r;
        datos.data[i + 1] = v;
        datos.data[i + 2] = a;
        datos.data[i + 3] = nivel * 255;
      }
    }
    g.putImageData(datos, 0, 0);
    return c;
  });
}

export function sombra(g, cx, cy, rx, ry, opacidad = 0.28) {
  g.fillStyle = alfa(TINTA, opacidad);
  for (let y = -ry; y <= ry; y++) {
    const medio = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5)))));
    g.fillRect(Math.round(cx - medio), Math.round(cy + y), medio * 2, 1);
  }
}

export function follaje(g, cx, cy, rx, ry, color, semilla) {
  const tonos = rampa(color);
  const dado = azar(semilla);
  const bultos = 9;
  const radios = Array.from({ length: bultos }, () => 0.82 + dado() * 0.26);
  for (let y = -Math.ceil(ry * 1.1); y <= ry * 1.1; y++) {
    for (let x = -Math.ceil(rx * 1.1); x <= rx * 1.1; x++) {
      const angulo = (Math.atan2(y / ry, x / rx) / (Math.PI * 2) + 1) * bultos;
      const parte = angulo % 1;
      const borde = radios[Math.floor(angulo) % bultos] + Math.sin(parte * Math.PI) * 0.1;
      const d = Math.hypot(x / rx, y / ry);
      if (d > borde) continue;
      const luz = -0.5 * (x / rx) - 0.75 * (y / ry) + (dado() - 0.5) * 0.9;
      const tono = d > borde - 1.2 / Math.max(rx, ry) && y > 0 ? 0 : luz > 0.75 ? 5 : luz > 0.35 ? 4 : luz > -0.2 ? 3 : luz > -0.6 ? 2 : 1;
      rect(g, cx + x, cy + y, 1, 1, tonos[tono]);
    }
  }
}

export function esAccesorioDeCabeza(nombre) {
  return PUESTOS_EN_CABEZA.has(nombre);
}

export function accesorioSuelto(nombre) {
  return guardado("acc" + nombre, () => {
    if (nombre === "audifonos" || nombre === "lentes") {
      const { c, g } = crearLienzo(34, 20);
      if (nombre === "audifonos") pintarAudifonos(g, 17, 5);
      else pintarLentes(g, 17, 6);
      return c;
    }
    return contornear(desdeMapa(MAPAS[nombre] || MAPAS.gorra, PALETA), TINTA);
  });
}

function pintarAudifonos(g, cx, y) {
  rect(g, cx - 9, y - 4, 18, 1, TINTA);
  rect(g, cx - 11, y - 3, 22, 4, TINTA);
  rect(g, cx - 13, y - 1, 5, 5, TINTA);
  rect(g, cx + 8, y - 1, 5, 5, TINTA);
  rect(g, cx - 9, y - 3, 18, 2, "#5b6280");
  rect(g, cx - 7, y - 3, 9, 1, "#a9b2d0");
  rect(g, cx - 12, y, 3, 4, "#5b6280");
  rect(g, cx + 9, y, 3, 4, "#4a5070");
  for (const lado of [-1, 1]) {
    const x = lado < 0 ? cx - 17 : cx + 11;
    rect(g, x, y + 4, 6, 10, TINTA);
    rect(g, x + 1, y + 3, 4, 12, TINTA);
    rect(g, x + 1, y + 4, 4, 10, lado < 0 ? "#ffb13d" : "#e08a24");
    rect(g, x + (lado < 0 ? 1 : 3), y + 5, 2, 8, lado < 0 ? "#ffd98a" : "#b8661a");
  }
  rect(g, cx - 13, y + 15, 2, 1, TINTA);
  rect(g, cx - 12, y + 16, 5, 1, TINTA);
  rect(g, cx - 7, y + 15, 3, 2, "#ea4f45");
}

function pintarLentes(g, cx, y) {
  for (const lado of [-10, 1]) {
    rect(g, cx + lado, y, 9, 8, TINTA);
    rect(g, cx + lado + 1, y + 1, 7, 6, "#d9f1ff");
    rect(g, cx + lado + 1, y + 1, 7, 1, "#ffffff");
  }
  rect(g, cx - 1, y + 2, 2, 2, TINTA);
  rect(g, cx - 13, y + 2, 3, 1, TINTA);
  rect(g, cx + 10, y + 2, 3, 1, TINTA);
}

function pintarOjos(g, cx, y, m, t, paleta) {
  const conLentes = m.accesorio === "lentes";
  if (conLentes) pintarLentes(g, cx, y - 2);
  const ciclo = (t + (m.semilla % 5000)) % (3400 + (m.semilla % 1700));
  const parpadea = !m.quieto && (ciclo < 110 || (m.semilla % 3 === 0 && ciclo > 230 && ciclo < 320));
  const izquierdo = cx - 7;
  const derecho = cx + 4;
  const ojo = "#231a2e";
  if (m.estado === "dormido") {
    for (const x of [izquierdo - 1, derecho - 1]) {
      rect(g, x, y + 1, 1, 1, ojo);
      rect(g, x + 1, y + 2, 3, 1, ojo);
      rect(g, x + 4, y + 1, 1, 1, ojo);
    }
    rect(g, cx - 1, y + 5, 2, 2, paleta[0]);
    return;
  }
  if (parpadea) {
    rect(g, izquierdo - 1, y + 2, 4, 1, ojo);
    rect(g, derecho, y + 2, 4, 1, ojo);
  } else {
    const alto = m.estado === "espera" ? 5 : 4;
    const mira = m.estado === "trabajando" ? 1 : 0;
    for (const x of [izquierdo, derecho]) {
      rect(g, x + mira, y, 3, alto, ojo);
      rect(g, x + mira, y, 1, 2, "#ffffff");
      rect(g, x + mira + 2, y + alto - 1, 1, 1, "#7a6a8c");
    }
    if (m.estado === "bloqueado") {
      rect(g, izquierdo - 1, y - 2, 2, 1, ojo);
      rect(g, izquierdo + 1, y - 3, 2, 1, ojo);
      rect(g, derecho + 2, y - 2, 2, 1, ojo);
      rect(g, derecho, y - 3, 2, 1, ojo);
    }
  }
  if (!conLentes) {
    rect(g, izquierdo - 3, y + 5, 3, 2, mezclar(paleta[4], "#ff7d92", 0.6));
    rect(g, derecho + 3, y + 5, 3, 2, mezclar(paleta[3], "#ff7d92", 0.55));
  }
  const boca = paleta[0];
  if (m.estado === "bloqueado") {
    rect(g, cx - 2, y + 6, 4, 1, boca);
    rect(g, cx - 3, y + 7, 1, 1, boca);
    rect(g, cx + 2, y + 7, 1, 1, boca);
  } else if (m.estado === "espera") {
    rect(g, cx - 1, y + 6, 3, 3, boca);
    rect(g, cx, y + 8, 1, 1, "#ff7d8c");
  } else {
    rect(g, cx - 2, y + 5, 1, 1, boca);
    rect(g, cx - 1, y + 6, 3, 1, boca);
    rect(g, cx + 2, y + 5, 1, 1, boca);
  }
}

function pintarChispa(g, cx, y, m, t) {
  const apagada = m.estado === "dormido" || m.estado === "bloqueado";
  const cuadro = m.quieto || apagada ? 1 : Math.floor(t / 190 + m.semilla) % 3;
  const colores = apagada ? { 1: "#b0705a", 2: "#e0b48a" } : { 1: "#f0703c", 2: "#fff0b8" };
  rect(g, cx - 1, y + 7, 2, 3, "#8c3f2a");
  g.drawImage(guardado("chispa" + cuadro + apagada, () => desdeMapa(CHISPAS[cuadro], colores)), Math.round(cx - 4), Math.round(y));
}

function mano(g, x, y, paleta) {
  g.drawImage(esfera(paleta, 6, 5, 2.2, 2.2), Math.round(x), Math.round(y));
}

function mesa(paleta) {
  return guardado("mesa" + paleta[3], () => {
    const { c, g } = crearLienzo(62, 26);
    const madera = rampa("#c98a55");
    rect(g, 1, 0, 60, 13, madera[0]);
    rect(g, 2, 1, 58, 11, madera[4]);
    rect(g, 2, 1, 58, 1, madera[5]);
    rect(g, 2, 9, 58, 2, madera[3]);
    for (const [x, y, w] of [[6, 4, 14], [24, 7, 18], [34, 3, 9], [8, 8, 8]]) rect(g, x, y, w, 1, mezclar(madera[4], madera[3], 0.7));
    rect(g, 1, 11, 60, 2, madera[2]);
    rect(g, 2, 13, 58, 11, madera[0]);
    rect(g, 3, 13, 56, 10, oscurecer(paleta[3], 0.52));
    rect(g, 3, 13, 56, 1, oscurecer(paleta[3], 0.68));
    rect(g, 3, 22, 56, 1, oscurecer(paleta[3], 0.3));
    rect(g, 2, 24, 4, 2, madera[0]);
    rect(g, 56, 24, 4, 2, madera[0]);
    return c;
  });
}

function pintarPantalla(g, x, y, m, t, paleta) {
  rect(g, x + 8, y + 15, 5, 5, "#3a3650");
  rect(g, x + 5, y + 19, 11, 2, "#231e33");
  rect(g, x + 5, y + 19, 11, 1, "#5b5678");
  rect(g, x - 1, y - 1, 23, 17, "#1c1729");
  rect(g, x, y, 21, 15, "#4a4562");
  rect(g, x, y, 21, 1, "#7b7698");
  rect(g, x + 1, y + 1, 19, 12, "#1c1729");
  const px = x + 2;
  const py = y + 2;
  const apagada = m.pausa || m.estado === "dormido";
  if (apagada) {
    rect(g, px, py, 17, 10, "#201d30");
    rect(g, px + 1, py + 1, 5, 1, "#38334f");
    rect(g, px + 1, py + 2, 2, 1, "#38334f");
    if (!m.pausa) {
      const r = m.quieto ? 5 : Math.abs(((t / 260 + m.semilla) % 24) - 12);
      rect(g, px + 2 + r, py + 4, 2, 2, "#6d76b8");
      rect(g, px + 3 + r, py + 4, 1, 1, "#201d30");
    }
    rect(g, x + 18, y + 13, 1, 1, m.pausa ? "#e24b4a" : "#d8902a");
    return;
  }
  if (m.estado === "trabajando") {
    rect(g, px, py, 17, 10, "#14263a");
    const avance = m.quieto ? 0 : Math.floor(t / 210) + (m.semilla % 40);
    const tonos = ["#7df0c4", aclarar(paleta[3], 0.45), "#ffd257", "#8fd0ff"];
    for (let i = 0; i < 5; i++) {
      const linea = avance + i;
      const dado = hash("l" + linea + m.semilla);
      const sangria = (dado % 3) * 2;
      const largo = 4 + (dado >>> 4) % 7;
      const visible = i === 4 && !m.quieto ? Math.min(largo, Math.floor((t % 210) / 26)) : largo;
      rect(g, px + 1 + sangria, py + 1 + i * 2, visible, 1, tonos[(dado >>> 8) % 4]);
      if (i < 4 && dado % 4) rect(g, px + 2 + sangria + largo, py + 1 + i * 2, 2, 1, tonos[(dado >>> 11) % 4]);
    }
    rect(g, x + 18, y + 13, 1, 1, "#6fe08a");
  } else if (m.estado === "espera") {
    rect(g, px, py, 17, 10, "#ffb938");
    rect(g, px, py, 17, 2, "#fff0b8");
    rect(g, px + 2, py + 4, 13, 1, "#8a4a10");
    const activo = m.quieto || Math.floor(t / 420) % 2;
    rect(g, px + 2, py + 6, 6, 3, activo ? "#2f8043" : "#6fce52");
    rect(g, px + 10, py + 6, 5, 3, "#a86a1c");
    rect(g, x + 18, y + 13, 1, 1, "#ffd257");
  } else {
    rect(g, px, py, 17, 10, "#b3273a");
    rect(g, px, py, 17, 1, "#ff8a7a");
    for (let i = 0; i < 6; i++) {
      rect(g, px + 5 + i, py + 2 + i, 2, 1, "#fff1ea");
      rect(g, px + 10 - i, py + 2 + i, 2, 1, "#fff1ea");
    }
    rect(g, x + 18, y + 13, 1, 1, "#ff5a4a");
  }
}

function utiles(g, x, y, m) {
  rect(g, x + 17, y + 27, 17, 5, "#2b2740");
  rect(g, x + 17, y + 27, 17, 4, "#e3e1ee");
  for (let i = 0; i < 7; i++) {
    rect(g, x + 18 + i * 2, y + 28, 1, 1, "#9a98b4");
    rect(g, x + 19 + i * 2, y + 29, 1, 1, "#9a98b4");
  }
  if (m.semilla % 2) {
    rect(g, x + 38, y + 24, 6, 8, TINTA);
    rect(g, x + 44, y + 26, 2, 4, TINTA);
    rect(g, x + 44, y + 27, 1, 2, m.paleta[4]);
    rect(g, x + 39, y + 25, 4, 5, aclarar(m.paleta[3], 0.35));
    rect(g, x + 39, y + 25, 4, 1, "#5a3524");
  } else {
    rect(g, x + 36, y + 27, 7, 5, "#6e5a4a");
    rect(g, x + 36, y + 26, 7, 5, "#fffaf0");
    rect(g, x + 37, y + 27, 4, 1, "#a7a2b8");
    rect(g, x + 37, y + 29, 5, 1, "#a7a2b8");
  }
}

function sabana(paleta) {
  return guardado("sabana" + paleta[3], () => {
    const { c, g } = crearLienzo(64, 34);
    const tela = rampa(mezclar("#e6e0e6", paleta[4], 0.14));
    const cima = [];
    for (let x = 0; x < 64; x++) {
      const nx = (x - 25) / 15.5;
      const mascota = Math.abs(nx) < 1 ? 23 - 20 * Math.pow(1 - Math.pow(Math.abs(nx), 2.6), 0.42) : 24;
      const pantalla = x > 39 && x < 63 ? 6 + Math.max(0, 42 - x) * 2 + Math.max(0, x - 60) * 2 : 24;
      cima.push(Math.min(mascota, pantalla, 20 + (x < 5 ? 5 - x : 0)));
    }
    const suave = cima.map((_, x) => (cima[Math.max(0, x - 1)] + cima[x] * 2 + cima[Math.min(63, x + 1)]) / 4);
    for (let x = 1; x < 63; x++) {
      const arriba = Math.round(suave[x]);
      const abajo = 30 + Math.round(Math.sin(x * 0.55) * 1.4);
      const pendiente = suave[Math.min(63, x + 2)] - suave[Math.max(0, x - 2)];
      const pliegue = Math.sin(x * 0.55 + 1.2) + Math.sin(x * 0.23) * 0.7;
      for (let y = arriba; y <= abajo; y++) {
        const hondo = (y - arriba) / 14;
        const luz = 0.55 - hondo * 0.28 - pendiente * 0.11 + pliegue * Math.min(0.34, hondo * 0.4);
        const tono = y === arriba ? 5 : luz > 0.62 ? 5 : luz > 0.3 ? 4 : luz > 0.02 ? 3 : luz > -0.25 ? 2 : 1;
        rect(g, x, y, 1, 1, tonos(tela, tono));
      }
    }
    return contornear(c, "#4b4260");
  });
}

function tonos(tela, tono) {
  return [tela[0], mezclar(tela[1], "#8d86b0", 0.5), mezclar(tela[2], "#b9b3d2", 0.5), tela[3], tela[4], "#fffdf8"][tono];
}

function trazarBrazo(g, x, y, largo, paleta) {
  rect(g, x - 1, y, 6, largo, paleta[0]);
  rect(g, x, y, 4, largo, paleta[3]);
  rect(g, x, y, 1, largo, paleta[4]);
  rect(g, x + 3, y, 1, largo, paleta[2]);
}

export function pintarMascota(g, x, y, m, t) {
  const p = m.paleta;
  const tiempo = m.quieto ? 0 : t + (m.semilla % 1000);
  const cx = x + 25;
  if (m.estado === "dormido") {
    const infla = m.quieto ? 0 : Math.round((Math.sin(tiempo / 900) + 1) * 0.9);
    const alto = 16 + infla;
    const arriba = y + 30 - alto;
    g.drawImage(esfera(p, 31, alto, 2.4, 3), cx - 17, arriba);
    pintarOjos(g, cx - 1, arriba + 6, m, t, p);
    const chispa = (ALTURA_CHISPA[m.accesorio] || 0);
    pintarChispa(g, cx, arriba - 7 - chispa, m, t);
    pintarEnCabeza(g, cx, arriba, m);
    mano(g, cx - 19, y + 25, p);
    mano(g, cx + 9, y + 26, p);
    return;
  }
  const trabaja = m.estado === "trabajando";
  const compas = trabaja ? Math.floor(tiempo / 150) : Math.floor(tiempo / 620);
  const aplasta = m.quieto ? 0 : trabaja ? [0, 1, 1, 0][compas % 4] : m.estado === "espera" ? [0, 1, 2, 1, 0, -1][Math.floor(tiempo / 90) % 6] : compas % 2;
  const alto = 23 - aplasta;
  const ancho = 27 + Math.max(-1, aplasta);
  const arriba = y + 23 - alto;
  const tiembla = m.estado === "bloqueado" && !m.quieto && Math.floor(tiempo / 70) % 14 < 4 ? Math.floor(tiempo / 70) % 2 : 0;
  g.drawImage(esfera(p, ancho, alto), Math.round(cx - ancho / 2) - 1 + tiembla, arriba - 1);
  pintarOjos(g, cx + tiembla, arriba + 9, m, t, p);
  pintarChispa(g, cx + tiembla, arriba - 8 - (ALTURA_CHISPA[m.accesorio] || 0), m, t);
  pintarEnCabeza(g, cx + tiembla, arriba, m);
}

function pintarEnCabeza(g, cx, arriba, m) {
  if (m.accesorio === "audifonos") pintarAudifonos(g, cx, arriba + 2);
  else if (esAccesorioDeCabeza(m.accesorio) && m.accesorio !== "lentes") {
    const pieza = accesorioSuelto(m.accesorio);
    g.drawImage(pieza, Math.round(cx - pieza.width / 2), arriba - pieza.height + 5);
  }
}

export function pintarPuesto(g, x, y, m, t) {
  const p = m.paleta;
  const tiempo = m.quieto ? 0 : t + (m.semilla % 1000);
  sombra(g, x + 32, y + 46, 31, 3, 0.3);
  if (m.estado === "sin_configurar") {
    g.drawImage(mesa(p), x + 1, y + 21);
    g.drawImage(sabana(p), x - 1, y + 1);
    rect(g, x + 24, y - 1, 2, 4, "#6b5a5a");
    g.drawImage(guardado("chispaGris", () => desdeMapa(CHISPAS[1], { 1: "#9a8a94", 2: "#d8ccd2" })), x + 21, y - 6);
    const enCabeza = esAccesorioDeCabeza(m.accesorio);
    const pieza = accesorioSuelto(m.accesorio);
    if (m.accesorio === "audifonos") g.drawImage(pieza, x + 8, y);
    else if (m.accesorio === "lentes") g.drawImage(pieza, x + 8, y + 5);
    else if (enCabeza) g.drawImage(pieza, Math.round(x + 25 - pieza.width / 2), y - 4);
    else g.drawImage(pieza, x - 1, y + 31 - pieza.height);
    return;
  }
  if (m.estado !== "dormido") pintarMascota(g, x, y, m, t);
  g.drawImage(mesa(p), x + 1, y + 21);
  pintarPantalla(g, x + 41, y + 5, m, t, p);
  utiles(g, x, y, m);
  if (m.estado === "dormido") pintarMascota(g, x, y, m, t);
  if (!esAccesorioDeCabeza(m.accesorio)) {
    const pieza = accesorioSuelto(m.accesorio);
    const brinco = m.estado === "espera" && !m.quieto ? Math.floor(tiempo / 180) % 2 : 0;
    g.drawImage(pieza, x - 1, y + 31 - pieza.height - brinco);
    if (m.estado === "espera" || m.estado === "bloqueado") mano(g, x + 7, y + 23 - brinco, p);
  } else if (m.estado === "espera" || m.estado === "bloqueado") {
    mano(g, x + 9, y + 23, p);
  }
  if (m.estado === "trabajando") {
    const golpe = m.quieto ? 0 : Math.floor(tiempo / 110) % 4;
    mano(g, x + 16, y + 23 - (golpe === 0 ? 2 : 0), p);
    mano(g, x + 27, y + 23 - (golpe === 2 ? 2 : 0), p);
  }
  if (m.estado === "bloqueado") {
    mano(g, x + 32, y + 23, p);
    for (let i = 0; i < 60; i++) {
      for (let j = 0; j < 4; j++) rect(g, x + 2 + i, y + 32 + j, 1, 1, (i + j) % 8 < 4 ? "#ffd257" : "#231a33");
    }
    const giro = m.quieto ? 0 : Math.floor(t / 130) % 4;
    rect(g, x + 47, y - 3, 9, 8, TINTA);
    rect(g, x + 46, y + 3, 11, 2, "#4d5268");
    rect(g, x + 48, y - 2, 7, 5, "#d8323a");
    rect(g, x + 48 + [0, 2, 4, 2][giro], y - 2, 3, 5, "#ffb0a0");
  }
  if (m.estado === "espera") {
    const saludo = m.quieto ? 0 : [0, 1, 2, 1][Math.floor(tiempo / 140) % 4];
    trazarBrazo(g, x + 35 + (saludo > 1 ? 1 : 0), y + 5, 14, p);
    mano(g, x + 32 + saludo * 2, y, p);
  }
}

export function pintarAviso(g, x, y, m, t) {
  const tiempo = m.quieto ? 900 : t + (m.semilla % 3000);
  if (m.pausa && m.estado === "trabajando") return;
  if (m.accesorio === "linterna" && (m.estado === "trabajando" || m.estado === "espera")) {
    for (let i = 0; i < 16; i++) rect(g, x + 1 - i * 0.35, y + 15 - i, 10 + i * 0.7, 1, "rgba(255,240,170," + (0.5 - i * 0.03).toFixed(2) + ")");
  }
  if (m.estado === "trabajando") {
    const color = "#7df0d0";
    for (let i = 0; i < 4; i++) {
      const vida = ((tiempo + i * 430) % 1720) / 1720;
      const vuelta = Math.floor((tiempo + i * 430) / 1720);
      const dado = hash("g" + vuelta + i + m.semilla);
      if (vida > 0.92) continue;
      g.globalAlpha = vida > 0.7 ? 0.55 : 1;
      const px = x + 44 + (dado % 13) + Math.sin(vida * 6 + i) * 2;
      const py = y + 2 - vida * 19;
      const nombre = NOMBRES_GLIFOS[(dado >>> 5) % NOMBRES_GLIFOS.length];
      const tinte = i % 2 ? "#f2fff8" : color;
      const pieza = guardado("glifo" + nombre + tinte, () => contornear(desdeMapa(GLIFOS[nombre], { 1: tinte }), TINTA));
      g.drawImage(pieza, Math.round(px - 1), Math.round(py - 1));
    }
    g.globalAlpha = 1;
  } else if (m.estado === "dormido") {
    for (let i = 0; i < 3; i++) {
      const vida = ((tiempo + i * 900) % 2700) / 2700;
      const talla = vida < 0.33 ? 0 : vida < 0.66 ? 1 : 2;
      const px = x + 34 + vida * 9 + Math.sin(vida * 9) * 1.5;
      const py = y + 9 - vida * 21;
      g.globalAlpha = vida > 0.85 ? 0.5 : 1;
      g.drawImage(guardado("zeta" + talla, () => contornear(desdeMapa(ZETAS[talla], { 1: "#eef1ff" }), TINTA)), Math.round(px - 1), Math.round(py - 1));
    }
    g.globalAlpha = 1;
  } else if (m.estado === "espera") {
    const alza = m.quieto ? 0 : Math.round(Math.abs(Math.sin(tiempo / 230)) * 3);
    const bx = x + 45;
    const by = y - 13 - alza;
    rect(g, bx, by + 1, 15, 14, TINTA);
    rect(g, bx + 1, by, 13, 16, TINTA);
    rect(g, bx + 3, by + 15, 5, 3, TINTA);
    rect(g, bx + 1, by + 1, 13, 14, "#ffc53d");
    rect(g, bx + 1, by + 1, 13, 2, "#fff0b8");
    rect(g, bx + 4, by + 15, 3, 1, "#ffc53d");
    rect(g, bx + 6, by + 4, 3, 6, TINTA);
    rect(g, bx + 6, by + 11, 3, 2, TINTA);
  } else if (m.estado === "bloqueado") {
    const bx = x + 28;
    const by = y - 14;
    const color = m.quieto || Math.floor(t / 380) % 2 ? "#ea3f45" : "#b3273a";
    rect(g, bx + 3, by, 7, 13, TINTA);
    rect(g, bx, by + 3, 13, 7, TINTA);
    rect(g, bx + 1, by + 1, 11, 11, TINTA);
    rect(g, bx + 3, by + 1, 7, 11, color);
    rect(g, bx + 1, by + 3, 11, 7, color);
    rect(g, bx + 2, by + 2, 9, 9, color);
    rect(g, bx + 3, by + 5, 7, 3, "#fffaf0");
  } else {
    rect(g, x + 48, y + 13, 9, 11, "#4b4260");
    rect(g, x + 49, y + 14, 7, 9, "#f8e6bd");
    rect(g, x + 51, y + 15, 3, 1, "#4b4260");
    rect(g, x + 53, y + 16, 1, 2, "#4b4260");
    rect(g, x + 52, y + 18, 1, 1, "#4b4260");
    rect(g, x + 52, y + 20, 1, 1, "#4b4260");
  }
}

export function brilloDe(m) {
  if (m.pausa) return null;
  return { trabajando: "#4fd8c4", espera: "#ffb02e", bloqueado: "#ff3b3b" }[m.estado] || null;
}

const AVION = {
  derecha: [
    "ww................", ".wwwww............", "..wwwwwwww........", "...wwwwwwwwwww....", "....wwwwwwwwwwwww.", ".....ggggggggwwwww",
    "....gwwwwwwwggG...", "....gggwwwGG......", "...gGGgG..........", "...GGG............", "...G.............."
  ],
  sobre: ["cccccccccccc", "cYccccccccYc", "ccYccccccYcc", "cccYccccYccc", "ccccYrrYcccc", "ccccrrrrcccc", "cccccrrccccc", "cccccccccccc"]
};

export function avion(haciaIzquierda) {
  return guardado("avion" + haciaIzquierda, () => {
    const base = contornear(desdeMapa(AVION.derecha, PALETA), TINTA);
    if (!haciaIzquierda) return base;
    const { c, g } = crearLienzo(base.width, base.height);
    g.translate(c.width, 0);
    g.scale(-1, 1);
    g.drawImage(base, 0, 0);
    return c;
  });
}

export function sobre() {
  return guardado("sobre", () => contornear(desdeMapa(AVION.sobre, PALETA), TINTA));
}

const ICONOS = {
  trabajando: ["1......", "111....", "11111..", "1111111", "11111..", "111....", "1......"],
  espera: ["...1...", "..111..", "..1.1..", ".11.11.", ".11111.", "111.111", "1111111"],
  dormido: ["..111..", ".11....", "11.....", "11.....", "11....1", ".11111.", "..111.."],
  bloqueado: [".11111.", "1111111", "1111111", "1.....1", "1111111", "1111111", ".11111."],
  sin_configurar: ["1.1.1.1", ".......", "1.....1", ".......", "1.....1", ".......", "1.1.1.1"]
};
const COLOR_ESTADO = { trabajando: "#7df0b0", espera: "#ffcb4a", dormido: "#b9c0ea", bloqueado: "#ff8078", sin_configurar: "#cfc6d4" };

export function iconoEstado(estado) {
  return guardado("icono" + estado, () => desdeMapa(ICONOS[estado] || ICONOS.dormido, { 1: COLOR_ESTADO[estado] || COLOR_ESTADO.dormido }));
}
