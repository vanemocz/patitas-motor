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

  // O(n): devuelve el primer dato que cumple condicion(dato), o null.
  buscar(condicion) {
    let actual = this.cabeza;
    while (actual !== null) {
      if (condicion(actual.dato)) return actual.dato;
      actual = actual.siguiente;
    }
    return null;
  }

  // O(n): inserta un nodo después del primer nodo que cumple la condición.
  // Devuelve true si insertó, false si ningún nodo cumple.
  insertarDespuesDe(condicion, dato) {
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      actual = actual.siguiente;
    }
    if (actual === null) return false;

    const nuevo = new Nodo(dato);
    nuevo.siguiente = actual.siguiente;
    actual.siguiente = nuevo;
    if (actual === this.cola) this.cola = nuevo;
    this.tamanio++;
    return true;
  }

  // O(n): elimina el primer nodo que cumple la condición y devuelve su dato, o null.
  // Recorre con dos referencias (anterior y actual) para poder "puentear" el nodo.
  eliminar(condicion) {
    let anterior = null;
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
    }
    if (actual === null) return null; // lista vacía o no existe

    if (anterior === null) {
      this.cabeza = actual.siguiente; // eliminar la cabeza
    } else {
      anterior.siguiente = actual.siguiente; // nodo intermedio o cola
    }
    if (actual === this.cola) this.cola = anterior; // eliminar la cola
    actual.siguiente = null;
    this.tamanio--;
    return actual.dato;
  }

  // O(n) tiempo, O(1) memoria: suma iterativa de dato.costo.
  costoTotal() {
    let total = 0;
    this.recorrer((dato) => (total += dato.costo));
    return total;
  }

  // ------------------------------------------------ Versiones recursivas (MiniReto 11)
  // "Una lista es un nodo seguido de otra lista más pequeña".
  // Caso base en todas: nodo === null (lista vacía).
  // Todas usan O(n) de memoria en la pila de llamadas: un marco por nodo.

  tamanioRecursivo() {
    return this._tamanioDesde(this.cabeza);
  }
  _tamanioDesde(nodo) {
    if (nodo === null) return 0;
    return 1 + this._tamanioDesde(nodo.siguiente);
  }

  costoTotalRecursivo() {
    return this._costoDesde(this.cabeza);
  }
  _costoDesde(nodo) {
    if (nodo === null) return 0;
    return nodo.dato.costo + this._costoDesde(nodo.siguiente);
  }

  buscarRecursivo(condicion) {
    return this._buscarDesde(this.cabeza, condicion);
  }
  _buscarDesde(nodo, condicion) {
    if (nodo === null) return null;
    if (condicion(nodo.dato)) return nodo.dato;
    return this._buscarDesde(nodo.siguiente, condicion);
  }

  // Del más reciente al más antiguo, sin arreglos ni pilas explícitas:
  // primero se baja hasta el final y se imprime al REGRESAR de cada llamada.
  imprimirAlReves(salida = console.log, formato = (dato) => dato) {
    this._imprimirAlRevesDesde(this.cabeza, salida, formato);
  }
  _imprimirAlRevesDesde(nodo, salida, formato) {
    if (nodo === null) return;
    this._imprimirAlRevesDesde(nodo.siguiente, salida, formato);
    salida(formato(nodo.dato));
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
