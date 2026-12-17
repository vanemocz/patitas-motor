# patitas-motor

Motor del sistema clínico de **Patitas**, clínica veterinaria de Envigado. Las estructuras de datos están escritas desde cero en JavaScript (Node.js), sin librerías externas.

## Versión v0.2: historiales + recepción

| Archivo | Contenido |
|---|---|
| `src/Nodo.js` | Nodo con `dato` y `siguiente` |
| `src/ListaEnlazada.js` | Lista simplemente enlazada con `cabeza`, `cola` y `tamanio` |
| `src/RegistroClinico.js` | Un historial (`ListaEnlazada`) por mascota, indexado en un `Map` |
| `src/datos.js` | Atenciones digitalizadas de Lola, Toby y Mía |
| `src/reporte.js` | Reporte de cada historial: atenciones, total y última vacunación |
| `src/Cola.js` | Cola FIFO con nodos (`frente`, `final`) |
| `src/Pila.js` | Pila LIFO con nodos (`tope`) |
| `src/Recepcion.js` | Sala de espera con dos colas: urgencias primero, FIFO dentro de cada tipo |
| `src/Editor.js` | Envuelve el registro y permite deshacer y rehacer con dos pilas |
| `src/simulacion.js` | Simulación de la mañana del sábado: llegadas, atención por prioridad, registro en historiales y corrección de un error con deshacer |

### Funcionalidades nuevas en v0.2

- Recepción con prioridad: las urgencias se atienden antes que las consultas generales, sin perder el orden de llegada.
- Deshacer y rehacer de registros y eliminaciones. Una acción nueva invalida el rehacer.
- Simulación de la mañana: reporte con hora de llegada, hora de atención, minutos de espera y promedios por tipo.
- Validación: llamar al siguiente con la sala vacía muestra un mensaje y no falla.

## Requisitos

Node.js 18 o superior.

## Ejecutar

```bash
node src/simulacion.js        # simulación completa de la mañana (v0.2)
node src/reporte.js           # reporte de historiales
node pruebas/nodos.js         # MiniReto 1: nodos enlazados a mano
node pruebas/lista.js         # MiniReto 2: inserción en la lista
node pruebas/correcciones.js  # MiniReto 3: búsqueda y eliminación
node pruebas/cola.js          # MiniReto 5: cola FIFO y medición vs. arreglo
node pruebas/recepcion.js     # MiniReto 6: simulación vs. cálculo manual
node pruebas/editor.js        # MiniReto 7: pila y deshacer/rehacer
node pruebas/simulacion.js    # MiniReto 8: simulación integrada
node pruebas/catalogo.js      # MiniRetos 9-10: catálogo recursivo
node pruebas/recursiva.js     # MiniReto 11: lista recursiva y desbordamiento de pila
```

El proceso de diseño (diagramas, casos borde y complejidades) está en [`bitacora.md`](bitacora.md).
