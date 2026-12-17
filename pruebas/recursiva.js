// MiniReto 11: versiones recursivas vs. iterativas de la ListaEnlazada.
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const RegistroClinico = require("../src/dominio/RegistroClinico");
const { cargarRegistro } = require("../src/dominio/datos");
const { verificar, iguales, resumen } = require("./verificar");

const registro = cargarRegistro(RegistroClinico);

for (const mascota of ["Lola", "Toby", "Mía"]) {
  console.log(mascota);
  const h = registro.obtenerHistorial(mascota);
  verificar("tamanioRecursivo = obtenerTamanio", h.tamanioRecursivo() === h.obtenerTamanio());
  verificar(`costoTotalRecursivo = costoTotal (${h.costoTotal()})`, h.costoTotalRecursivo() === h.costoTotal());
  const condiciones = [(a) => a.motivo.startsWith("Vacunación"), (a) => a.costo > 100000, (a) => a.motivo === "No existe"];
  verificar("buscarRecursivo = buscar (3 condiciones)", condiciones.every((c) => h.buscarRecursivo(c) === h.buscar(c)));
  const alReves = [];
  h.imprimirAlReves((x) => alReves.push(x), (a) => a.fecha);
  verificar("imprimirAlReves = orden inverso", iguales(alReves, h.aArreglo().map((a) => a.fecha).reverse()));
}

console.log("\nHistorial de Lola, del más reciente al más antiguo:");
registro.obtenerHistorial("Lola").imprimirAlReves(console.log, (a) => `  ${a.fecha} ${a.motivo}`);

console.log("\nCasos borde");
const vacia = new ListaEnlazada();
verificar("lista vacía: tamanioRecursivo 0, costo 0, buscar null", vacia.tamanioRecursivo() === 0 && vacia.costoTotalRecursivo() === 0 && vacia.buscarRecursivo(() => true) === null);
let impresiones = 0;
vacia.imprimirAlReves(() => impresiones++);
verificar("imprimirAlReves en lista vacía no imprime nada", impresiones === 0);

console.log("\nLista con 100.000 atenciones generadas");
const grande = new ListaEnlazada();
for (let i = 0; i < 100000; i++) grande.agregarAlFinal({ fecha: `dia ${i}`, motivo: "Control", costo: 1000 });
verificar("versión iterativa: obtenerTamanio = 100000", grande.obtenerTamanio() === 100000);
verificar("versión iterativa: costoTotal = 100.000.000", grande.costoTotal() === 100000000);
let error = null;
try {
  grande.tamanioRecursivo();
} catch (e) {
  error = e;
}
console.log(`  tamanioRecursivo(): ${error ? `${error.name}: ${error.message}` : "terminó sin error"}`);
verificar("tamanioRecursivo con 100.000 nodos desborda la pila (RangeError)", error instanceof RangeError);

// ¿Hasta cuántos nodos aguanta? Búsqueda binaria del límite aproximado en este equipo.
function aguanta(n) {
  const l = new ListaEnlazada();
  for (let i = 0; i < n; i++) l.agregarAlFinal({ costo: 1 });
  try {
    return l.tamanioRecursivo() === n;
  } catch (e) {
    return false;
  }
}
let bajo = 1000;
let alto = 100000;
while (alto - bajo > 100) {
  const medio = Math.floor((bajo + alto) / 2);
  if (aguanta(medio)) bajo = medio;
  else alto = medio;
}
console.log(`  Límite aproximado de tamanioRecursivo en este equipo: ~${bajo.toLocaleString("es-CO")} nodos`);

resumen();
