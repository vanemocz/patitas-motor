// MiniReto 2: seis casos de inserción, verificando cabeza, cola y tamanio.
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const { verificar, iguales, resumen } = require("./verificar");

// Cuenta los nodos reales recorriendo la cadena (sin confiar en tamanio).
function contarNodos(lista) {
  let n = 0;
  let actual = lista.cabeza;
  while (actual !== null) {
    n++;
    actual = actual.siguiente;
  }
  return n;
}

function estadoValido(lista, cabeza, cola, tamanio) {
  return (
    (lista.cabeza ? lista.cabeza.dato : null) === cabeza &&
    (lista.cola ? lista.cola.dato : null) === cola &&
    lista.tamanio === tamanio &&
    contarNodos(lista) === tamanio &&
    (lista.cola === null || lista.cola.siguiente === null)
  );
}

console.log("Caso 1: agregarAlFinal en lista vacía");
let l = new ListaEnlazada();
l.agregarAlFinal("A");
verificar("cabeza = cola = A, tamanio 1", estadoValido(l, "A", "A", 1));
verificar("cabeza y cola son el mismo nodo", l.cabeza === l.cola);
verificar("aArreglo = [A]", iguales(l.aArreglo(), ["A"]));

console.log("Caso 2: agregarAlInicio en lista vacía");
l = new ListaEnlazada();
l.agregarAlInicio("A");
verificar("cabeza = cola = A, tamanio 1", estadoValido(l, "A", "A", 1));
verificar("cabeza y cola son el mismo nodo", l.cabeza === l.cola);

console.log("Caso 3: agregarAlFinal en lista con un nodo");
l = new ListaEnlazada();
l.agregarAlFinal("A");
l.agregarAlFinal("B");
verificar("cabeza A, cola B, tamanio 2", estadoValido(l, "A", "B", 2));
verificar("aArreglo = [A, B]", iguales(l.aArreglo(), ["A", "B"]));

console.log("Caso 4: agregarAlInicio en lista con un nodo");
l = new ListaEnlazada();
l.agregarAlFinal("B");
l.agregarAlInicio("A");
verificar("cabeza A, cola B, tamanio 2", estadoValido(l, "A", "B", 2));
verificar("aArreglo = [A, B]", iguales(l.aArreglo(), ["A", "B"]));

console.log("Caso 5: agregarAlFinal en lista con varios nodos");
l = new ListaEnlazada();
["A", "B", "C"].forEach((x) => l.agregarAlFinal(x));
l.agregarAlFinal("D");
verificar("cabeza A, cola D, tamanio 4", estadoValido(l, "A", "D", 4));
verificar("aArreglo = [A, B, C, D]", iguales(l.aArreglo(), ["A", "B", "C", "D"]));

console.log("Caso 6: agregarAlInicio en lista con varios nodos");
l = new ListaEnlazada();
["B", "C", "D"].forEach((x) => l.agregarAlFinal(x));
l.agregarAlInicio("A");
verificar("cabeza A, cola D, tamanio 4", estadoValido(l, "A", "D", 4));
verificar("aArreglo = [A, B, C, D]", iguales(l.aArreglo(), ["A", "B", "C", "D"]));

console.log("Extras");
const vacia = new ListaEnlazada();
verificar("lista nueva estaVacia()", vacia.estaVacia() && vacia.obtenerTamanio() === 0);
verificar("lista vacía aArreglo = []", iguales(vacia.aArreglo(), []));
let visitas = 0;
l.recorrer(() => visitas++);
verificar("recorrer llama al callback una vez por nodo", visitas === 4);

resumen();
