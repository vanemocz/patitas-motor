# Patitas v1.0: motor del sistema clínico

Motor del nuevo sistema de **Patitas**, clínica veterinaria de barrio en Envigado que atiende perros y gatos. Reemplaza el sistema de papel con:

- **Historiales clínicos** por mascota que no se "rompen" al corregirlos.
- **Recepción** con sala de espera por orden de llegada y **prioridad para urgencias**.
- **Deshacer y rehacer** para los errores de registro de la recepcionista.
- **Catálogo de servicios** anidado, con búsqueda por ruta y precio de paquetes.

Todas las estructuras de datos están escritas **desde cero** en JavaScript, sin librerías externas.

## Requisitos

- Node.js 18 o superior. No hay dependencias que instalar.

## Inicio rápido

```bash
git clone https://github.com/<usuario>/patitas-motor.git
cd patitas-motor
node demo.js           # demostración completa en 5 secciones
node pruebas/todo.js   # pruebas finales: OK / FALLA por estructura
```

## Estructura del proyecto

```
patitas-motor/
├── demo.js                     Demostración del producto (un solo comando)
├── bitacora.md                 Diseño, diagramas, trazas y decisiones de los 12 MiniRetos
├── src/
│   ├── estructuras/            Estructuras de datos genéricas
│   │   ├── Nodo.js
│   │   ├── ListaEnlazada.js
│   │   ├── Cola.js
│   │   └── Pila.js
│   └── dominio/                Lógica de Patitas
│       ├── RegistroClinico.js  Historiales por mascota
│       ├── Recepcion.js        Sala de espera con urgencias
│       ├── Editor.js           Deshacer y rehacer
│       ├── catalogo.js         Catálogo de servicios (recursión)
│       ├── simulacion.js       Simulación de la mañana del sábado
│       ├── reporte.js          Reporte de historiales
│       └── datos.js            Datos digitalizados de Lola, Toby y Mía
└── pruebas/
    ├── todo.js                 Suite final (al menos un caso normal y uno borde por estructura)
    ├── verificar.js            Utilidad OK/FALLA
    └── ...                     Pruebas de cada MiniReto
```

## Estructuras implementadas y su uso en Patitas

| Estructura | Principio | Uso en Patitas |
|---|---|---|
| `Nodo` | Enlace | Pieza base: guarda un dato y la referencia al siguiente |
| `ListaEnlazada` | Secuencial | Historial clínico de cada mascota: atenciones en orden cronológico |
| `Cola` | FIFO | Sala de espera: quien llega primero se atiende primero |
| `Pila` | LIFO | Pilas de deshacer y rehacer del editor |
| `RegistroClinico` | `Map` + listas | Índice de historiales por nombre de mascota |
| `Recepcion` | 2 colas con prioridad | Urgencias antes que consultas generales, FIFO dentro de cada tipo |
| `Editor` | 2 pilas | Revertir y reaplicar registros y eliminaciones |
| Catálogo | Árbol (objetos anidados) + recursión | Servicios, rutas de facturación y paquetes con 10 % de descuento |

## Tabla de complejidades

n = elementos de la estructura; para el catálogo, n = categorías + servicios y d = profundidad.

| Estructura | Operación | Tiempo | Memoria extra |
|---|---|---|---|
| **ListaEnlazada** | `agregarAlFinal`, `agregarAlInicio` | O(1) | O(1) |
| | `recorrer`, `aArreglo` | O(n) | O(1) / O(n) |
| | `buscar`, `insertarDespuesDe`, `eliminar` | O(n) | O(1) |
| | `estaVacia`, `obtenerTamanio` | O(1) | O(1) |
| | `costoTotal` (iterativa) | O(n) | O(1) |
| | `tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo`, `imprimirAlReves` | O(n) | O(n) pila de llamadas |
| **Cola** | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio` | O(1) | O(1) |
| **Pila** | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio`, `vaciar` | O(1) | O(1) |
| **RegistroClinico** | `registrarAtencion`, `obtenerHistorial` | O(1) promedio | O(1) |
| | `costoTotal`, `ultimaVacunacion`, `eliminarAtencion` | O(n) | O(1) / O(n) / O(1) |
| **Recepcion** | `registrarLlegada`, `llamarSiguiente` | O(1) | O(1) |
| **Editor** | `agregar` | O(1) promedio | O(1) |
| | `eliminar` | O(n) | O(1) |
| | `deshacer`, `rehacer` | O(1) en las pilas + O(n) al revertir sobre la lista | O(1) |
| **Catálogo** | `contarServicios`, `listarCatalogo`, `profundidad`, `sumarPrecios`, `precioPaquete` | O(n) | O(d) pila de llamadas |
| | `buscarServicio`, `rutaDeServicio`, `buscarCategoria` | O(n) peor caso (se detiene al encontrar) | O(d) |
| | `serviciosEnRango` | O(n) | O(d) + resultados |

## Demostración (`node demo.js`)

1. **Catálogo de servicios** con su jerarquía, total de servicios y niveles.
2. **Simulación de la mañana del sábado** con urgencias: orden, horas, esperas y promedios (urgencias 8,33 min; generales 58,75 min). Incluye la validación de llamar con la sala vacía.
3. **Corrección con deshacer y rehacer**: el error de registro de Kira corregido automáticamente, y un borrado accidental recuperado.
4. **Historiales finales** de todas las mascotas, más el de Toby del más reciente al más antiguo.
5. **Búsqueda de servicios**: ruta (ej. `Patitas › Cirugías › Esterilización › Gata`), precio de paquetes y servicios por rango de precio.

> Las atenciones registradas durante la simulación tienen costo 0: la tabla del sábado no incluye tarifas y quedan pendientes de facturar.

## Pruebas

```bash
node pruebas/todo.js          # suite final: todas deben decir OK
```

Pruebas detalladas por MiniReto:

```bash
node pruebas/nodos.js         # 1: nodos enlazados a mano (costo total $275.000)
node pruebas/lista.js         # 2: los seis casos de inserción
node pruebas/correcciones.js  # 3: buscar, insertar en medio, eliminar (casos borde)
node src/dominio/reporte.js   # 4: reporte de historiales
node pruebas/cola.js          # 5: cola FIFO + medición contra push/shift con 100.000 turnos
node pruebas/recepcion.js     # 6: simulación vs. cálculo manual
node pruebas/editor.js        # 7: secuencia de deshacer/rehacer de ocho pasos
node pruebas/simulacion.js    # 8: simulación integrada con corrección de errores
node pruebas/catalogo.js      # 9-10: catálogo recursivo, rutas y paquetes
node pruebas/recursiva.js     # 11: lista recursiva y desbordamiento con 100.000 nodos
```

## Historial de versiones

| Versión | Contenido |
|---|---|
| v0.1 | `Nodo`, `ListaEnlazada`, `RegistroClinico` y reporte de historiales |
| v0.2 | `Cola`, `Pila`, `Recepcion`, `Editor` y simulación de la mañana |
| v1.0 | Catálogo recursivo, operaciones recursivas de la lista, módulos en `estructuras/` y `dominio/`, demo y suite de pruebas |

Las decisiones de diseño, diagramas y trazas de cada paso están en [`bitacora.md`](bitacora.md).
