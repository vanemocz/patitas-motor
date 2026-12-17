// MiniRetos 9 y 10: funciones recursivas sobre el catálogo.
const cat = require("../src/catalogo");
const { verificar, iguales, resumen } = require("./verificar");

console.log("MiniReto 9: contar, listar y profundidad");
const catalogo = cat.crearCatalogo();
verificar("contarServicios(catalogo) = 9", cat.contarServicios(catalogo) === 9);
verificar("profundidad(catalogo) = 3", cat.profundidad(catalogo) === 3);
const cirugias = catalogo.subcategorias.find((c) => c.nombre === "Cirugías");
verificar("contarServicios(Cirugías) = 3", cat.contarServicios(cirugias) === 3);
verificar("profundidad de una hoja (Vacunas) = 1", cat.profundidad(catalogo.subcategorias[2]) === 1);
const vacia = { nombre: "X", servicios: [], subcategorias: [] };
verificar("categoría vacía: 0 servicios y 1 nivel", cat.contarServicios(vacia) === 0 && cat.profundidad(vacia) === 1);

const lineas = [];
cat.listarCatalogo(catalogo, 0, (l) => lineas.push(l));
console.log("\n" + lineas.join("\n") + "\n");
verificar("listarCatalogo imprime 9 servicios + 7 categorías", lineas.length === 16);
verificar("sangría: Especializada en nivel 2, Dermatología en nivel 3", lineas.includes("    Especializada") && lineas.some((l) => l.startsWith("      - Dermatología")));

console.log("Agregar Oftalmología dentro de Especializada (sin cambiar el código)");
const especializada = catalogo.subcategorias[0].subcategorias[0];
especializada.subcategorias.push({
  nombre: "Oftalmología",
  servicios: [{ nombre: "Examen de fondo de ojo", precio: 120000 }],
  subcategorias: [],
});
verificar("contarServicios pasa a 10", cat.contarServicios(catalogo) === 10);
verificar("profundidad pasa a 4", cat.profundidad(catalogo) === 4);
const lineas2 = [];
cat.listarCatalogo(catalogo, 0, (l) => lineas2.push(l));
verificar("listarCatalogo muestra Oftalmología en nivel 3", lineas2.includes("      Oftalmología"));
verificar("el catálogo exportado no se modificó", cat.contarServicios(cat.catalogo) === 9);

resumen();
