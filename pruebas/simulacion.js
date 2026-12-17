// MiniReto 8: simulación integrada (recepción + editor + historiales).
const RegistroClinico = require("../src/dominio/RegistroClinico");
const Editor = require("../src/dominio/Editor");
const { cargarRegistro } = require("../src/dominio/datos");
const { simularMananaCompleta } = require("../src/dominio/simulacion");
const { verificar, iguales, resumen } = require("./verificar");

const registro = cargarRegistro(RegistroClinico);
const editor = new Editor(registro);
const mensajes = [];
const { atenciones, recepcion, correcciones } = simularMananaCompleta({
  registro,
  editor,
  errorEn: "Kira",
  log: (m) => mensajes.push(m),
});

const motivos = (m) => registro.obtenerHistorial(m).aArreglo().map((a) => a.motivo);

verificar("se atendieron las siete mascotas", atenciones.length === 7);
verificar("se detectó y corrigió un error (Kira registrada en Luna)", correcciones.length === 1 && correcciones[0].equivocada === "Luna");
verificar("Luna solo tiene su propia atención", iguales(motivos("Luna"), ["Intoxicación"]));
verificar("Kira tiene su atención después de corregir", iguales(motivos("Kira"), ["Herida en pata"]));
verificar(
  "cada atención quedó en el historial correcto",
  atenciones.every((a) => {
    const h = registro.obtenerHistorial(a.mascota);
    return h !== null && h.buscar((x) => x.motivo === a.motivo) !== null;
  })
);
verificar("Toby conserva su historial previo + la atención del sábado", motivos("Toby").length === 4 && motivos("Toby")[3] === "Control de vacunas");
verificar("la última vacunación de Toby sigue siendo 05/04", registro.ultimaVacunacion("Toby").fecha === "05/04");
verificar("Lola y Mía no cambian", motivos("Lola").length === 3 && motivos("Mía").length === 2);

let fallo = false;
let resultado;
try {
  resultado = recepcion.llamarSiguiente();
} catch (e) {
  fallo = true;
}
verificar("llamar al siguiente con la sala vacía no falla y devuelve null", !fallo && resultado === null);

resumen();
