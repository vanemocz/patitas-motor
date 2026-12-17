// Pruebas finales del motor Patitas v1.0: al menos un caso normal y uno borde por estructura.
// Ejecutar: node pruebas/todo.js
const Nodo = require("../src/estructuras/Nodo");
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const Cola = require("../src/estructuras/Cola");
const Pila = require("../src/estructuras/Pila");
const RegistroClinico = require("../src/dominio/RegistroClinico");
const Recepcion = require("../src/dominio/Recepcion");
const Editor = require("../src/dominio/Editor");
const cat = require("../src/dominio/catalogo");
const { cargarRegistro } = require("../src/dominio/datos");
const { simularMananaCompleta, promedioEspera } = require("../src/dominio/simulacion");
const { verificar, iguales, resumen } = require("./verificar");

const lista = (...datos) => {
  const l = new ListaEnlazada();
  datos.forEach((d) => l.agregarAlFinal(d));
  return l;
};
const silenciar = (fn) => {
  const original = console.log;
  console.log = () => {};
  try {
    return fn();
  } finally {
    console.log = original;
  }
};

console.log("Nodo");
const n = new Nodo("A");
verificar("normal: guarda el dato", n.dato === "A");
verificar("borde: siguiente inicia en null", n.siguiente === null);

console.log("ListaEnlazada");
let l = lista("A", "B", "C");
verificar("normal: agregarAlFinal/Inicio conservan el orden", (l.agregarAlInicio("0"), iguales(l.aArreglo(), ["0", "A", "B", "C"])));
verificar("normal: insertarDespuesDe en medio", l.insertarDespuesDe((x) => x === "A", "A2") && iguales(l.aArreglo(), ["0", "A", "A2", "B", "C"]));
verificar("normal: buscar devuelve el primero que cumple", l.buscar((x) => x.startsWith("A")) === "A");
verificar("borde: eliminar la cola actualiza cola y siguiente = null", l.eliminar((x) => x === "C") === "C" && l.cola.dato === "B" && l.cola.siguiente === null);
verificar("borde: eliminar en lista vacía devuelve null", new ListaEnlazada().eliminar(() => true) === null);
l = lista("A");
l.eliminar((x) => x === "A");
verificar("borde: eliminar el único nodo deja cabeza y cola en null", l.cabeza === null && l.cola === null && l.tamanio === 0);
const costos = lista({ costo: 10 }, { costo: 20 });
verificar("normal: versiones recursivas = iterativas", costos.tamanioRecursivo() === 2 && costos.costoTotalRecursivo() === costos.costoTotal());

console.log("Cola");
const c = new Cola();
["T1", "T2", "T3"].forEach((t) => c.encolar(t));
verificar("normal: FIFO", c.desencolar() === "T1" && c.verFrente() === "T2" && c.tamanio() === 2);
c.desencolar();
c.desencolar();
verificar("borde: desencolar vacía devuelve null; frente y final null", c.desencolar() === null && c.frente === null && c.final === null);

console.log("Pila");
const p = new Pila();
[1, 2, 3].forEach((x) => p.apilar(x));
verificar("normal: LIFO", p.desapilar() === 3 && p.verTope() === 2 && p.tamanio() === 2);
p.vaciar();
verificar("borde: desapilar vacía devuelve null", p.desapilar() === null && p.verTope() === null && p.estaVacia());

console.log("RegistroClinico");
const reg = cargarRegistro(RegistroClinico);
verificar("normal: totales Lola 275.000, Toby 265.000, Mía 280.000", reg.costoTotal("Lola") === 275000 && reg.costoTotal("Toby") === 265000 && reg.costoTotal("Mía") === 280000);
verificar("normal: última vacunación de Toby 05/04", reg.ultimaVacunacion("Toby").fecha === "05/04");
verificar("borde: Mía sin vacunación y mascota inexistente sin historial", reg.ultimaVacunacion("Mía") === null && reg.obtenerHistorial("Nadie") === null);

console.log("Recepcion");
const r = new Recepcion();
r.registrarLlegada({ mascota: "G", tipo: "General" });
r.registrarLlegada({ mascota: "U", tipo: "Urgencia" });
verificar("normal: urgencia antes que general", r.llamarSiguiente().mascota === "U" && r.llamarSiguiente().mascota === "G");
verificar("borde: sala vacía devuelve null sin fallar", silenciar(() => r.llamarSiguiente()) === null);

console.log("Editor");
const ed = new Editor(new RegistroClinico());
const A = { motivo: "A", costo: 0 };
const B = { motivo: "B", costo: 0 };
ed.agregar("Lola", A);
ed.agregar("Lola", B);
ed.eliminar("Lola", (a) => a === A);
ed.deshacer();
verificar("normal: deshacer eliminación reinserta en su posición", iguales(ed.registro.obtenerHistorial("Lola").aArreglo(), [A, B]));
ed.agregar("Lola", { motivo: "C", costo: 0 });
verificar("borde: tras acción nueva, rehacer no hace nada", ed.rehacer() === null);
verificar("borde: deshacer/rehacer con pilas vacías no fallan", new Editor(new RegistroClinico()).deshacer() === null);

console.log("Simulación");
const regSim = cargarRegistro(RegistroClinico);
const sim = simularMananaCompleta({ registro: regSim, editor: new Editor(regSim), errorEn: "Kira", log: () => {} });
verificar("normal: orden Toby, Luna, Kira, Rocky, Max, Simón, Nala", iguales(sim.atenciones.map((a) => a.mascota), ["Toby", "Luna", "Kira", "Rocky", "Max", "Simón", "Nala"]));
verificar("normal: promedios 8.33 y 58.75", promedioEspera(sim.atenciones, "Urgencia").toFixed(2) === "8.33" && promedioEspera(sim.atenciones, "General").toFixed(2) === "58.75");
verificar("borde: error de registro corregido (Luna 1 atención, Kira 1)", regSim.obtenerHistorial("Luna").tamanio === 1 && regSim.obtenerHistorial("Kira").tamanio === 1);

console.log("Catálogo");
const catalogo = cat.crearCatalogo();
verificar("normal: 9 servicios y 3 niveles", cat.contarServicios(catalogo) === 9 && cat.profundidad(catalogo) === 3);
verificar("normal: ruta de Gata", iguales(cat.rutaDeServicio(catalogo, "Gata"), ["Patitas", "Cirugías", "Esterilización", "Gata"]));
verificar("normal: paquete Cirugías 702.000", cat.precioPaquete(cat.buscarCategoria(catalogo, "Cirugías")) === 702000);
verificar("normal: 5 servicios entre 80.000 y 150.000", cat.serviciosEnRango(catalogo, 80000, 150000).length === 5);
verificar("borde: servicio inexistente → null (buscar y ruta)", cat.buscarServicio(catalogo, "Peluquería") === null && cat.rutaDeServicio(catalogo, "Peluquería") === null);
const vacia = { nombre: "Vacía", servicios: [], subcategorias: [] };
verificar("borde: categoría vacía → 0 servicios, paquete 0, profundidad 1", cat.contarServicios(vacia) === 0 && cat.precioPaquete(vacia) === 0 && cat.profundidad(vacia) === 1);

resumen();
