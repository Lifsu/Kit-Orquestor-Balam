import {
  aclarar, alfa, avion, brilloDe, crearLienzo, halo, hash, iconoEstado, mezclar, oscurecer, pintarAviso, pintarPuesto, rampa, rect, rgb,
  sobre, sombra
} from "/arte.js";
import {
  cieloA, MEDIDAS, pintarCapa, pintarCuarto, pintarExterior, pintarPasillo, pintarPretil, pintarSeto
} from "/entorno.js";

const TINTA = "#231a33";
const BORDE = 8;
const LETRA = "\"Segoe UI\", system-ui, -apple-system, Roboto, sans-serif";
const NOMBRES_ESTADO = { trabajando: "trabajando", espera: "esperando aprobación", dormido: "dormidos", bloqueado: "bloqueados", sin_configurar: "sin configurar" };
const VIAJE = 2100;
const PASO_CUADRO = 32;

function mismo(a, b) {
  if (!a || !b) return a === b || (!a && !b);
  return a.tipo === b.tipo && a.agente === b.agente && a.carpeta === b.carpeta;
}

function anchoMinimo(roles, filas) {
  return Math.max(78, Math.ceil(roles / filas) * MEDIDAS.celdaAncho + 8);
}

function altoFila(filas) {
  return MEDIDAS.capa + MEDIDAS.muro + MEDIDAS.margen + filas * MEDIDAS.celdaAlto + MEDIDAS.pretil - 6;
}

function costoFila(grupo, disponible) {
  const libre = disponible - grupo.length * MEDIDAS.capa;
  const tope = Math.max(...grupo.map(d => Math.max(1, d.roles.length)));
  for (let filas = 1; filas <= tope; filas++) {
    const usado = grupo.reduce((a, d) => a + anchoMinimo(d.roles.length || 1, filas), 0);
    if (usado <= libre) {
      const sobra = (libre - usado) / libre;
      return { filas, costo: altoFila(filas) + 18 + 40 * (filas - 1) ** 2 + Math.max(0, sobra - 0.35) * 90 };
    }
  }
  return grupo.length === 1 ? { filas: tope, costo: altoFila(tope) + 18 } : null;
}

function partirEnFilas(deptos, disponible) {
  const n = deptos.length;
  const mejor = Array.from({ length: n + 1 }, () => ({ costo: Infinity }));
  mejor[n] = { costo: 0 };
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const fila = costoFila(deptos.slice(i, j), disponible);
      if (!fila) break;
      const costo = fila.costo + mejor[j].costo;
      if (costo < mejor[i].costo) mejor[i] = { costo, hasta: j, filas: fila.filas };
    }
  }
  const filas = [];
  for (let i = 0; i < n; i = mejor[i].hasta) filas.push({ deptos: deptos.slice(i, mejor[i].hasta), filas: mejor[i].filas });
  return filas;
}

function repartirAnchos(fila, libre) {
  const anchos = fila.deptos.map(d => anchoMinimo(d.roles.length || 1, fila.filas));
  let sobra = libre - anchos.reduce((a, b) => a + b, 0);
  const deseos = fila.deptos.map((d, i) => {
    const n = d.roles.length || 1;
    if (n === 1) return 62;
    const columnas = Math.floor((anchos[i] - 8) / MEDIDAS.celdaAncho);
    return columnas < Math.min(n, 2) ? MEDIDAS.celdaAncho : n % columnas ? 0 : 34;
  });
  fila.deptos.forEach((_, i) => {
    const suma = Math.min(sobra, deseos[i]);
    anchos[i] += Math.max(0, suma);
    sobra -= Math.max(0, suma);
  });
  const total = anchos.reduce((a, b) => a + b, 0);
  let resto = sobra;
  anchos.forEach((w, i) => {
    const suma = i === anchos.length - 1 ? resto : Math.floor((sobra * w) / total);
    anchos[i] += suma;
    resto -= suma;
  });
  return anchos;
}

function acomodarPuestos(cuarto) {
  const { celdaAncho, celdaAlto, capa, muro, margen } = MEDIDAS;
  const roles = cuarto.roles;
  const n = Math.max(1, roles.length);
  const maximo = Math.max(1, Math.floor((cuarto.w - 8) / celdaAncho));
  const columnas = Math.min(maximo, Math.max(Math.ceil(n / cuarto.filas), Math.min(n, 2)));
  const libre = cuarto.w - 8 - columnas * celdaAncho;
  const franja = libre >= 26 ? Math.max(26, Math.min(libre, libre - Math.min(libre - 26, columnas * 8))) : 0;
  const paso = (cuarto.w - 8 - franja) / columnas;
  const arriba = cuarto.y + capa + muro + margen;
  const filasUsadas = Math.ceil(n / columnas);
  const celda = (i, f) => ({ x: Math.round(cuarto.x + 4 + i * paso + (paso - celdaAncho) / 2), y: arriba + f * (celdaAlto + cuarto.aire) });
  cuarto.celdas = roles.map((r, i) => ({ ...celda(i % columnas, Math.floor(i / columnas)), agente: r.agente, rol: r.rol }));
  if (!cuarto.celdas.length) cuarto.celdas.push({ ...celda(0, 0), agente: null, rol: "" });
  cuarto.huecos = [];
  for (let f = 0; f < cuarto.filas; f++) {
    const desde = f < filasUsadas ? Math.min(columnas, Math.max(0, n - f * columnas)) : 0;
    const x = desde === 0 ? cuarto.x + 4 : cuarto.x + 4 + desde * paso;
    const w = cuarto.x + cuarto.w - 4 - x;
    if (w >= 18) cuarto.huecos.push({ x, y: arriba + f * (celdaAlto + cuarto.aire) + 4, w, h: 46 });
  }
}

