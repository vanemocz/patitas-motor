// MiniReto 1: tres atenciones de Lola enlazadas a mano y recorridas con while.
const Nodo = require("../src/estructuras/Nodo");

const formatoPesos = (valor) => "$" + valor.toLocaleString("es-CO");

// 1. Crear los nodos (Lola, gata de 4 años)
const vacunacion = new Nodo({ fecha: "02/02", motivo: "Vacunación", veterinario: "Dra. Ríos", costo: 85000 });
const controlPeso = new Nodo({ fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 });
const limpieza = new Nodo({ fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 });

// 2. Enlazarlos en orden cronológico
vacunacion.siguiente = controlPeso;
controlPeso.siguiente = limpieza;
const cabeza = vacunacion;

// 3. Recorrido: imprimir cada atención
console.log("Historial de Lola:");
let actual = cabeza;
while (actual !== null) {
  const a = actual.dato;
  console.log(`  ${a.fecha} | ${a.motivo} | ${a.veterinario} | ${formatoPesos(a.costo)}`);
  actual = actual.siguiente;
}

// 4. Otro recorrido: costo total
let total = 0;
actual = cabeza;
while (actual !== null) {
  total += actual.dato.costo;
  actual = actual.siguiente;
}
console.log(`Costo total: ${formatoPesos(total)}`);

// 5. Experimento: "perder" un enlace a propósito
console.log("\nExperimento: cabeza.siguiente = null");
const respaldo = cabeza.siguiente;
cabeza.siguiente = null;
let visitados = 0;
actual = cabeza;
while (actual !== null) {
  visitados++;
  actual = actual.siguiente;
}
console.log(`  Nodos alcanzables desde la cabeza: ${visitados} (antes eran 3)`);
cabeza.siguiente = respaldo; // restaurar la cadena
