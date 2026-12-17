// MiniReto 6: la simulación debe coincidir con el cálculo manual de la bitácora.
const Recepcion = require("../src/dominio/Recepcion");
const { simularManana, promedioEspera, llegadasSabado, aMinutos } = require("../src/dominio/simulacion");
const { verificar, iguales, resumen } = require("./verificar");

console.log("Recepcion");
const r = new Recepcion();
verificar("llamarSiguiente con sala vacía devuelve null", r.llamarSiguiente() === null);
r.registrarLlegada({ mascota: "G1", tipo: "General" });
r.registrarLlegada({ mascota: "U1", tipo: "Urgencia" });
r.registrarLlegada({ mascota: "G2", tipo: "General" });
r.registrarLlegada({ mascota: "U2", tipo: "Urgencia" });
const orden = [];
let t;
while ((t = r.llamarSiguiente()) !== null) orden.push(t.mascota);
verificar("urgencias primero y FIFO dentro de cada tipo", iguales(orden, ["U1", "U2", "G1", "G2"]));

console.log("Simulación vs. cálculo manual");
const atenciones = simularManana(llegadasSabado);
const manual = [
  ["Toby", "8:00", 0], ["Luna", "8:20", 10], ["Kira", "8:40", 15], ["Rocky", "9:00", 0],
  ["Max", "9:20", 75], ["Simón", "9:40", 80], ["Nala", "10:00", 80],
];
verificar("mismo orden de atención", iguales(atenciones.map((a) => a.mascota), manual.map((m) => m[0])));
verificar("mismas horas de inicio", atenciones.every((a, i) => a.inicio === aMinutos(manual[i][1])));
verificar("mismas esperas", atenciones.every((a, i) => a.espera === manual[i][2]));
verificar("ninguna mascota se atiende antes de llegar", atenciones.every((a) => a.inicio >= aMinutos(a.horaLlegada)));
verificar(
  "ninguna general se atiende mientras una urgencia espera",
  atenciones.every((a) =>
    a.tipo === "Urgencia" ||
    !atenciones.some((u) => u.tipo === "Urgencia" && aMinutos(u.horaLlegada) <= a.inicio && u.inicio > a.inicio)
  )
);
const enOrden = (tipo) => {
  const llegadas = atenciones.filter((a) => a.tipo === tipo).map((a) => aMinutos(a.horaLlegada));
  return llegadas.every((x, i) => i === 0 || llegadas[i - 1] <= x);
};
verificar("FIFO dentro de urgencias y de generales", enOrden("Urgencia") && enOrden("General"));
verificar("promedio urgencias = 8.33 min", promedioEspera(atenciones, "Urgencia").toFixed(2) === "8.33");
verificar("promedio generales = 58.75 min", promedioEspera(atenciones, "General").toFixed(2) === "58.75");
verificar("simular sin llegadas no falla", simularManana([]).length === 0);

resumen();