function planear(deptos, anchoArte, altoArte) {
  const { capa, muro, pretil, pasillo, celdaAncho } = MEDIDAS;
  const W = anchoArte - BORDE * 2;
  const galeria = Math.min(MEDIDAS.galeria, W - capa * 3 - celdaAncho * 2 - 8);
  let filas = partirEnFilas(deptos, W - capa);
  let apilado = filas.length > 1 && filas.every(f => f.deptos.length === 1);
  const conGaleria = galeria >= 12 && (apilado || filas.length > 2);
  if (conGaleria) {
    filas = partirEnFilas(deptos, W - capa * 2 - galeria);
    apilado = filas.every(f => f.deptos.length === 1);
  }
  const pasillosTras = i => !apilado && i % 2 === 0;
  const necesario = filas.reduce((a, f, i) => a + altoFila(f.filas) + (pasillosTras(i) ? pasillo : 0), 0)
    + (pasillosTras(filas.length - 1) ? pretil : 0) + BORDE + 10;
  const sobra = Math.max(0, altoArte - necesario);
  const lineas = filas.reduce((a, f) => a + f.filas, 0) || 1;
  const aire = Math.min(12, Math.floor(sobra / lineas));
  const alto = necesario + aire * lineas;
  const y0 = BORDE + Math.floor(Math.max(0, altoArte - alto) * 0.3);
  const x0 = BORDE;
  const xCuartos = x0 + capa + (conGaleria ? galeria + capa : 0);
  const cuartos = [];
  const pasillos = [];
  const capas = [];
  let y = y0;
  filas.forEach((fila, i) => {
    const h = altoFila(fila.filas) + aire * fila.filas;
    const libre = x0 + W - xCuartos - fila.deptos.length * capa;
    const anchos = repartirAnchos(fila, libre);
    let x = xCuartos;
    fila.deptos.forEach((d, j) => {
      const cuarto = {
        carpeta: d.carpeta, nombre: d.nombre, configurado: d.configurado, roles: d.roles, filas: fila.filas, aire, x, y, w: anchos[j], h,
        puerta: apilado ? "lado" : i % 2 ? "arriba" : "abajo", fila: i
      };
      acomodarPuestos(cuarto);
      cuartos.push(cuarto);
      capas.push([x + anchos[j], y, capa, h]);
      x += anchos[j] + capa;
    });
    capas.push([xCuartos - capa, y, capa, h]);
    y += h;
    if (pasillosTras(i)) {
      const px = conGaleria ? xCuartos - capa : x0 + capa;
      pasillos.push({ x: px, y, w: x0 + W - capa - px, h: pasillo });
      capas.push([x0 + W - capa, y, capa, pasillo + (i === filas.length - 1 ? pretil : 0)]);
      if (!conGaleria) capas.push([x0, y, capa, pasillo + (i === filas.length - 1 ? pretil : 0)]);
      y += pasillo;
      if (i === filas.length - 1) y += pretil;
    }
  });
  const edificio = { x: x0, y: y0, w: W, h: y - y0 };
  let gal = null;
  if (conGaleria) {
    gal = { x: x0 + capa, y: y0 + capa + muro, w: galeria, h: y - y0 - capa - muro - pretil };
    capas.push([x0, y0, capa, y - y0]);
  }
  return { cuartos, pasillos, capas, galeria: gal, edificio, alto: Math.max(alto, altoArte), apilado };
}

