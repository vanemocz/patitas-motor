// MiniReto 7: Pila y Editor. Secuencia de ocho pasos con traza de ambas pilas.
const Pila = require("../src/estructuras/Pila");
const Editor = require("../src/dominio/Editor");
const RegistroClinico = require("../src/dominio/RegistroClinico");
const { verificar, iguales, resumen } = require("./verificar");

console.log("Pila");
const p = new Pila();
verificar("pila nueva vacía; desapilar y verTope devuelven null", p.estaVacia() && p.desapilar() === null && p.verTope() === null);
p.apilar(1);
p.apilar(2);
p.apilar(3);
verificar("LIFO: verTope 3, desapila 3, 2, 1", p.verTope() === 3 && p.desapilar() === 3 && p.desapilar() === 2 && p.desapilar() === 1);
verificar("tras vaciarse, tamanio 0 y tope null", p.tamanio() === 0 && p.tope === null);

console.log("\nEditor: secuencia de ocho pasos sobre el historial de Lola");
const registro = new RegistroClinico();
const editor = new Editor(registro);
const A = { fecha: "02/02", motivo: "A", veterinario: "Dra. Ríos", costo: 1 };
const B = { fecha: "15/03", motivo: "B", veterinario: "Dr. Gómez", costo: 2 };
const C = { fecha: "20/05", motivo: "C", veterinario: "Dra. Ríos", costo: 3 };

const historial = () => {
  const h = registro.obtenerHistorial("Lola");
  return h ? h.aArreglo().map((a) => a.motivo) : [];
};
const pila = (pl) => pl.aArreglo().map(Editor.describir);

function paso(n, nombre, accion, esperado) {
  accion();
  const fila = `  ${n}. ${nombre.padEnd(11)} historial=[${historial().join(",")}]  deshacer=[${pila(editor.pilaDeshacer).join(",")}]  rehacer=[${pila(editor.pilaRehacer).join(",")}]`;
  console.log(fila);
  verificar(`paso ${n}: estado esperado`, iguales(historial(), esperado.h) && iguales(pila(editor.pilaDeshacer), esperado.d) && iguales(pila(editor.pilaRehacer), esperado.r));
}

paso(1, "agregar A", () => editor.agregar("Lola", A), { h: ["A"], d: ["+A"], r: [] });
paso(2, "agregar B", () => editor.agregar("Lola", B), { h: ["A", "B"], d: ["+A", "+B"], r: [] });
paso(3, "eliminar A", () => editor.eliminar("Lola", (a) => a.motivo === "A"), { h: ["B"], d: ["+A", "+B", "-A"], r: [] });
paso(4, "deshacer", () => editor.deshacer(), { h: ["A", "B"], d: ["+A", "+B"], r: ["-A"] });
paso(5, "deshacer", () => editor.deshacer(), { h: ["A"], d: ["+A"], r: ["-A", "+B"] });
paso(6, "rehacer", () => editor.rehacer(), { h: ["A", "B"], d: ["+A", "+B"], r: ["-A"] });
paso(7, "agregar C", () => editor.agregar("Lola", C), { h: ["A", "B", "C"], d: ["+A", "+B", "+C"], r: [] });
let resultado;
paso(8, "rehacer", () => (resultado = editor.rehacer()), { h: ["A", "B", "C"], d: ["+A", "+B", "+C"], r: [] });
verificar("el último rehacer no hace nada (devuelve null)", resultado === null);

console.log("\nCasos borde");
const vacio = new Editor(new RegistroClinico());
verificar("deshacer con pila vacía no falla y devuelve null", vacio.deshacer() === null);
verificar("rehacer con pila vacía no falla y devuelve null", vacio.rehacer() === null);
verificar("eliminar algo inexistente devuelve null y no se apila", vacio.eliminar("Lola", () => true) === null && vacio.pilaDeshacer.estaVacia());
const e2 = new Editor(new RegistroClinico());
e2.agregar("Toby", A);
e2.agregar("Toby", B);
e2.agregar("Toby", C);
e2.eliminar("Toby", (a) => a.motivo === "B");
e2.deshacer();
verificar("deshacer eliminación de nodo intermedio lo reinserta en su lugar", iguales(e2.registro.obtenerHistorial("Toby").aArreglo().map((a) => a.motivo), ["A", "B", "C"]));
const e3 = new Editor(new RegistroClinico());
e3.agregar("Kira", A);
e3.deshacer();
verificar("deshacer el primer registro de una mascota borra su historial vacío", e3.registro.obtenerHistorial("Kira") === null);

resumen();
