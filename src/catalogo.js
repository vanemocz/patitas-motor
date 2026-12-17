// Catálogo de servicios de Patitas: categorías con servicios y subcategorías anidadas.
// Todas las funciones son recursivas: ninguna asume una profundidad fija.

// Devuelve una copia nueva del catálogo (así las pruebas pueden modificarlo sin afectar a otras).
function crearCatalogo() {
  return {
    nombre: "Patitas",
    servicios: [],
    subcategorias: [
      {
        nombre: "Consultas",
        servicios: [
          { nombre: "Consulta general", precio: 60000 },
          { nombre: "Consulta a domicilio", precio: 90000 },
        ],
        subcategorias: [
          {
            nombre: "Especializada",
            servicios: [
              { nombre: "Dermatología", precio: 110000 },
              { nombre: "Cardiología", precio: 130000 },
            ],
            subcategorias: [],
          },
        ],
      },
      {
        nombre: "Cirugías",
        servicios: [],
        subcategorias: [
          {
            nombre: "Esterilización",
            servicios: [
              { nombre: "Gata", precio: 280000 },
              { nombre: "Perra", precio: 350000 },
            ],
            subcategorias: [],
          },
          {
            nombre: "Limpieza dental",
            servicios: [{ nombre: "Con anestesia", precio: 150000 }],
            subcategorias: [],
          },
        ],
      },
      {
        nombre: "Vacunas",
        servicios: [
          { nombre: "Rabia", precio: 45000 },
          { nombre: "Triple felina", precio: 85000 },
        ],
        subcategorias: [],
      },
    ],
  };
}

const catalogo = crearCatalogo();
const pesos = (valor) => "$" + valor.toLocaleString("es-CO");

// ---------------------------------------------------------------- MiniReto 9

// Caso base: categoría sin subcategorías → solo sus servicios (el for...of no itera).
// Reducción: cada subcategoría es un catálogo más pequeño.
// Combinación: servicios propios + suma de lo que cuenta cada subcategoría.
function contarServicios(categoria) {
  let total = categoria.servicios.length;
  for (const sub of categoria.subcategorias) {
    total += contarServicios(sub);
  }
  return total;
}

// Caso base: sin subcategorías, se imprime la categoría y sus servicios.
// Reducción: cada subcategoría se lista con nivel + 1.
// Combinación: el orden de impresión (nombre, servicios, subcategorías) arma la jerarquía.
function listarCatalogo(categoria, nivel = 0, salida = console.log) {
  salida(`${"  ".repeat(nivel)}${categoria.nombre}`);
  for (const servicio of categoria.servicios) {
    salida(`${"  ".repeat(nivel + 1)}- ${servicio.nombre}: ${pesos(servicio.precio)}`);
  }
  for (const sub of categoria.subcategorias) {
    listarCatalogo(sub, nivel + 1, salida);
  }
}

// Caso base: sin subcategorías → 1 nivel.
// Reducción: profundidad de cada subcategoría.
// Combinación: 1 + la mayor profundidad entre las subcategorías.
function profundidad(categoria) {
  let maxima = 0;
  for (const sub of categoria.subcategorias) {
    maxima = Math.max(maxima, profundidad(sub));
  }
  return 1 + maxima;
}

// ---------------------------------------------------------------- MiniReto 10

// Devuelve el servicio con ese nombre, o null. Retorno temprano: en cuanto
// una rama lo encuentra, se devuelve sin revisar las ramas restantes.
function buscarServicio(categoria, nombre) {
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) return servicio;
  }
  for (const sub of categoria.subcategorias) {
    const encontrado = buscarServicio(sub, nombre);
    if (encontrado !== null) return encontrado;
  }
  return null;
}

// Auxiliar recursiva: recibe la ruta acumulada hasta la categoría actual.
function rutaAux(categoria, nombre, ruta) {
  const rutaActual = [...ruta, categoria.nombre];
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) return [...rutaActual, servicio.nombre];
  }
  for (const sub of categoria.subcategorias) {
    const encontrada = rutaAux(sub, nombre, rutaActual);
    if (encontrada !== null) return encontrada;
  }
  return null;
}

// Principal: ["Patitas", "Cirugías", "Esterilización", "Gata"] o null.
function rutaDeServicio(categoria, nombre) {
  return rutaAux(categoria, nombre, []);
}

// Auxiliar recursiva: suma de todos los precios, SIN descuento.
function sumarPrecios(categoria) {
  let total = 0;
  for (const servicio of categoria.servicios) total += servicio.precio;
  for (const sub of categoria.subcategorias) total += sumarPrecios(sub);
  return total;
}

// Principal: aplica el 10 % de descuento una sola vez, sobre el total.
const DESCUENTO_PAQUETE = 0.1;
function precioPaquete(categoria) {
  return Math.round(sumarPrecios(categoria) * (1 - DESCUENTO_PAQUETE));
}

// Servicios con min <= precio <= max, en cualquier nivel (en orden de recorrido).
function serviciosEnRango(categoria, min, max) {
  const resultado = categoria.servicios.filter((s) => s.precio >= min && s.precio <= max);
  for (const sub of categoria.subcategorias) {
    resultado.push(...serviciosEnRango(sub, min, max));
  }
  return resultado;
}

// Busca una categoría por nombre (útil para pedir el paquete de una categoría).
function buscarCategoria(categoria, nombre) {
  if (categoria.nombre === nombre) return categoria;
  for (const sub of categoria.subcategorias) {
    const encontrada = buscarCategoria(sub, nombre);
    if (encontrada !== null) return encontrada;
  }
  return null;
}

module.exports = {
  catalogo,
  crearCatalogo,
  contarServicios,
  listarCatalogo,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  sumarPrecios,
  precioPaquete,
  serviciosEnRango,
  buscarCategoria,
  pesos,
};
