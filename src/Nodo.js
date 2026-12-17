// Nodo: la pieza mínima de la cadena.
// Guarda un dato (una atención, un turno, una acción...) y una referencia al siguiente nodo.
class Nodo {
  constructor(dato) {
    this.dato = dato;
    this.siguiente = null;
  }
}

module.exports = Nodo;
