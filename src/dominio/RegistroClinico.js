const ListaEnlazada = require("../estructuras/ListaEnlazada");

// Índice de historiales: nombre de mascota -> ListaEnlazada de atenciones.
// Composición: el registro USA listas enlazadas, no hereda de ellas.
class RegistroClinico {
  constructor() {
    this.historiales = new Map();
  }

  // O(1) promedio: Map.get + agregarAlFinal.
  registrarAtencion(mascota, atencion) {
    if (!this.historiales.has(mascota)) {
      this.historiales.set(mascota, new ListaEnlazada());
    }
    this.historiales.get(mascota).agregarAlFinal(atencion);
  }

  // O(1) promedio. Devuelve la lista de la mascota o null.
  obtenerHistorial(mascota) {
    return this.historiales.get(mascota) || null;
  }

  // O(n) sobre el historial de la mascota.
  eliminarAtencion(mascota, condicion) {
    const historial = this.obtenerHistorial(mascota);
    return historial ? historial.eliminar(condicion) : null;
  }

  mascotas() {
    return [...this.historiales.keys()];
  }

  // O(n): suma recorriendo la lista.
  costoTotal(mascota) {
    const historial = this.obtenerHistorial(mascota);
    let total = 0;
    if (historial) historial.recorrer((a) => (total += a.costo));
    return total;
  }

  // O(n): la última vacunación es la más reciente. Como buscar devuelve la PRIMERA
  // coincidencia, se arma una lista invertida (agregarAlInicio, O(1) cada una)
  // y se busca ahí; así la primera coincidencia es la más reciente.
  ultimaVacunacion(mascota) {
    const historial = this.obtenerHistorial(mascota);
    if (!historial) return null;
    const invertida = new ListaEnlazada();
    historial.recorrer((a) => invertida.agregarAlInicio(a));
    return invertida.buscar((a) => /^vacunaci[oó]n/i.test(a.motivo));
  }
}

module.exports = RegistroClinico;
