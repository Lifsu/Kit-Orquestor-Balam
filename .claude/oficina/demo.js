const TURNO = 9000;
const HERRAMIENTAS = [["Read", "src/facturacion/servicio.py"], ["Grep", "calcular_total"], ["Edit", "src/facturacion/servicio.py"], ["Bash", "pytest tests/facturacion"]];
const inicio = Date.now();

function iso(atras) {
  const d = new Date(Date.now() - atras);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
}

export function demostrar(datos) {
  const agentes = datos.equipo.departamentos.flatMap(d => d.roles.map(r => ({ agente: r.agente, carpeta: d.carpeta })));
  const vuelta = Math.floor((Date.now() - inicio) / TURNO);
  const otros = agentes.filter(a => a.agente !== "orquestador");
  const eventos = [];
  datos.demo = true;
  datos.equipo.departamentos.forEach(d => { d.configurado = true; d.roles.forEach(r => { r.configurado = true; r.preparacion = "LISTO"; }); });
  otros.forEach(({ agente }, i) => {
    const turno = (i * 7 + vuelta) % 10;
    const estado = turno < 4 ? "trabajando" : turno === 4 ? "espera" : turno === 5 && i % 3 === 0 ? "bloqueado" : "dormido";
    const [herramienta, objetivo] = HERRAMIENTAS[(i + vuelta) % HERRAMIENTAS.length];
    datos.estado[agente] = { estado, caso: estado === "dormido" ? null : "BUG-20260105-total-factura", desde: estado === "dormido" ? null : iso(turno * TURNO + 4000), ultima_accion: herramienta + " " + objetivo, ultima_vez: iso(3000 + i * 1000) };
    const transcurrido = (Date.now() - inicio) % TURNO;
    if (turno === 0) eventos.push({ ts: iso(transcurrido), agente, evento: "agente_inicio", caso: "BUG-20260105-total-factura", detalle: "Atender su parte del caso" });
    if (estado === "trabajando") eventos.push({ ts: iso(transcurrido + i * 300), agente, evento: "herramienta", herramienta, objetivo });
    if (estado === "espera") eventos.push({ ts: iso(transcurrido), agente, evento: "aprobacion_pedida", herramienta: "Bash", objetivo: "git push" });
    if (estado === "bloqueado") eventos.push({ ts: iso(transcurrido), agente, evento: "bloqueo", detalle: "Read: el archivo contiene secretos" });
  });
  datos.estado.orquestador = { estado: "trabajando", caso: "BUG-20260105-total-factura", desde: iso(60000), ultima_accion: "Agent repartir el caso", ultima_vez: iso(1000) };
  datos.eventos = eventos.sort((a, b) => a.ts.localeCompare(b.ts));
  datos.casos = [{ id: "BUG-20260105-total-factura", departamento: "bugs", estado: "DIAGNOSTICADO", clase: "abierto" }, { id: "FEAT-20260104-exportar-excel", departamento: "desarrollo", estado: "ESPECIFICADO", clase: "espera" }];
  datos.esperan = datos.casos.filter(c => c.clase === "espera");
  datos.departamentos = { ...datos.departamentos, bugs: { abiertos: 1, espera: 0, cerrados: 6 }, desarrollo: { abiertos: 0, espera: 1, cerrados: 3 } };
  datos.alertas = [{ para: "bugs-reproductor", procedimiento: "/mc-devolver", motivo: "Calificación media menor a 3 en los últimos casos." }];
  datos.tokens = 1284000;
  return datos;
}