export function crearEscena(canvas, opciones = {}) {
  const { alSeleccionar = () => {}, alPasar = () => {}, ahora = () => new Date() } = opciones;
  const ctx = canvas.getContext("2d");
  const padre = canvas.parentElement;
  const consultaQuieto = matchMedia("(prefers-reduced-motion: reduce)");
  const consultaOscuro = matchMedia("(prefers-color-scheme: dark)");
  const temporal = crearLienzo(92, 84);
  const contorno = crearLienzo(94, 86);

  let datos = null;
  let plan = null;
  let capaBase = null;
  let capaLuz = null;
  let capaRayos = null;
  let cuadro = null;
  let letreros = null;
  let ambiente = null;
  let escala = 2;
  let dpr = 1;
  let medida = "";
  let firmaPlan = "";
  let firmaLuz = "";
  let letrerosSucios = true;
  let seleccion = null;
  let sobreElla = null;
  let globoActual = null;
  let envios = [];
  let vistos = null;
  let pedido = 0;
  let repaso = 0;
  let pintados = 0;
  let ultimo = 0;
  let visible = true;
  let destruida = false;
  const estaciones = new Map();
  const rotuloPropio = !canvas.hasAttribute("aria-label");
  const costos = [];

  function estiloDe(carpeta) {
    const estilos = datos.estilos || {};
    if (carpeta === "_sueltos") return { color: "#8d8796", oscuro: "#5c5668", piso: "#efecec" };
    const propio = (estilos.departamentos || {})[carpeta];
    const libre = estilos.paleta_libre || [];
    const base = propio && propio.color ? propio : libre.length ? libre[hash(carpeta) % libre.length] : { color: "#8d8796" };
    return { color: base.color, oscuro: base.oscuro || oscurecer(base.color, 0.4), piso: base.piso || aclarar(base.color, 0.8) };
  }

  function accesorioDe(agente) {
    const estilos = datos.estilos || {};
    const catalogo = estilos.catalogo && estilos.catalogo.length ? estilos.catalogo : ["gorra"];
    return (estilos.accesorios || {})[agente] || catalogo[hash(agente) % catalogo.length];
  }

  function estadoDe(agente) {
    return ((datos.estado || {})[agente] || {}).estado || "dormido";
  }

  function horaActual() {
    const f = ahora();
    return f.getHours() + f.getMinutes() / 60;
  }

  function anchoInterior() {
    const estilo = getComputedStyle(padre);
    return padre.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  }

  function medirPadre() {
    const estilo = getComputedStyle(padre);
    const desplazado = padre.scrollTop;
    const previo = [canvas.style.height, canvas.style.width];
    canvas.style.height = "0px";
    canvas.style.width = "0px";
    const ancho = anchoInterior();
    const alto = padre.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom);
    canvas.style.height = previo[0];
    canvas.style.width = previo[1];
    padre.scrollTop = desplazado;
    return { ancho: Math.max(240, Math.floor(ancho)), alto: alto > 160 ? Math.floor(alto) : 0 };
  }

  function elegirEscala(deptos, caja) {
    const minimo = Math.max(1, Math.ceil(1.6 * dpr - 0.01));
    const comodo = Math.max(minimo, Math.round(2 * dpr));
    if (caja.alto) {
      for (let z = Math.floor(4 * dpr); z >= minimo; z--) {
        const ancho = Math.ceil((caja.ancho * dpr) / z);
        if (ancho < 190) continue;
        const p = planear(deptos, ancho, 0);
        if ((p.alto * z) / dpr <= caja.alto + 1) return z;
      }
    } else {
      const amplio = Math.floor(3 * dpr);
      if ((caja.ancho * dpr) / amplio >= 640) return amplio;
    }
    return comodo;
  }

  function recalcular() {
    if (!datos || destruida) return;
    dpr = window.devicePixelRatio || 1;
    const caja = medirPadre();
    const deptos = datos.equipo.departamentos;
    const firma = JSON.stringify([caja, dpr, consultaOscuro.matches, deptos.map(d => [d.carpeta, d.nombre, d.configurado, d.roles.map(r => [r.agente, r.rol])]), datos.estilos]);
    if (firma === medida) return;
    medida = firma;
    escala = elegirEscala(deptos, caja);
    const desplazado = padre.scrollTop;
    canvas.style.display = "block";
    let anchoReal = 0;
    let anchoArte = 0;
    let altoReal = 0;
    const encajar = ancho => {
      anchoReal = Math.floor(ancho * dpr);
      anchoArte = Math.ceil(anchoReal / escala);
      plan = planear(deptos, anchoArte, Math.floor((caja.alto * dpr) / escala));
      altoReal = Math.max(Math.floor(caja.alto * dpr), plan.alto * escala);
      canvas.style.width = "0px";
      canvas.style.height = altoReal / dpr + "px";
      const visibleAhora = Math.floor(anchoInterior());
      canvas.style.width = ancho + "px";
      return visibleAhora;
    };
    const conBarra = encajar(caja.ancho);
    if (conBarra < caja.ancho && conBarra >= 240) encajar(conBarra);
    padre.scrollTop = desplazado;
    canvas.width = anchoReal;
    canvas.height = altoReal;
    plan.w = anchoArte;
    plan.h = Math.ceil(altoReal / escala);
    for (const c of plan.cuartos) c.estilo = estiloDe(c.carpeta);
    estaciones.clear();
    for (const c of plan.cuartos) {
      for (const s of c.celdas) {
        if (!s.agente) continue;
        estaciones.set(s.agente, {
          ...s, cuarto: c,
          m: { paleta: rampa(c.estilo.color), estado: "dormido", accesorio: accesorioDe(s.agente), semilla: hash(s.agente), quieto: false, pausa: false }
        });
      }
    }
    cuadro = crearLienzo(plan.w, plan.h);
    letreros = crearLienzo(canvas.width, canvas.height);
    firmaPlan = "";
    letrerosSucios = true;
    sincronizar();
  }

  function sincronizar() {
    for (const [agente, s] of estaciones) {
      const estado = estadoDe(agente);
      if (s.m.estado !== estado) letrerosSucios = true;
      s.m.estado = estado;
      s.m.quieto = consultaQuieto.matches;
      s.m.pausa = !!datos.pausa;
    }
    const cielo = Math.floor(horaActual() * 12) / 12;
    if (firmaPlan !== "h" + cielo) {
      firmaPlan = "h" + cielo;
      pintarBase(cieloA(cielo));
      firmaLuz = "";
    }
    const luz = JSON.stringify([!!datos.pausa, [...estaciones.values()].map(s => s.m.estado)]);
    if (luz !== firmaLuz) {
      firmaLuz = luz;
      pintarLuz();
    }
  }

  function pintarBase(cielo) {
    capaBase = crearLienzo(plan.w, plan.h);
    const g = capaBase.g;
    const M = MEDIDAS;
    ambiente = { cielo, luces: [], brillos: [], ventanas: [], detras: [], encima: [], alarmas: [] };
    pintarExterior(g, plan.w, plan.h, consultaOscuro.matches);
    const ed = plan.edificio;
    rect(g, ed.x - 3, ed.y + 3, ed.w + 6, ed.h + 1, "#cbbfae");
    rect(g, ed.x - 3, ed.y + ed.h + 3, ed.w + 6, 1, "#8f8478");
    rect(g, ed.x + 4, ed.y + ed.h, ed.w - 2, 6, alfa(TINTA, 0.35));
    rect(g, ed.x + ed.w, ed.y + 8, 4, ed.h - 4, alfa(TINTA, 0.3));
    pintarSeto(g, plan.w, plan.h, ed);
    rect(g, ed.x, ed.y, ed.w, ed.h, oscurecer("#8a7a9a", 0.5));
    if (plan.galeria) {
      const gal = plan.galeria;
      const estilo = plan.cuartos[0].estilo;
      rect(g, gal.x, gal.y - M.muro, gal.w, M.muro, "#e9d9c2");
      for (let i = 0; i < 6; i++) rect(g, gal.x, gal.y - M.muro + i, gal.w, 1, alfa(TINTA, 0.3 - i * 0.05));
      rect(g, gal.x, gal.y - 13, gal.w, 13, "#8a5a44");
      rect(g, gal.x, gal.y - 13, gal.w, 1, "#c98f68");
      rect(g, gal.x, gal.y - 3, gal.w, 3, "#4d3040");
      const cuadroX = gal.x + Math.round((gal.w - 11) / 2);
      rect(g, cuadroX, gal.y - 34, 11, 14, "#5a3a2c");
      rect(g, cuadroX + 1, gal.y - 33, 9, 12, aclarar(estilo.color, 0.4));
      ambiente.luces.push(...pintarPasillo(g, gal, 5));
      pintarCapa(g, gal.x, gal.y - M.muro - M.capa, gal.w, M.capa);
      pintarPretil(g, { x: gal.x, w: gal.w, y: gal.y, h: gal.h + M.pretil, estilo: { color: "#a8434a", oscuro: "#6a3a4a" } }, null);
    }
    for (const c of plan.cuartos) c.puertaX = c.puerta === "abajo" ? Math.round(c.x + c.w - 32) : null;
    plan.pasillos.forEach((p, i) => {
      p.puertas = plan.cuartos.filter(c => c.puerta === "abajo" && Math.abs(c.y + c.h - p.y) < 2).map(c => c.puertaX);
      ambiente.luces.push(...pintarPasillo(g, p, i * 31 + 7));
      ambiente.alarmas.push({ x: p.x, y: p.y + p.h / 2, w: p.w, corredor: true });
      if (Math.abs(p.y + p.h + M.pretil - ed.y - ed.h) < 2 && plan.cuartos.every(c => c.y < p.y)) {
        pintarPretil(g, { x: p.x, w: p.w, y: p.y, h: p.h + M.pretil, estilo: { color: "#a8434a", oscuro: "#6a3a4a" } }, Math.round(p.x + p.w / 2 - 11));
      }
    });
    for (const c of plan.cuartos) {
      const r = pintarCuarto(g, c, cielo);
      ambiente.luces.push(...r.luces);
      ambiente.brillos.push(...r.brillos);
      ambiente.ventanas.push(...r.ventanas);
      ambiente.detras.push(...r.detras);
      ambiente.encima.push(...r.encima);
      pintarCapa(g, c.x - M.capa, c.y, c.w + M.capa * 2, M.capa);
      pintarPretil(g, c, c.puertaX);
      const sx = c.x + Math.round(c.w / 2);
      rect(g, sx - 4, c.y, 8, 5, TINTA);
      rect(g, sx - 3, c.y + 1, 6, 3, "#8a2f3a");
      rect(g, sx - 3, c.y + 1, 2, 1, "#d8666a");
      ambiente.alarmas.push({ x: sx, y: c.y + 3, w: c.w, h: c.h });
    }
    for (const [x, y, w, h] of plan.capas) pintarCapa(g, x, y, w, h);
    if (plan.galeria) {
      const xl = plan.galeria.x + plan.galeria.w;
      for (const c of plan.cuartos) {
        if (c.puerta !== "lado") continue;
        const y = c.y + c.h - M.pretil - 22;
        rect(g, xl - 1, y, M.capa + 2, 18, c.estilo.oscuro);
        rect(g, xl - 1, y + 1, M.capa + 2, 16, mezclar(c.estilo.color, "#f5e4c8", 0.25));
        rect(g, xl - 1, y - 2, M.capa + 2, 2, "#6a587c");
        rect(g, xl - 1, y + 18, M.capa + 2, 2, "#2e2440");
      }
    }
    pintarRayos();
  }

  function pintarRayos() {
    const { cielo, ventanas } = ambiente;
    capaRayos = null;
    if (cielo.fuerza < 0.25) return;
    capaRayos = crearLienzo(plan.w, plan.h);
    const [r, v, a] = rgb(cielo.luz);
    for (const w of ventanas) {
      const largo = Math.min(66, w.fin - w.y - 4);
      for (let j = 0; j < largo; j++) {
        const fuerza = cielo.fuerza * 0.34 * (1 - j / largo);
        capaRayos.g.fillStyle = "rgba(" + r + "," + v + "," + a + "," + (Math.round(fuerza * 40) / 40).toFixed(3) + ")";
        capaRayos.g.fillRect(Math.round(w.x + j * 0.42), w.y + j, w.w, 1);
      }
    }
  }

  function pintarLuz() {
    const { cielo, luces } = ambiente;
    const pausa = !!datos.pausa;
    capaLuz = crearLienzo(plan.w, plan.h);
    const g = capaLuz.g;
    rect(g, 0, 0, plan.w, plan.h, pausa ? mezclar(cielo.ambiente, "#5d3a63", 0.78) : cielo.ambiente);
    const ed = plan.edificio;
    if (!pausa) {
      rect(g, ed.x, ed.y, ed.w, ed.h, mezclar(cielo.ambiente, "#ffffff", 0.12));
      for (const c of plan.cuartos) {
        const activos = c.celdas.some(s => s.agente && ["trabajando", "espera", "bloqueado"].includes(estadoDe(s.agente)));
        if (!activos) rect(g, c.x, c.y + 5, c.w, c.h - 9, mezclar(cielo.ambiente, "#8f8bb8", c.configurado ? 0.26 : 0.32));
      }
    }
    g.globalCompositeOperation = "lighter";
    const foco = (x, y, radio, color, fuerza) => {
      if (fuerza < 0.03) return;
      const pieza = halo(Math.round(radio), color);
      g.globalAlpha = Math.min(1, fuerza);
      g.drawImage(pieza, Math.round(x - pieza.width / 2), Math.round(y - pieza.height / 2));
    };
    if (!pausa) {
      const noche = cielo.noche;
      for (const l of luces) foco(l.x, l.y, l.r * 1.25, l.color, l.fuerza * noche * 0.75);
      for (const c of plan.cuartos) for (let x = c.x + 28; x < c.x + c.w - 10; x += 62) foco(x, c.y + 26, 42, "#ffc98a", noche * 0.42);
      for (const s of estaciones.values()) {
        const fuerza = { trabajando: 0.72, espera: 0.8, bloqueado: 0.5 }[s.m.estado];
        if (fuerza) foco(s.x + 32, s.y + 22, 52, "#ffd9a0", noche * fuerza);
      }
    } else {
      for (const s of estaciones.values()) foco(s.x + 32, s.y + 24, 40, "#c08a9a", 0.42);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }

  function registrarEventos() {
    const eventos = datos.eventos || [];
    const claves = eventos.map(e => [e.ts, e.agente, e.evento, e.herramienta, e.caso].join("|"));
    const instante = performance.now();
    let espera = 0;
    eventos.forEach((e, i) => {
      if (vistos && vistos.has(claves[i])) return;
      if (e.evento !== "agente_inicio" && e.evento !== "agente_fin") return;
      const edad = ahora().getTime() - new Date(e.ts).getTime();
      if (!(edad < (vistos ? 60000 : 12000))) return;
      if (!estaciones.has(e.agente) || e.agente === "orquestador" || !estaciones.has("orquestador") || envios.length > 7) return;
      envios.push({ agente: e.agente, vuelta: e.evento === "agente_fin", inicio: instante + espera });
      espera += 320;
    });
    vistos = new Set(claves);
  }

  function pintarEnvio(g, envio, t) {
    const jefe = estaciones.get("orquestador");
    const otro = estaciones.get(envio.agente);
    if (!jefe || !otro) return false;
    const a = envio.vuelta ? otro : jefe;
    const b = envio.vuelta ? jefe : otro;
    const p0 = { x: a.x + 30, y: a.y + 6 };
    const p1 = { x: b.x + 25, y: b.y + 2 };
    const avance = (t - envio.inicio) / VIAJE;
    if (avance < 0) return true;
    if (avance > 1.75) return false;
    const quieto = consultaQuieto.matches;
    const altura = 26 + Math.hypot(p1.x - p0.x, p1.y - p0.y) * 0.2;
    const punto = v => {
      const s = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
      return { x: p0.x + (p1.x - p0.x) * s, y: p0.y + (p1.y - p0.y) * s - Math.sin(s * Math.PI) * altura, suelo: p0.y + (p1.y - p0.y) * s + 38 };
    };
    if (avance < 1 && !quieto) {
      for (let i = 1; i < 16; i++) {
        const v = avance - i * 0.022;
        if (v < 0) break;
        const q = punto(v);
        g.globalAlpha = 1 - i / 17;
        if (i % 2) rect(g, q.x, q.y + 3, i < 6 ? 2 : 1, i < 6 ? 2 : 1, i < 8 ? "#fff6d8" : "#ffd257");
      }
      g.globalAlpha = 1;
      const q = punto(avance);
      sombra(g, q.x, q.suelo, 6, 1, 0.22);
      const pieza = envio.vuelta ? sobre() : avion(p1.x < p0.x);
      g.drawImage(pieza, Math.round(q.x - pieza.width / 2), Math.round(q.y - pieza.height / 2));
    } else {
      const v = quieto ? 0.4 : (avance - 1) / 0.75;
      const pieza = sobre();
      const alza = Math.round(Math.sin(Math.min(1, v * 1.6) * Math.PI * 0.5) * 9);
      if (!quieto) {
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          const r = 8 + v * 16;
          g.globalAlpha = Math.max(0, 1 - v * 1.2);
          rect(g, p1.x + Math.cos(ang) * r, p1.y - 6 + Math.sin(ang) * r * 0.7, 2, 2, i % 2 ? "#ffd257" : "#fffaf0");
        }
      }
      g.globalAlpha = v > 0.8 ? 0.6 : 1;
      g.drawImage(pieza, Math.round(p1.x - pieza.width / 2), Math.round(p1.y - 12 - alza));
      if (envio.vuelta) {
        rect(g, p1.x + 2, p1.y - 8 - alza, 2, 2, "#2f8043");
        rect(g, p1.x + 4, p1.y - 6 - alza, 2, 2, "#2f8043");
        rect(g, p1.x + 6, p1.y - 8 - alza, 2, 2, "#2f8043");
        rect(g, p1.x + 8, p1.y - 10 - alza, 2, 2, "#2f8043");
      }
      g.globalAlpha = 1;
    }
    return true;
  }

  function realzar(g, s, color, t) {
    temporal.g.clearRect(0, 0, temporal.c.width, temporal.c.height);
    pintarPuesto(temporal.g, 14, 22, s.m, t);
    contorno.g.globalCompositeOperation = "source-over";
    contorno.g.clearRect(0, 0, contorno.c.width, contorno.c.height);
    for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [2, 0]]) contorno.g.drawImage(temporal.c, dx, dy);
    contorno.g.globalCompositeOperation = "destination-out";
    contorno.g.drawImage(temporal.c, 1, 1);
    contorno.g.globalCompositeOperation = "source-in";
    rect(contorno.g, 0, 0, contorno.c.width, contorno.c.height, color);
    g.drawImage(contorno.c, s.x - 15, s.y - 23);
  }

  function esquinas(g, x, y, w, h, color, largo = 7) {
    for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
      for (const [grosor, tono] of [[3, TINTA], [2, color]]) {
        rect(g, sx > 0 ? cx : cx - largo, sy > 0 ? cy : cy - grosor, largo, grosor, tono);
        rect(g, sx > 0 ? cx : cx - grosor, sy > 0 ? cy : cy - largo, grosor, largo, tono);
      }
    }
  }

  function pintarMotas(g, t) {
    const { cielo, ventanas } = ambiente;
    if (cielo.fuerza < 0.25 || datos.pausa) return;
    g.fillStyle = alfa(cielo.luz, 0.75);
    ventanas.forEach((v, i) => {
      for (let k = 0; k < 4; k++) {
        const d = hash("mota" + i + k);
        const vida = ((t / (90 + (d % 60)) + (d % 100)) % 100) / 100;
        const bajada = vida * Math.min(60, v.fin - v.y - 6);
        const x = v.x + (d % Math.max(1, v.w)) + bajada * 0.42 + Math.sin(t / 900 + d) * 3;
        g.globalAlpha = Math.sin(vida * Math.PI) * 0.9;
        g.fillRect(Math.round(x), Math.round(v.y + 4 + bajada), 1, 1);
      }
    });
    g.globalAlpha = 1;
  }

  function pintarAlarmas(g, t) {
    g.globalCompositeOperation = "lighter";
    ambiente.alarmas.forEach((a, i) => {
      const giro = consultaQuieto.matches ? 0.8 : t / 420 + i * 0.7;
      if (a.corredor) {
        for (let x = 20, n = 0; x < a.w; x += 46, n++) {
          const pulso = consultaQuieto.matches ? 0.5 : Math.max(0, Math.sin(t / 260 - n * 0.7));
          g.globalAlpha = 0.18 + pulso * 0.45;
          const h = halo(22, "#ff3040", 0.7);
          g.drawImage(h, Math.round(a.x + x - 22), Math.round(a.y - h.height / 2));
        }
        return;
      }
      const alcance = Math.min(a.w * 0.42, 70);
      for (const lado of [0, Math.PI]) {
        const profundidad = Math.sin(giro + lado);
        const h = halo(46, "#ff2a3c", 0.8);
        g.globalAlpha = 0.3 + 0.3 * Math.max(0, profundidad);
        g.drawImage(h, Math.round(a.x + Math.cos(giro + lado) * alcance - 46), Math.round(a.y + 26 + profundidad * 16 - h.height / 2));
      }
      g.globalAlpha = 1;
      const h = halo(12, "#ff6a5a");
      g.drawImage(h, a.x - 12, a.y - 12);
    });
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    for (const a of ambiente.alarmas) if (!a.corredor) rect(g, a.x - 3, a.y - 2, 6, 3, "#ff8a7a");
  }

  function texto(g, cadena, maximo, tamano, peso) {
    for (const factor of [1, 0.92, 0.85]) {
      g.font = peso + " " + tamano * factor + "px " + LETRA;
      if (g.measureText(cadena).width <= maximo) return cadena;
    }
    let corta = cadena;
    while (corta.length > 1 && g.measureText(corta + "…").width > maximo) corta = corta.slice(0, -1);
    return corta.trimEnd() + "…";
  }

  function pintarLetreros() {
    letrerosSucios = false;
    const g = letreros.g;
    const z = escala;
    g.clearRect(0, 0, letreros.c.width, letreros.c.height);
    g.textBaseline = "middle";
    const tamano = Math.max(11 * dpr, Math.min(16 * dpr, 5.7 * z));
    for (const c of plan.cuartos) {
      const sel = { tipo: "depto", carpeta: c.carpeta };
      const activo = mismo(seleccion, sel) || mismo(sobreElla, sel);
      const cadena = texto(g, c.nombre, (c.w - 18) * z, tamano * 1.06, 700);
      const w = Math.min(c.w - 6, Math.ceil(g.measureText(cadena).width / z) + 13);
      c.letrero = { x: c.x + 3, y: c.y - 3, w, h: 12 };
      const { x, y } = c.letrero;
      const placa = (dx, dy, an, al, color) => rect(g, (x + dx) * z, (y + dy) * z, an * z, al * z, color);
      placa(0, 1, w, 10, TINTA);
      placa(1, 0, w - 2, 12, TINTA);
      placa(1, 1, w - 2, 10, activo ? c.estilo.color : oscurecer(c.estilo.oscuro, 0.18));
      placa(1, 1, w - 2, 1, aclarar(c.estilo.color, 0.35));
      placa(1, 1, 4, 10, activo ? "#fff6e0" : c.estilo.color);
      g.fillStyle = "#fffaf2";
      g.fillText(cadena, (x + 8) * z, (y + 6.2) * z);
    }
    for (const s of estaciones.values()) {
      const sel = { tipo: "agente", agente: s.agente };
      const elegido = mismo(seleccion, sel);
      const activo = elegido || mismo(sobreElla, sel);
      const x = s.x + 4;
      const y = s.y + 34;
      if (activo) {
        rect(g, x * z, y * z, 56 * z, 10 * z, elegido ? "#fff3d6" : oscurecer(s.cuarto.estilo.color, 0.28));
        rect(g, x * z, (y + 9) * z, 56 * z, z, s.cuarto.estilo.color);
      }
      const icono = iconoEstado(s.m.estado);
      if (elegido) rect(g, (x + 1) * z, (y + 0.5) * z, 9 * z, 8.5 * z, TINTA);
      g.imageSmoothingEnabled = false;
      g.drawImage(icono, (x + 2) * z, Math.round((y + 1.5) * z), 7 * z, 7 * z);
      const rol = s.rol.charAt(0).toUpperCase() + s.rol.slice(1);
      const cadena = texto(g, rol, 44 * z, tamano, 600);
      g.fillStyle = elegido ? TINTA : "#fff8ec";
      g.fillText(cadena, (x + 11.5) * z, (y + 5.2) * z);
    }
    if (datos.pausa) {
      const primero = plan.cuartos[0];
      const p = plan.pasillos[0] || { x: primero.x, y: primero.y + primero.h - 24, w: primero.w };
      g.font = "800 " + tamano * 1.15 + "px " + LETRA;
      const w = Math.ceil(g.measureText("EN PAUSA").width / z) + 14;
      const x = Math.round(p.x + p.w / 2 - w / 2);
      const y = p.y + 9;
      rect(g, x * z, y * z, w * z, 14 * z, TINTA);
      rect(g, (x + 1) * z, (y + 1) * z, (w - 2) * z, 12 * z, "#d8323a");
      rect(g, (x + 1) * z, (y + 1) * z, (w - 2) * z, z, "#ff9a8a");
      g.fillStyle = "#fffaf2";
      g.fillText("EN PAUSA", (x + 7) * z, (y + 7.4) * z);
    }
  }

  function partirTexto(g, cadena, maximo, lineasMaximas) {
    const lineas = [];
    let actual = "";
    for (const palabra of cadena.split(/\s+/)) {
      let resto = palabra;
      while (g.measureText(resto).width > maximo) {
        let corte = resto.length - 1;
        while (corte > 1 && g.measureText(resto.slice(0, corte)).width > maximo) corte--;
        if (actual) lineas.push(actual);
        actual = "";
        lineas.push(resto.slice(0, corte));
        resto = resto.slice(corte);
      }
      const prueba = actual ? actual + " " + resto : resto;
      if (g.measureText(prueba).width > maximo) {
        lineas.push(actual);
        actual = resto;
      } else actual = prueba;
    }
    if (actual) lineas.push(actual);
    if (lineas.length <= lineasMaximas) return lineas;
    const cortas = lineas.slice(0, lineasMaximas);
    cortas[lineasMaximas - 1] = cortas[lineasMaximas - 1].replace(/.{1,3}$/, "") + "…";
    return cortas;
  }

  function pintarGlobo(t) {
    if (!globoActual) return;
    const s = estaciones.get(globoActual.agente);
    const edad = t - globoActual.inicio;
    if (!s || edad > globoActual.dura) {
      globoActual = null;
      return;
    }
    const z = escala;
    const tamano = Math.max(12 * dpr, Math.min(16 * dpr, 6.2 * z));
    ctx.font = "500 " + tamano + "px " + LETRA;
    ctx.textBaseline = "middle";
    const maximo = Math.min(260 * dpr, canvas.width - 40 * dpr);
    if (!globoActual.lineas || globoActual.para !== medida) {
      globoActual.lineas = partirTexto(ctx, globoActual.texto, maximo, 4);
      globoActual.para = medida;
    }
    const lineas = globoActual.lineas;
    const renglon = tamano * 1.35;
    const relleno = 9 * dpr;
    const w = Math.ceil((Math.max(...lineas.map(l => ctx.measureText(l).width)) + relleno * 2) / z) * z;
    const h = Math.ceil((lineas.length * renglon + relleno * 1.3) / z) * z;
    const quieto = consultaQuieto.matches;
    const entrada = quieto ? 1 : Math.min(1, edad / 160);
    const puntaX = (s.x + 25) * z;
    let x = Math.round(Math.max(4 * z, Math.min(canvas.width - w - 4 * z, puntaX - w * 0.3)));
    let y = (s.y - 13) * z - h - Math.round((1 - entrada) * -4 * z);
    const debajo = y < 2 * z;
    if (debajo) y = (s.y + 48) * z;
    ctx.globalAlpha = entrada;
    const bloque = (dx, dy, an, al, color) => rect(ctx, x + dx, y + dy, an, al, color);
    bloque(z, h, w, z, alfa(TINTA, 0.3));
    bloque(0, z, w, h - 2 * z, TINTA);
    bloque(z, 0, w - 2 * z, h, TINTA);
    bloque(z, z, w - 2 * z, h - 2 * z, "#fffaf0");
    bloque(z, h - 2 * z, w - 2 * z, z, "#ecdcc0");
    const px = Math.max(x + 3 * z, Math.min(x + w - 9 * z, puntaX - 2 * z));
    for (let i = 0; i < 4; i++) {
      const py = debajo ? y - i * z : y + h - z + i * z;
      rect(ctx, px, py, (6 - i) * z, z, TINTA);
      if (i < 3) rect(ctx, px + z, py, (4 - i) * z, z, "#fffaf0");
    }
    ctx.fillStyle = TINTA;
    let quedan = quieto ? Infinity : Math.floor(edad / 16);
    lineas.forEach((l, i) => {
      if (quedan <= 0) return;
      ctx.fillText(l.slice(0, quedan), x + relleno, y + relleno * 0.7 + renglon * (i + 0.5));
      quedan -= l.length;
    });
    ctx.globalAlpha = 1;
  }

  function pintar(t) {
    if (!plan || !capaBase) return;
    const comienzo = performance.now();
    const g = cuadro.g;
    const quieto = consultaQuieto.matches;
    const reloj = quieto ? 2400 : t;
    const pausa = !!datos.pausa;
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.drawImage(capaBase.c, 0, 0);
    for (const f of ambiente.detras) f(g, reloj);
    const orden = [...estaciones.values()];
    for (const s of orden) {
      const sel = { tipo: "agente", agente: s.agente };
      if (mismo(seleccion, sel) || mismo(sobreElla, sel)) {
        const h = halo(46, aclarar(s.cuarto.estilo.color, 0.65), 0.62);
        g.globalAlpha = mismo(seleccion, sel) ? 0.95 : 0.6;
        g.drawImage(h, s.x + 32 - 46, Math.round(s.y + 32 - h.height / 2));
        g.globalAlpha = 1;
      }
      pintarPuesto(g, s.x, s.y, s.m, reloj);
    }
    g.globalCompositeOperation = "multiply";
    g.drawImage(capaLuz.c, 0, 0);
    g.globalCompositeOperation = "source-over";
    for (const f of ambiente.encima) f(g, reloj, pausa);
    g.globalCompositeOperation = "lighter";
    const oscuridad = Math.max(ambiente.cielo.noche, 0.18);
    if (!pausa) {
      if (capaRayos) g.drawImage(capaRayos.c, 0, 0);
      ambiente.brillos.forEach((b, i) => {
        const h = halo(b.r, b.color);
        g.globalAlpha = b.fuerza * oscuridad * (1.5 + (quieto ? 0 : Math.sin(reloj / 340 + i) * 0.2));
        g.drawImage(h, Math.round(b.x - b.r), Math.round(b.y - b.r));
      });
      for (const s of orden) {
        const color = brilloDe(s.m);
        if (!color) continue;
        const bloqueado = s.m.estado === "bloqueado";
        const radio = bloqueado ? 38 : 28;
        const h = halo(radio, color);
        const pulso = quieto ? 0 : bloqueado ? Math.sin(reloj / 210) * 0.3 : Math.sin(reloj / 170 + s.m.semilla) * 0.05;
        g.globalAlpha = Math.max(0.05, (bloqueado ? 0.5 : 0.42) * Math.max(oscuridad, bloqueado ? 0.75 : 0.35) + pulso * 0.7);
        g.drawImage(h, s.x + 51 - radio, s.y + (bloqueado ? 2 : 12) - radio);
      }
      if (ambiente.cielo.noche > 0.3) {
        for (const s of orden) {
          if (s.m.accesorio !== "linterna" || s.m.estado === "sin_configurar") continue;
          const h = halo(20, "#ffe9a0");
          g.globalAlpha = 0.6;
          g.drawImage(h, s.x - 14, s.y - 8);
        }
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    if (!quieto) pintarMotas(g, t);
    if (pausa) pintarAlarmas(g, t);
    for (const s of orden) pintarAviso(g, s.x, s.y, s.m, reloj);
    for (const s of orden) {
      const sel = { tipo: "agente", agente: s.agente };
      if (mismo(seleccion, sel)) {
        realzar(g, s, "#fff6d8", reloj);
        const pulso = quieto ? 0 : Math.round((Math.sin(t / 260) + 1) * 0.9);
        esquinas(g, s.x - 3 - pulso, s.y - 13 - pulso, 70 + pulso * 2, 62 + pulso * 2, aclarar(s.cuarto.estilo.color, 0.5));
      } else if (mismo(sobreElla, sel)) realzar(g, s, "#fffaf0", reloj);
    }
    for (const c of plan.cuartos) {
      const sel = { tipo: "depto", carpeta: c.carpeta };
      const elegido = mismo(seleccion, sel);
      if (!elegido && !mismo(sobreElla, sel)) continue;
      const color = aclarar(c.estilo.color, elegido ? 0.6 : 0.35);
      for (const [x, y, w, h] of [[c.x - 1, c.y + 4, c.w + 2, 1], [c.x - 1, c.y + c.h - 9, c.w + 2, 1], [c.x - 1, c.y + 4, 1, c.h - 12], [c.x + c.w, c.y + 4, 1, c.h - 12]]) rect(g, x, y, w, h, color);
      if (elegido) esquinas(g, c.x - 2, c.y + 3, c.w + 4, c.h - 10, color, 12);
    }
    envios = envios.filter(e => pintarEnvio(g, e, t));

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cuadro.c, 0, 0, plan.w * escala, plan.h * escala);
    if (letrerosSucios) pintarLetreros();
    ctx.drawImage(letreros.c, 0, 0);
    pintarGlobo(t);
    pintados++;
    costos.push(performance.now() - comienzo);
    if (costos.length > 240) costos.shift();
  }

  function pedir() {
    if (!pedido && !destruida && !document.hidden) pedido = requestAnimationFrame(bucle);
  }

  function bucle(t) {
    pedido = 0;
    if (destruida || document.hidden) return;
    const quieto = consultaQuieto.matches;
    if (visible && (quieto || t - ultimo >= PASO_CUADRO - 2)) {
      ultimo = t;
      pintar(performance.now());
    }
    if (!quieto) pedir();
    else if (envios.length) {
      clearTimeout(repaso);
      repaso = setTimeout(pedir, 500);
    }
  }

  function zonaEn(clienteX, clienteY) {
    if (!plan) return null;
    const caja = canvas.getBoundingClientRect();
    const x = ((clienteX - caja.left) * (canvas.width / caja.width)) / escala;
    const y = ((clienteY - caja.top) * (canvas.height / caja.height)) / escala;
    for (const s of estaciones.values()) if (x >= s.x - 1 && x <= s.x + 64 && y >= s.y - 10 && y <= s.y + 47) return { tipo: "agente", agente: s.agente };
    for (const c of plan.cuartos) if (x >= c.x && x <= c.x + c.w && y >= c.y - 3 && y <= c.y + c.h) return { tipo: "depto", carpeta: c.carpeta };
    return null;
  }

  function marcarSobre(sel) {
    if (mismo(sel, sobreElla)) return;
    sobreElla = sel;
    letrerosSucios = true;
    canvas.style.cursor = sel ? "pointer" : "default";
    pedir();
  }

  function elegir(sel, avisar) {
    if (!mismo(sel, seleccion)) {
      seleccion = sel ? { ...sel } : null;
      letrerosSucios = true;
      pedir();
    }
    if (avisar) alSeleccionar(seleccion ? { ...seleccion } : null);
  }

  function acercar(sel) {
    if (!sel || !plan) return;
    const s = sel.tipo === "agente" ? estaciones.get(sel.agente) : plan.cuartos.find(c => c.carpeta === sel.carpeta);
    if (!s) return;
    const caja = canvas.getBoundingClientRect();
    const vista = padre.getBoundingClientRect();
    const arriba = caja.top + ((s.y - 22) * escala) / dpr;
    const abajo = caja.top + ((s.y + (s.h || 56)) * escala) / dpr;
    if (arriba < vista.top) padre.scrollTop -= vista.top - arriba;
    else if (abajo > vista.bottom) padre.scrollTop += Math.min(abajo - vista.bottom, arriba - vista.top);
  }

  function alMover(e) {
    if (e.pointerType === "touch") return;
    const sel = zonaEn(e.clientX, e.clientY);
    marcarSobre(sel);
    alPasar(sel, e.clientX, e.clientY);
  }

  function alSalir(e) {
    marcarSobre(null);
    alPasar(null, e.clientX, e.clientY);
  }

  function alPulsar(e) {
    elegir(zonaEn(e.clientX, e.clientY), true);
  }

  function alTeclear(e) {
    const rumbo = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === "Escape" && seleccion) {
      elegir(null, true);
      return;
    }
    if (!rumbo || !estaciones.size) return;
    e.preventDefault();
    const actual = seleccion && seleccion.tipo === "agente" ? estaciones.get(seleccion.agente) : null;
    if (!actual) {
      elegir({ tipo: "agente", agente: estaciones.keys().next().value }, true);
      return;
    }
    let mejor = null;
    let menor = Infinity;
    for (const s of estaciones.values()) {
      const dx = s.x - actual.x;
      const dy = s.y - actual.y;
      const largo = dx * rumbo[0] + dy * rumbo[1];
      const ancho = Math.abs(dx * rumbo[1]) + Math.abs(dy * rumbo[0]);
      if (largo <= 4) continue;
      const costo = largo + ancho * 2.5;
      if (costo < menor) {
        menor = costo;
        mejor = s;
      }
    }
    if (!mejor) return;
    elegir({ tipo: "agente", agente: mejor.agente }, true);
    acercar(seleccion);
  }

  function alCambiarAjustes() {
    medida = "";
    recalcular();
    pedir();
  }

  function describir() {
    if (!rotuloPropio) return;
    const cuenta = {};
    for (const s of estaciones.values()) cuenta[s.m.estado] = (cuenta[s.m.estado] || 0) + 1;
    const partes = Object.entries(cuenta).map(([estado, n]) => n + " " + NOMBRES_ESTADO[estado]);
    const resumen = "Oficina del equipo: " + partes.join(", ") + (datos.pausa ? ". Equipo en pausa." : ".");
    if (canvas.getAttribute("aria-label") !== resumen) canvas.setAttribute("aria-label", resumen);
  }

  const observador = new ResizeObserver(() => {
    recalcular();
    pedir();
  });
  const mirilla = new IntersectionObserver(entradas => {
    visible = entradas[entradas.length - 1].isIntersecting;
    if (visible) pedir();
  });
  observador.observe(padre);
  mirilla.observe(canvas);
  if (!canvas.hasAttribute("role")) canvas.setAttribute("role", "img");
  if (!canvas.hasAttribute("tabindex")) canvas.tabIndex = 0;
  canvas.addEventListener("pointermove", alMover);
  canvas.addEventListener("pointerleave", alSalir);
  canvas.addEventListener("click", alPulsar);
  canvas.addEventListener("keydown", alTeclear);
  document.addEventListener("visibilitychange", pedir);
  consultaQuieto.addEventListener("change", alCambiarAjustes);
  consultaOscuro.addEventListener("change", alCambiarAjustes);

  return {
    actualizar(nuevos) {
      if (destruida || !nuevos || !nuevos.equipo) return;
      const pausaPrevia = datos ? !!datos.pausa : null;
      datos = nuevos;
      if (pausaPrevia !== !!datos.pausa) letrerosSucios = true;
      recalcular();
      if (plan) sincronizar();
      registrarEventos();
      describir();
      pedir();
    },
    seleccionar(sel) {
      elegir(sel || null, false);
      acercar(seleccion);
    },
    hablar(agente, cadena) {
      const limpio = String(cadena || "").replace(/\s+/g, " ").trim();
      if (!limpio) {
        if (globoActual && (!agente || globoActual.agente === agente)) globoActual = null;
      } else {
        const corto = limpio.length > 220 ? limpio.slice(0, 219).trimEnd() + "…" : limpio;
        const dura = Math.min(13000, 3800 + corto.length * 48);
        globoActual = { agente, texto: corto, inicio: performance.now(), dura };
        setTimeout(pedir, dura + 60);
      }
      pedir();
    },
    destruir() {
      destruida = true;
      cancelAnimationFrame(pedido);
      clearTimeout(repaso);
      observador.disconnect();
      mirilla.disconnect();
      canvas.removeEventListener("pointermove", alMover);
      canvas.removeEventListener("pointerleave", alSalir);
      canvas.removeEventListener("click", alPulsar);
      canvas.removeEventListener("keydown", alTeclear);
      document.removeEventListener("visibilitychange", pedir);
      consultaQuieto.removeEventListener("change", alCambiarAjustes);
      consultaOscuro.removeEventListener("change", alCambiarAjustes);
    },
    pintar,
    medir() {
      const orden = [...costos].sort((a, b) => a - b);
      const media = costos.reduce((a, b) => a + b, 0) / Math.max(1, costos.length);
      return { cuadros: pintados, media, p95: orden[Math.floor(orden.length * 0.95)] || 0, escala, ancho: canvas.width, alto: canvas.height };
    }
  };
}
