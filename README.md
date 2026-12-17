# patitas-motor

Motor del sistema clínico de **Patitas**, clínica veterinaria de Envigado. Las estructuras de datos están escritas desde cero en JavaScript (Node.js), sin librerías externas.

## Versión v0.1: historiales clínicos

| Archivo | Contenido |
|---|---|
| `src/Nodo.js` | Nodo con `dato` y `siguiente` |
| `src/ListaEnlazada.js` | Lista simplemente enlazada con `cabeza`, `cola` y `tamanio` |
| `src/RegistroClinico.js` | Un historial (`ListaEnlazada`) por mascota, indexado en un `Map` |
| `src/datos.js` | Atenciones digitalizadas de Lola, Toby y Mía |
| `src/reporte.js` | Reporte de cada historial: atenciones, total y última vacunación |

## Requisitos

Node.js 18 o superior.

## Ejecutar

```bash
node src/reporte.js           # reporte de historiales
node pruebas/nodos.js         # MiniReto 1: nodos enlazados a mano
node pruebas/lista.js         # MiniReto 2: inserción en la lista
node pruebas/correcciones.js  # MiniReto 3: búsqueda y eliminación
node pruebas/cola.js          # MiniReto 5: cola FIFO y medición vs. arreglo
node src/simulacion.js        # MiniReto 6: simulación de la mañana del sábado
node pruebas/recepcion.js     # MiniReto 6: simulación vs. cálculo manual
node pruebas/editor.js        # MiniReto 7: pila y deshacer/rehacer
```

El proceso de diseño (diagramas, casos borde y complejidades) está en [`bitacora.md`](bitacora.md).
