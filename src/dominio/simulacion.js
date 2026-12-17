// Simulación de la mañana del sábado. Ejecutar: node src/dominio/simulacion.js
const Cola = require("../estructuras/Cola");
const Recepcion = require("./Recepcion");

const DURACION = 20; // minutos por atención, un solo consultorio

// Horas expresadas en minutos desde la medianoche.
const aMinutos = (hora) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};
const aHora = (minutos) => `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, "0")}`;

// Llegadas en orden cronológico (los tutores no venían en la tabla; son de ejemplo).
const llegadasSabado = [
  { horaLlegada: "8:00", mascota: "Toby", tutor: "Andrés", tipo: "General", motivo: "Control de vacunas" },
  { horaLlegada: "8:05", mascota: "Max", tutor: "Camila", tipo: "General", motivo: "Revisión de piel" },
  { horaLlegada: "8:10", mascota: "Luna", tutor: "Diego", tipo: "Urgencia", motivo: "Intoxicación" },
  { horaLlegada: "8:20", mascota: "Simón", tutor: "Julián", tipo: "General", motivo: "Corte de uñas" },
  { horaLlegada: "8:25", mascota: "Kira", tutor: "Paula", tipo: "Urgencia", motivo: "Herida en pata" },
  { horaLlegada: "8:40", mascota: "Nala", tutor: "Sara", tipo: "General", motivo: "Desparasitación" },
  { horaLlegada: "9:00", mascota: "Rocky", tutor: "Felipe", tipo: "Urgencia", motivo: "Dificultad para respirar" },
];

// Simulación por eventos: el reloj salta a la próxima llegada o al fin de la atención actual.
// alAtender(turno, inicio, fin) se invoca cada vez que termina una atención.
function simularManana(llegadas, alAtender = () => {}, recepcion = new Recepcion()) {
  const pendientes = new Cola();
  llegadas.forEach((t) => pendientes.encolar(t));

  const atenciones = [];
  let reloj = pendientes.estaVacia() ? 0 : aMinutos(pendientes.verFrente().horaLlegada);

  while (!pendientes.estaVacia() || !recepcion.estaVacia()) {
    // 1. Registrar TODAS las llegadas ocurridas hasta este minuto (incluidas las simultáneas)
    while (!pendientes.estaVacia() && aMinutos(pendientes.verFrente().horaLlegada) <= reloj) {
      recepcion.registrarLlegada(pendientes.desencolar());
    }
    // 2. Si nadie espera, el consultorio queda libre hasta la próxima llegada
    if (recepcion.estaVacia()) {
      reloj = aMinutos(pendientes.verFrente().horaLlegada);
      continue;
    }
    // 3. El consultorio está libre: llamar al siguiente
    const turno = recepcion.llamarSiguiente();
    const llegada = aMinutos(turno.horaLlegada);
    const inicio = reloj;
    const fin = inicio + DURACION;
    atenciones.push({ ...turno, inicio, fin, espera: inicio - llegada });
    alAtender(turno, inicio, fin);
    reloj = fin;
  }
  return atenciones;
}

function promedioEspera(atenciones, tipo) {
  let suma = 0;
  let cantidad = 0;
  for (const a of atenciones) {
    if (a.tipo === tipo) {
      suma += a.espera;
      cantidad++;
    }
  }
  return cantidad === 0 ? 0 : suma / cantidad;
}

function imprimirReporteAtencion(atenciones) {
  console.log("  #  Mascota  Tipo       Llegada  Atención  Espera");
  atenciones.forEach((a, i) => {
    console.log(
      `  ${i + 1}  ${a.mascota.padEnd(7)}  ${a.tipo.padEnd(9)}  ${a.horaLlegada.padStart(7)}  ${aHora(a.inicio).padStart(8)}  ${String(a.espera).padStart(3)} min`
    );
  });
  console.log(`  Espera promedio urgencias: ${promedioEspera(atenciones, "Urgencia").toFixed(2)} min`);
  console.log(`  Espera promedio generales: ${promedioEspera(atenciones, "General").toFixed(2)} min`);
}

// MiniReto 8: la mañana completa. Cada atención terminada se registra en el historial
// a través del Editor. En la atención indicada por `errorEn` la recepcionista se equivoca
// de mascota; el sistema lo detecta, lo corrige con deshacer y registra la atención correcta.
function simularMananaCompleta({ registro, editor, llegadas = llegadasSabado, errorEn = null, log = console.log }) {
  const recepcion = new Recepcion();
  let anterior = null; // la mascota atendida justo antes (candidata a la confusión)
  const correcciones = [];

  const atenciones = simularManana(
    llegadas,
    (turno, inicio) => {
      const atencion = {
        fecha: "Sáb " + aHora(inicio),
        motivo: turno.motivo,
        veterinario: turno.tipo === "Urgencia" ? "Urgencias" : "Consulta",
        costo: 0,
      };
      const destino = turno.mascota === errorEn && anterior ? anterior : turno.mascota;
      editor.agregar(destino, atencion);

      // Verificación: la atención recién registrada debe estar en el historial de quien se atendió.
      const historial = registro.obtenerHistorial(turno.mascota);
      const quedoBien = historial !== null && historial.cola !== null && historial.cola.dato === atencion;
      if (!quedoBien) {
        log(`  [Error] "${turno.motivo}" de ${turno.mascota} quedó en el historial de ${destino}. Deshaciendo...`);
        editor.deshacer();
        editor.agregar(turno.mascota, atencion);
        log(`  [Corregido] Registrada en el historial de ${turno.mascota}.`);
        correcciones.push({ mascota: turno.mascota, equivocada: destino });
      }
      anterior = turno.mascota;
    },
    recepcion
  );
  return { atenciones, recepcion, correcciones };
}

module.exports = {
  simularManana,
  simularMananaCompleta,
  promedioEspera,
  imprimirReporteAtencion,
  llegadasSabado,
  aMinutos,
  aHora,
  DURACION,
};

if (require.main === module) {
  const RegistroClinico = require("./RegistroClinico");
  const Editor = require("./Editor");
  const { cargarRegistro } = require("./datos");
  const { imprimirReporte } = require("./reporte");

  console.log("=== Patitas v0.2: simulación de la mañana del sábado ===\n");
  const registro = cargarRegistro(RegistroClinico); // historiales del Día 1 (Lola, Toby, Mía)
  const editor = new Editor(registro);

  const { atenciones, recepcion } = simularMananaCompleta({ registro, editor, errorEn: "Kira" });

  console.log("\nReporte de atención");
  imprimirReporteAtencion(atenciones);

  console.log("\nValidación: llamar al siguiente con la sala vacía");
  const nadie = recepcion.llamarSiguiente();
  console.log(`  llamarSiguiente() devolvió: ${nadie}`);

  console.log("\nHistoriales actualizados de las mascotas atendidas");
  imprimirReporte(registro, atenciones.map((a) => a.mascota));
}
