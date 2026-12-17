// Mini utilidad de pruebas: imprime OK o FALLA y lleva la cuenta.
const resultados = { ok: 0, falla: 0 };

function verificar(descripcion, condicion) {
  if (condicion) {
    resultados.ok++;
    console.log(`  OK     ${descripcion}`);
  } else {
    resultados.falla++;
    console.log(`  FALLA  ${descripcion}`);
  }
}

function iguales(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function resumen() {
  console.log(`\nResultado: ${resultados.ok} OK, ${resultados.falla} FALLA`);
  if (resultados.falla > 0) process.exitCode = 1;
}

module.exports = { verificar, iguales, resumen };
