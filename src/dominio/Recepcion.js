const Cola = require("../estructuras/Cola");

// Recepción con dos colas: las urgencias se atienden antes que las consultas
// generales, y dentro de cada tipo se respeta el orden de llegada (FIFO).
class Recepcion {
  constructor() {
    this.urgencias = new Cola();
    this.generales = new Cola();
  }

  // O(1)
  registrarLlegada(turno) {
    if (turno.tipo === "Urgencia") this.urgencias.encolar(turno);
    else this.generales.encolar(turno);
  }

  // O(1). Devuelve el siguiente turno, o null si la sala está vacía.
  // Validación de seguridad: con la sala vacía muestra un mensaje y no falla.
  llamarSiguiente() {
    if (!this.urgencias.estaVacia()) return this.urgencias.desencolar();
    if (!this.generales.estaVacia()) return this.generales.desencolar();
    console.log("  [Recepción] La sala de espera está vacía: no hay a quién llamar.");
    return null;
  }

  estaVacia() {
    return this.urgencias.estaVacia() && this.generales.estaVacia();
  }

  enEspera() {
    return this.urgencias.tamanio() + this.generales.tamanio();
  }
}

module.exports = Recepcion;
