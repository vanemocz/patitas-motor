// Reporte de historiales clínicos. Ejecutar: node src/dominio/reporte.js
const RegistroClinico = require("./RegistroClinico");
const { cargarRegistro, pesos } = require("./datos");

function imprimirReporte(registro, mascotas = registro.mascotas()) {
  for (const mascota of mascotas) {
    const historial = registro.obtenerHistorial(mascota);
    if (!historial) {
      console.log(`\n${mascota}: sin historial`);
      continue;
    }
    console.log(`\n${mascota}`);
    historial.recorrer((a) => {
      console.log(`  ${a.fecha.padEnd(9)}  ${a.motivo.padEnd(24)} ${a.veterinario.padEnd(10)} ${pesos(a.costo).padStart(9)}`);
    });
    const vacuna = registro.ultimaVacunacion(mascota);
    console.log(`  Atenciones: ${historial.obtenerTamanio()} | Costo total: ${pesos(registro.costoTotal(mascota))}`);
    console.log(`  Última vacunación: ${vacuna ? `${vacuna.fecha} (${vacuna.motivo})` : "sin registro"}`);
  }
}

module.exports = { imprimirReporte };

if (require.main === module) {
  console.log("=== Patitas: reporte de historiales ===");
  imprimirReporte(cargarRegistro(RegistroClinico));
}
