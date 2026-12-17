// Simulación de la mañana del sábado. Ejecutar: node src/simulacion.js
const Cola = require("./Cola");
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
function simularManana(llegadas, alAtender = () => {}) {
  const pendientes = new Cola();
  llegadas.forEach((t) => pendientes.encolar(t));

  const recepcion = new Recepcion();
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

module.exports = { simularManana, promedioEspera, imprimirReporteAtencion, llegadasSabado, aMinutos, aHora, DURACION };

if (require.main === module) {
  console.log("=== Patitas: simulación de la mañana del sábado ===");
  imprimirReporteAtencion(simularManana(llegadasSabado));
}
