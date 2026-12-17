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

module.exports = {
  catalogo,
  crearCatalogo,
  contarServicios,
  listarCatalogo,
  profundidad,
};
