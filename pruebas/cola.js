// MiniReto 5: pruebas de la Cola y comparación con un arreglo (push/shift).
const Cola = require("../src/estructuras/Cola");
const { verificar, iguales, resumen } = require("./verificar");

console.log("Traza: encolar Lola, Toby, Mía y desencolar una vez");
const traza = new Cola();
for (const m of ["Lola", "Toby", "Mía"]) {
  traza.encolar(m);
  console.log(`  encolar(${m}) -> frente=${traza.verFrente()} final=${traza.final.dato} [${traza.aArreglo().join(", ")}]`);
}
console.log(`  desencolar() = ${traza.desencolar()} -> frente=${traza.verFrente()} final=${traza.final.dato}`);

console.log("\nCinco turnos en orden de llegada");
const turnos = [
  { mascota: "Toby", tutor: "Andrés", horaLlegada: "8:00", motivo: "Control de vacunas" },
  { mascota: "Max", tutor: "Camila", horaLlegada: "8:05", motivo: "Revisión de piel" },
  { mascota: "Simón", tutor: "Julián", horaLlegada: "8:20", motivo: "Corte de uñas" },
  { mascota: "Nala", tutor: "Sara", horaLlegada: "8:40", motivo: "Desparasitación" },
  { mascota: "Lola", tutor: "Marta", horaLlegada: "9:10", motivo: "Control de peso" },
];
const cola = new Cola();
verificar("cola nueva está vacía", cola.estaVacia() && cola.tamanio() === 0);
turnos.forEach((t) => cola.encolar(t));
verificar("tamanio 5 tras encolar", cola.tamanio() === 5);
verificar("verFrente es Toby y no lo saca", cola.verFrente().mascota === "Toby" && cola.tamanio() === 5);
const salida = [];
while (!cola.estaVacia()) salida.push(cola.desencolar().mascota);
verificar("salen en orden de llegada", iguales(salida, turnos.map((t) => t.mascota)));
verificar("al quedar vacía, frente y final son null", cola.frente === null && cola.final === null);

console.log("Casos borde");
verificar("desencolar en cola vacía devuelve null", cola.desencolar() === null);
verificar("verFrente en cola vacía devuelve null", cola.verFrente() === null);
verificar("tras desencolar vacía, tamanio sigue en 0", cola.tamanio() === 0);
cola.encolar("X");
verificar("la cola sigue siendo usable: frente = final = X", cola.frente === cola.final && cola.verFrente() === "X");

console.log("\nComparación con 100.000 turnos");
const N = 100000;

console.time("Cola encolar 100.000");
const colaNodos = new Cola();
for (let i = 0; i < N; i++) colaNodos.encolar({ turno: i });
console.timeEnd("Cola encolar 100.000");
console.time("Cola desencolar 100.000");
while (!colaNodos.estaVacia()) colaNodos.desencolar();
console.timeEnd("Cola desencolar 100.000");

const arreglo = [];
console.time("Arreglo push 100.000");
for (let i = 0; i < N; i++) arreglo.push({ turno: i });
console.timeEnd("Arreglo push 100.000");
console.time("Arreglo shift 100.000");
while (arreglo.length > 0) arreglo.shift();
console.timeEnd("Arreglo shift 100.000");

// Variante "intercalada": la sala de espera nunca se vacía (siempre hay ~N en fila).
const colaInt = new Cola();
const arrInt = [];
for (let i = 0; i < N; i++) {
  colaInt.encolar(i);
  arrInt.push(i);
}
const t6 = performance.now();
for (let i = 0; i < N; i++) {
  colaInt.desencolar();
  colaInt.encolar(i);
}
const t7 = performance.now();
for (let i = 0; i < N; i++) {
  arrInt.shift();
  arrInt.push(i);
}
const t8 = performance.now();

const ms = (x) => x.toFixed(2).padStart(9) + " ms";
console.log(`  Fila llena (100.000 en espera), 100.000 atenciones + llegadas:`);
console.log(`    Cola (nodos): ${ms(t7 - t6)}   Arreglo (shift+push): ${ms(t8 - t7)}`);

resumen();
