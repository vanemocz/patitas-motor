const Nodo = require("./Nodo");

// Pila LIFO basada en nodos: el tope es el primer nodo de la cadena.
// Apilar y desapilar solo tocan el tope, así que todas las operaciones son O(1).
class Pila {
  constructor() {
    this.tope = null;
    this.cantidad = 0;
  }

  apilar(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.tope;
    this.tope = nuevo;
    this.cantidad++;
  }

  desapilar() {
    if (this.tope === null) return null; // pila vacía: sin errores
    const nodo = this.tope;
    this.tope = nodo.siguiente;
    nodo.siguiente = null;
    this.cantidad--;
    return nodo.dato;
  }

  verTope() {
    return this.tope === null ? null : this.tope.dato;
  }

  estaVacia() {
    return this.cantidad === 0;
  }

  tamanio() {
    return this.cantidad;
  }

  // Deja la pila vacía en O(1): se suelta la referencia al tope.
  vaciar() {
    this.tope = null;
    this.cantidad = 0;
  }

  // O(n), solo para trazas: del fondo al tope.
  aArreglo() {
    const datos = [];
    let actual = this.tope;
    while (actual !== null) {
      datos.unshift(actual.dato);
      actual = actual.siguiente;
    }
    return datos;
  }
}

module.exports = Pila;
