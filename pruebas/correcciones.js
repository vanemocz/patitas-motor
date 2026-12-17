// MiniReto 3: búsqueda, inserción intermedia y eliminación con casos borde.
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const { verificar, iguales, resumen } = require("./verificar");

function contarNodos(lista) {
  let n = 0;
  let actual = lista.cabeza;
  while (actual !== null) {
    n++;
    actual = actual.siguiente;
  }
  return n;
}

// Verifica cabeza, cola, tamanio, nodos alcanzables y que cola.siguiente sea null.
function estado(lista, esperado) {
  const datos = lista.aArreglo();
  const cabezaOk = esperado.length === 0 ? lista.cabeza === null : lista.cabeza.dato === esperado[0];
  const colaOk =
    esperado.length === 0
      ? lista.cola === null
      : lista.cola.dato === esperado[esperado.length - 1] && lista.cola.siguiente === null;
  return (
    iguales(datos, esperado) &&
    cabezaOk &&
    colaOk &&
    lista.tamanio === esperado.length &&
    contarNodos(lista) === esperado.length
  );
}

const crear = (...datos) => {
  const l = new ListaEnlazada();
  datos.forEach((d) => l.agregarAlFinal(d));
  return l;
};
const es = (valor) => (dato) => dato === valor;

console.log("buscar");
let l = crear("A", "B", "C");
verificar("buscar B devuelve B", l.buscar(es("B")) === "B");
verificar("buscar inexistente devuelve null", l.buscar(es("Z")) === null);
verificar("buscar en lista vacía devuelve null", new ListaEnlazada().buscar(es("A")) === null);

console.log("Prueba 1: eliminar en una lista vacía");
l = new ListaEnlazada();
verificar("devuelve null", l.eliminar(es("A")) === null);
verificar("estado: []", estado(l, []));

console.log("Prueba 2: eliminar el único nodo");
l = crear("A");
verificar("devuelve A", l.eliminar(es("A")) === "A");
verificar("estado: [] (cabeza y cola null)", estado(l, []));

console.log("Prueba 3: eliminar la cabeza");
l = crear("A", "B", "C");
verificar("devuelve A", l.eliminar(es("A")) === "A");
verificar("estado: [B, C]", estado(l, ["B", "C"]));

console.log("Prueba 4: eliminar la cola");
l = crear("A", "B", "C");
verificar("devuelve C", l.eliminar(es("C")) === "C");
verificar("estado: [A, B] y la nueva cola tiene siguiente null", estado(l, ["A", "B"]));

console.log("Prueba 5: eliminar algo que no existe");
l = crear("A", "B", "C");
verificar("devuelve null", l.eliminar(es("Z")) === null);
verificar("la lista no cambia: [A, B, C]", estado(l, ["A", "B", "C"]));

console.log("Prueba 6: insertar después de la cola");
l = crear("A", "B");
verificar("inserta", l.insertarDespuesDe(es("B"), "C") === true);
verificar("estado: [A, B, C] y cola actualizada a C", estado(l, ["A", "B", "C"]));

console.log("Extras");
l = crear("A", "B", "C");
verificar("eliminar nodo intermedio devuelve B", l.eliminar(es("B")) === "B");
verificar("estado: [A, C]", estado(l, ["A", "C"]));
l = crear("02/02", "20/05");
l.insertarDespuesDe(es("02/02"), "15/03");
verificar("insertar en medio: [02/02, 15/03, 20/05]", estado(l, ["02/02", "15/03", "20/05"]));
verificar("insertar después de inexistente no cambia la lista", !l.insertarDespuesDe(es("Z"), "X") && estado(l, ["02/02", "15/03", "20/05"]));
verificar("insertar en lista vacía devuelve false", new ListaEnlazada().insertarDespuesDe(es("A"), "B") === false);
l = crear("A", "A", "B");
l.eliminar(es("A"));
verificar("elimina solo el primer duplicado: [A, B]", estado(l, ["A", "B"]));

resumen();
