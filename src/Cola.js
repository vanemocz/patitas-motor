const Nodo = require("./Nodo");

// Cola FIFO basada en nodos: se encola por el final y se desencola por el frente.
// Todas las operaciones son O(1) y ninguna usa ciclos.
class Cola {
  constructor() {
    this.frente = null;
    this.final = null;
    this.cantidad = 0;
  }

  encolar(dato) {
    const nuevo = new Nodo(dato);
    if (this.final === null) {
      this.frente = nuevo;
    } else {
      this.final.siguiente = nuevo;
    }
    this.final = nuevo;
    this.cantidad++;
  }

  desencolar() {
    if (this.frente === null) return null; // cola vacía: sin errores
    const nodo = this.frente;
    this.frente = nodo.siguiente;
    if (this.frente === null) this.final = null; // quedó vacía
    nodo.siguiente = null;
    this.cantidad--;
    return nodo.dato;
  }

  verFrente() {
    return this.frente === null ? null : this.frente.dato;
  }

  estaVacia() {
    return this.cantidad === 0;
  }

  tamanio() {
    return this.cantidad;
  }

  // O(n): solo para trazas y depuración.
  aArreglo() {
    const datos = [];
    let actual = this.frente;
    while (actual !== null) {
      datos.push(actual.dato);
      actual = actual.siguiente;
    }
    return datos;
  }
}

module.exports = Cola;
