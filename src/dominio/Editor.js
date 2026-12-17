const Pila = require("../estructuras/Pila");

// Editor del registro clínico con deshacer y rehacer (patrón de dos pilas).
// Cada acción se guarda como un objeto que describe qué se hizo y cómo revertirlo:
//   { tipo: "agregar",  mascota, atencion, creoHistorial }
//   { tipo: "eliminar", mascota, atencion, anterior }   // anterior: dato previo, o null si era la cabeza
class Editor {
  constructor(registro) {
    this.registro = registro;
    this.pilaDeshacer = new Pila();
    this.pilaRehacer = new Pila();
  }

  agregar(mascota, atencion) {
    const creoHistorial = this.registro.obtenerHistorial(mascota) === null;
    this.registro.registrarAtencion(mascota, atencion);
    this._nuevaAccion({ tipo: "agregar", mascota, atencion, creoHistorial });
  }

  // Devuelve la atención eliminada, o null si no existe (en ese caso no es una acción).
  eliminar(mascota, condicion) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (!historial) return null;

    // Se recuerda el dato anterior para poder reinsertar en la misma posición.
    let anterior = null;
    let encontrado = false;
    let previo = null;
    historial.recorrer((dato) => {
      if (!encontrado && condicion(dato)) {
        encontrado = true;
        anterior = previo;
      }
      previo = dato;
    });
    if (!encontrado) return null;

    const atencion = historial.eliminar(condicion);
    this._nuevaAccion({ tipo: "eliminar", mascota, atencion, anterior });
    return atencion;
  }

  // Revierte la última acción. Devuelve la acción revertida, o null si no hay nada.
  deshacer() {
    const accion = this.pilaDeshacer.desapilar();
    if (accion === null) return null;
    this._revertir(accion);
    this.pilaRehacer.apilar(accion);
    return accion;
  }

  // Vuelve a aplicar la última acción deshecha. Devuelve la acción, o null si no hay nada.
  rehacer() {
    const accion = this.pilaRehacer.desapilar();
    if (accion === null) return null;
    this._aplicar(accion);
    this.pilaDeshacer.apilar(accion);
    return accion;
  }

  // Regla de cualquier editor: una acción nueva invalida lo que se podía rehacer.
  _nuevaAccion(accion) {
    this.pilaDeshacer.apilar(accion);
    this.pilaRehacer.vaciar();
  }

  _aplicar(accion) {
    const { tipo, mascota, atencion } = accion;
    if (tipo === "agregar") {
      this.registro.registrarAtencion(mascota, atencion);
    } else {
      this.registro.eliminarAtencion(mascota, (a) => a === atencion);
    }
  }

  _revertir(accion) {
    const { tipo, mascota, atencion } = accion;
    if (tipo === "agregar") {
      this.registro.eliminarAtencion(mascota, (a) => a === atencion);
      if (accion.creoHistorial && this.registro.obtenerHistorial(mascota).estaVacia()) {
        this.registro.historiales.delete(mascota);
      }
    } else {
      const historial = this.registro.obtenerHistorial(mascota);
      if (accion.anterior === null) historial.agregarAlInicio(atencion);
      else historial.insertarDespuesDe((a) => a === accion.anterior, atencion);
    }
  }

  // Texto corto para las trazas: "+A" (agregar) o "-A" (eliminar).
  static describir(accion) {
    return (accion.tipo === "agregar" ? "+" : "-") + accion.atencion.motivo;
  }
}

module.exports = Editor;
