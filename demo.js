// Patitas v1.0: demostración completa del motor. Ejecutar: node demo.js
const RegistroClinico = require("./src/dominio/RegistroClinico");
const Editor = require("./src/dominio/Editor");
const cat = require("./src/dominio/catalogo");
const { cargarRegistro } = require("./src/dominio/datos");
const { imprimirReporte } = require("./src/dominio/reporte");
const { simularMananaCompleta, imprimirReporteAtencion } = require("./src/dominio/simulacion");

const titulo = (n, texto) => console.log(`\n${"=".repeat(64)}\n ${n}. ${texto}\n${"=".repeat(64)}`);
const pesos = cat.pesos;

console.log("PATITAS v1.0: motor del sistema clínico (clínica veterinaria, Envigado)");

// ------------------------------------------------------------------ 1
titulo(1, "Catálogo de servicios y su jerarquía (recursión)");
const catalogo = cat.crearCatalogo();
cat.listarCatalogo(catalogo);
console.log(`\nServicios en total: ${cat.contarServicios(catalogo)} | Niveles: ${cat.profundidad(catalogo)}`);

// ------------------------------------------------------------------ 2
titulo(2, "Simulación de la mañana del sábado con urgencias (colas)");
const registro = cargarRegistro(RegistroClinico); // historiales del Día 1: Lola, Toby y Mía
const editor = new Editor(registro);
const bitacoraRecepcion = [];
const { atenciones, recepcion } = simularMananaCompleta({
  registro,
  editor,
  errorEn: "Kira",
  log: (m) => bitacoraRecepcion.push(m),
});
console.log("Política: urgencias primero; orden de llegada dentro de cada tipo; 20 min por atención.\n");
imprimirReporteAtencion(atenciones);
console.log("\nValidación: alguien presiona 'llamar siguiente' con la sala vacía:");
console.log(`  -> resultado: ${recepcion.llamarSiguiente()} (el sistema no falla)`);

// ------------------------------------------------------------------ 3
titulo(3, "Corrección con deshacer y rehacer (pilas)");
console.log("Durante la simulación, la recepcionista se equivocó de mascota:");
bitacoraRecepcion.forEach((m) => console.log(m));

const tamanios = () => `deshacer=${editor.pilaDeshacer.tamanio()} rehacer=${editor.pilaRehacer.tamanio()}`;
const motivosDe = (m) => registro.obtenerHistorial(m).aArreglo().map((a) => a.motivo).join(", ");

console.log("\nDespués, borra por error la atención de Max y la recupera:");
editor.eliminar("Max", (a) => a.motivo === "Revisión de piel");
console.log(`  eliminar  -> Max: [${motivosDe("Max")}]   ${tamanios()}`);
editor.deshacer();
console.log(`  deshacer  -> Max: [${motivosDe("Max")}]   ${tamanios()}`);
editor.rehacer();
console.log(`  rehacer   -> Max: [${motivosDe("Max")}]   ${tamanios()}   (vuelve a aplicar la eliminación)`);
editor.deshacer();
console.log(`  deshacer  -> Max: [${motivosDe("Max")}]   ${tamanios()}`);

// ------------------------------------------------------------------ 4
titulo(4, "Historiales finales (listas enlazadas)");
imprimirReporte(registro, ["Lola", "Toby", "Mía", ...atenciones.map((a) => a.mascota).filter((m) => m !== "Toby")]);
console.log("\nHistorial de Toby, del más reciente al más antiguo (recursión sobre la lista):");
registro.obtenerHistorial("Toby").imprimirAlReves(console.log, (a) => `  ${a.fecha.padEnd(9)} ${a.motivo}`);

// ------------------------------------------------------------------ 5
titulo(5, "Búsqueda de un servicio: ruta y precio de paquete");
for (const nombre of ["Gata", "Cardiología", "Peluquería"]) {
  const servicio = cat.buscarServicio(catalogo, nombre);
  const ruta = cat.rutaDeServicio(catalogo, nombre);
  console.log(servicio ? `  ${nombre}: ${pesos(servicio.precio)} | ruta: ${ruta.join(" › ")}` : `  ${nombre}: no existe en el catálogo (ruta: ${ruta})`);
}
console.log("\nPaquetes completos (10 % de descuento sobre el total):");
for (const nombre of ["Consultas", "Cirugías", "Vacunas", "Patitas"]) {
  const categoria = cat.buscarCategoria(catalogo, nombre);
  console.log(`  ${nombre.padEnd(10)} ${pesos(cat.sumarPrecios(categoria)).padStart(11)} -> ${pesos(cat.precioPaquete(categoria)).padStart(11)}`);
}
console.log("\nServicios entre $80.000 y $150.000:");
cat.serviciosEnRango(catalogo, 80000, 150000).forEach((s) => console.log(`  - ${s.nombre}: ${pesos(s.precio)}`));

console.log("\nDemostración terminada.");
