const Nodo = require("./Nodo");

// Lista simplemente enlazada con referencias a cabeza y cola.
class ListaEnlazada {
  constructor() {
    this.cabeza = null;
    this.cola = null;
    this.tamanio = 0;
  }

  // O(1): gracias a la referencia a la cola no hay que recorrer la lista.
  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);
    if (this.cabeza === null) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      this.cola.siguiente = nuevo;
      this.cola = nuevo;
    }
    this.tamanio++;
  }

  // O(1): el nuevo nodo apunta a la cabeza actual y pasa a ser la cabeza.
  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.cabeza;
    this.cabeza = nuevo;
    if (this.cola === null) this.cola = nuevo;
    this.tamanio++;
  }

  // O(n): ejecuta callback(dato) por cada nodo, de la cabeza a la cola.
  recorrer(callback) {
    let actual = this.cabeza;
    while (actual !== null) {
      callback(actual.dato);
      actual = actual.siguiente;
    }
  }

  // O(n)
  aArreglo() {
    const resultado = [];
    this.recorrer((dato) => resultado.push(dato));
    return resultado;
  }

  // O(1)
  estaVacia() {
    return this.tamanio === 0;
  }

  // O(1)
  obtenerTamanio() {
    return this.tamanio;
  }
}

module.exports = ListaEnlazada;
