// MiniRetos 9 y 10: funciones recursivas sobre el catálogo.
const cat = require("../src/dominio/catalogo");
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

console.log("\nMiniReto 10: búsquedas, rutas y paquetes");
const c = cat.crearCatalogo();
const nombres = (lista) => lista.map((s) => s.nombre);

// Primer nivel con servicios ("Consulta general", nivel 2), el más profundo ("Cardiología", nivel 3) e inexistente.
verificar("buscarServicio primer nivel: Consulta general", cat.buscarServicio(c, "Consulta general").precio === 60000);
verificar("buscarServicio nivel más profundo: Cardiología", cat.buscarServicio(c, "Cardiología").precio === 130000);
verificar("buscarServicio inexistente: null", cat.buscarServicio(c, "Peluquería") === null);
verificar("buscarServicio en categoría vacía: null", cat.buscarServicio({ nombre: "X", servicios: [], subcategorias: [] }, "Gata") === null);

// Retorno temprano: contar cuántas categorías se visitan con un Proxy que registra los accesos.
let visitadas = [];
function espiar(categoria) {
  return new Proxy(
    { ...categoria, subcategorias: categoria.subcategorias.map(espiar) },
    {
      get(obj, prop) {
        if (prop === "servicios") visitadas.push(obj.nombre);
        return obj[prop];
      },
    }
  );
}
const espiado = espiar(c);
cat.buscarServicio(espiado, "Consulta a domicilio");
verificar("buscarServicio se detiene al encontrar (solo visita Patitas y Consultas)", iguales(visitadas, ["Patitas", "Consultas"]));
visitadas = [];
cat.buscarServicio(espiado, "Gata");
verificar("buscar Gata no visita Limpieza dental ni Vacunas", !visitadas.includes("Limpieza dental") && !visitadas.includes("Vacunas"));

verificar("rutaDeServicio(Gata)", iguales(cat.rutaDeServicio(c, "Gata"), ["Patitas", "Cirugías", "Esterilización", "Gata"]));
verificar("rutaDeServicio(Consulta general)", iguales(cat.rutaDeServicio(c, "Consulta general"), ["Patitas", "Consultas", "Consulta general"]));
verificar("rutaDeServicio(Cardiología)", iguales(cat.rutaDeServicio(c, "Cardiología"), ["Patitas", "Consultas", "Especializada", "Cardiología"]));
verificar("rutaDeServicio(Peluquería) = null", cat.rutaDeServicio(c, "Peluquería") === null);

const cir = cat.buscarCategoria(c, "Cirugías");
verificar("sumarPrecios(Cirugías) = 780.000", cat.sumarPrecios(cir) === 780000);
verificar("precioPaquete(Cirugías) = 702.000", cat.precioPaquete(cir) === 702000);
verificar("precioPaquete(Vacunas) = 117.000 (130.000 - 10 %)", cat.precioPaquete(cat.buscarCategoria(c, "Vacunas")) === 117000);
verificar("precioPaquete(Patitas) = 1.170.000 (1.300.000 - 10 %)", cat.precioPaquete(c) === 1170000);
verificar("precioPaquete de categoría vacía = 0", cat.precioPaquete({ nombre: "X", servicios: [], subcategorias: [] }) === 0);

const enRango = cat.serviciosEnRango(c, 80000, 150000);
verificar(
  "serviciosEnRango(80.000, 150.000) devuelve los cinco correctos",
  iguales(nombres(enRango), ["Consulta a domicilio", "Dermatología", "Cardiología", "Con anestesia", "Triple felina"])
);
verificar("serviciosEnRango sin resultados = []", iguales(cat.serviciosEnRango(c, 1, 10), []));
verificar("serviciosEnRango exacto en nivel profundo (Perra)", iguales(nombres(cat.serviciosEnRango(c, 350000, 350000)), ["Perra"]));

// El error más común: aplicar el descuento en cada llamada recursiva.
function precioPaqueteIncorrecto(categoria) {
  let total = 0;
  for (const s of categoria.servicios) total += s.precio;
  for (const sub of categoria.subcategorias) total += precioPaqueteIncorrecto(sub);
  return Math.round(total * 0.9);
}
const malo = precioPaqueteIncorrecto(cir);
console.log(`  Versión incorrecta (descuento en cada nivel) para Cirugías: ${cat.pesos(malo)} vs. correcto ${cat.pesos(cat.precioPaquete(cir))}`);
console.log(`  Versión incorrecta para todo Patitas: ${cat.pesos(precioPaqueteIncorrecto(c))} vs. correcto ${cat.pesos(cat.precioPaquete(c))}`);
verificar("la versión incorrecta da 631.800 para Cirugías (no 702.000)", malo === 631800);

resumen();
