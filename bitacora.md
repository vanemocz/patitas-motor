# Bitácora: motor Patitas

---

## MiniReto 1: La consulta cero, el repositorio y el nodo

### Diagrama de nodos y flechas (historial de Lola)

```
 cabeza
   │
   ▼
┌──────────────────────┐    ┌──────────────────────┐    ┌──────────────────────┐
│ 02/02 Vacunación     │    │ 15/03 Control peso   │    │ 20/05 Limpieza dental│
│ Dra. Ríos  $85.000   │    │ Dr. Gómez  $40.000   │    │ Dra. Ríos  $150.000  │
│ siguiente ───────────┼───►│ siguiente ───────────┼───►│ siguiente ──► null   │
└──────────────────────┘    └──────────────────────┘    └──────────────────────┘
```

Recorrido: `actual = cabeza`, y mientras `actual !== null` se procesa `actual.dato` y se avanza con `actual = actual.siguiente`. No se usan índices ni arreglos.

Costo total: 85.000 + 40.000 + 150.000 = **$275.000**.

### Experimento: enlace perdido

```
 cabeza
   │
   ▼
┌──────────────────┐        ┌──────────────────┐    ┌──────────────────┐
│ 02/02 Vacunación │        │ 15/03 Control    │───►│ 20/05 Limpieza   │──► null
│ siguiente ──► null        └──────────────────┘    └──────────────────┘
└──────────────────┘              (inalcanzables)
```

Si se asigna `cabeza.siguiente = null`, el recorrido imprime solo la vacunación y termina. Los nodos 2 y 3 siguen en memoria, pero **ninguna referencia accesible apunta a ellos**: la única forma de llegar a un nodo es desde el anterior. Si no queda otra variable que los referencie, el recolector de basura los libera y la historia se pierde. Es lo que decía la directora: "si alguien saca una hoja, ya no sabemos qué pasó después".

---

## MiniReto 2: El historial clínico como lista enlazada

### Dibujos previos: qué referencias cambian

**agregarAlFinal(X)**

| Estado inicial | Antes | Después | Referencias que cambian |
|---|---|---|---|
| Vacía | `cabeza → null`, `cola → null` | `cabeza → [X] ← cola` | `cabeza`, `cola` |
| Un nodo | `cabeza → [A] ← cola` | `cabeza → [A] → [X] ← cola` | `A.siguiente`, `cola` |
| Varios | `cabeza → [A] → [B] ← cola` | `cabeza → [A] → [B] → [X] ← cola` | `B.siguiente` (la cola vieja), `cola` |

**agregarAlInicio(X)**

| Estado inicial | Antes | Después | Referencias que cambian |
|---|---|---|---|
| Vacía | `cabeza → null`, `cola → null` | `cabeza → [X] ← cola` | `cabeza`, `cola` |
| Un nodo | `cabeza → [A] ← cola` | `cabeza → [X] → [A] ← cola` | `X.siguiente`, `cabeza` |
| Varios | `cabeza → [A] → [B] ← cola` | `cabeza → [X] → [A] → [B] ← cola` | `X.siguiente`, `cabeza` |

Caso especial: en una lista vacía, después de la primera inserción `cabeza` y `cola` apuntan **al mismo nodo**.

### Complejidad

| Método | Tiempo | Por qué |
|---|---|---|
| `agregarAlFinal` | O(1) | Se accede directo a `cola`, sin recorrer |
| `agregarAlInicio` | O(1) | Solo se mueve `cabeza` |
| `recorrer(callback)` | O(n) | Visita cada nodo una vez |
| `aArreglo()` | O(n) | Usa `recorrer` |
| `estaVacia()` | O(1) | Compara `tamanio` |
| `obtenerTamanio()` | O(1) | `tamanio` se actualiza en cada inserción |

Las pruebas (`node pruebas/lista.js`) cubren los seis casos de las tablas y, después de cada operación, verifican `cabeza`, `cola`, `tamanio` y que `tamanio` coincida con los nodos contados al recorrer la cadena.

---

## MiniReto 3: Corregir el historial sin romper la cadena

### Dibujos previos: los tres casos de eliminación

Recorrido con dos referencias: `anterior` y `actual`. Cuando `actual` cumple la condición se "puentea".

**1. Eliminar la cabeza** (`anterior === null`)
```
Antes:   cabeza → [A] → [B] → [C] ← cola
Después: cabeza ────────→ [B] → [C] ← cola        cabeza = A.siguiente
                 [A] (desconectado, A.siguiente = null)
```
Si A era el único nodo, `cabeza` queda en `null`, y como A también era la cola, `cola = anterior = null`.

**2. Eliminar un nodo intermedio**
```
Antes:   cabeza → [A] → [B] → [C] ← cola
Después: cabeza → [A] ────────→ [C] ← cola        A.siguiente = B.siguiente
```

**3. Eliminar la cola** (`actual === cola`)
```
Antes:   cabeza → [A] → [B] → [C] ← cola
Después: cabeza → [A] → [B] ← cola                B.siguiente = null, cola = B
                         └─► null
```

### Complejidad

| Operación | Tiempo | Nota |
|---|---|---|
| `buscar(condicion)` | O(n) | Peor caso: no existe o está al final |
| `insertarDespuesDe(condicion, dato)` | O(n) | Buscar es O(n); enlazar es O(1) |
| `eliminar(condicion)` | O(n) | Buscar es O(n); puentear es O(1) |
| Eliminar la cabeza | O(1) | Se encuentra en el primer paso |
| Eliminar la cola | **O(n)** | Ver abajo |

### ¿Por qué eliminar la cola requiere recorrer la lista?

Aunque tengamos la referencia `cola`, en una lista **simplemente** enlazada cada nodo solo conoce a su `siguiente`, no a su anterior. Para eliminar C hay que modificar `B.siguiente = null` y mover `cola` a B, pero la única forma de llegar a B es empezar en la cabeza y avanzar hasta encontrar el nodo cuyo `siguiente` es la cola. Eso son n−1 pasos: O(n). Una lista **doblemente** enlazada (con referencia `anterior` en cada nodo) lo haría en O(1).

### Pruebas (`node pruebas/correcciones.js`)

1. Eliminar en una lista vacía: devuelve `null`, la lista queda igual.
2. Eliminar el único nodo: `cabeza` y `cola` quedan en `null`.
3. Eliminar la cabeza.
4. Eliminar la cola: la nueva cola tiene `siguiente === null`.
5. Eliminar algo que no existe: devuelve `null` y no modifica la lista.
6. Insertar después de la cola: `cola` se actualiza.

Después de cada prueba se verifican `cabeza`, `cola`, `tamanio` y el número de nodos alcanzables desde la cabeza (no quedan nodos inalcanzables contados).

---

## MiniReto 4: Patitas v0.1, historiales completos

### Diseño

```
RegistroClinico.historiales (Map)
 ├─ "Lola" → [02/02 Vacunación] → [15/03 Control peso] → [20/05 Limpieza] → null
 ├─ "Toby" → [10/01 Cojera] → [12/01 Radiografía] → [05/04 Vacunación] → null
 └─ "Mía"  → [18/02 Esterilización] → [25/02 Control posquirúrgico] → null
```

- `registrarAtencion(mascota, atencion)`: si la mascota no tiene historial se crea una `ListaEnlazada`; luego `agregarAlFinal` (O(1)).
- Totales esperados: Lola $275.000, Toby $265.000, Mía $280.000.
- **Última vacunación con `buscar`:** `buscar` devuelve la *primera* coincidencia, que sería la más antigua. Para obtener la más reciente sin usar índices, se arma una lista invertida con `agregarAlInicio` (O(1) por nodo, O(n) total) y se aplica `buscar` sobre ella. Mía no tiene vacunación, así que el reporte dice "sin registro".

### Tabla comparativa: ListaEnlazada vs. arreglo

| Operación | ListaEnlazada (con cabeza y cola) | Arreglo de JS | Explicación |
|---|---|---|---|
| Agregar al final | **O(1)** | O(1) amortizado (`push`) | La lista usa `cola`; el arreglo a veces se redimensiona |
| Agregar al inicio | **O(1)** | O(n) (`unshift`) | El arreglo debe desplazar todos los elementos |
| Acceder a la atención número k | O(k), O(n) en el peor caso | **O(1)** | La lista debe avanzar nodo por nodo; el arreglo calcula la posición |
| Buscar | O(n) | O(n) | Ambos revisan elemento por elemento si no están ordenados |
| Eliminar la primera | **O(1)** | O(n) (`shift`) | La lista mueve `cabeza`; el arreglo reindexa todo |

**Conclusión:** para un historial donde se agregan atenciones al final, se digitalizan antiguas al inicio y se recorre completo, la lista enlazada es adecuada. Si se necesitara acceso frecuente por posición, el arreglo sería mejor.

---

# Día 2: Pilas y colas

## MiniReto 5: La sala de espera, una cola de turnos

### Traza: encolar Lola, Toby, Mía y desencolar una vez

```
Inicio            frente → null                      final → null
encolar(Lola)     frente → [Lola] ← final
encolar(Toby)     frente → [Lola] → [Toby] ← final
encolar(Mía)      frente → [Lola] → [Toby] → [Mía] ← final
desencolar()=Lola frente → [Toby] → [Mía] ← final      ([Lola] queda desconectado)
```

- `encolar`: el nodo nuevo se enlaza después de `final` y pasa a ser `final`. Si la cola estaba vacía, también es `frente`.
- `desencolar`: se devuelve el dato de `frente` y `frente` avanza. Si la cola queda vacía, `final` también pasa a `null`. Si ya estaba vacía, devuelve `null` sin error.

### Medición con 100.000 turnos (`node pruebas/cola.js`, Node v26, `console.time`)

| Operación ×100.000 | Cola (nodos) | Arreglo (`push`/`shift`) |
|---|---|---|
| Encolar / `push` | ~10 ms | ~2 ms |
| Desencolar / `shift` | **~1 ms** | **~770 ms** |
| Sala siempre llena (100.000 en fila): atender uno y recibir otro, ×100.000 | **~3 ms** | **~1.600 ms** |

*(Los tiempos varían entre ejecuciones; lo que importa es el orden de magnitud.)*

### Complejidad y explicación de la diferencia

| Operación | Cola (nodos) | Arreglo |
|---|---|---|
| encolar / `push` | O(1) | O(1) amortizado |
| desencolar / `shift` | **O(1)** | **O(n)** |
| verFrente / `arr[0]` | O(1) | O(1) |
| tamanio / `length` | O(1) | O(1) |

`shift()` saca el elemento de la posición 0 y luego **desplaza todos los demás una posición** para que el índice 0 vuelva a estar ocupado: n−1 movimientos por cada llamada. Atender 100.000 turnos cuesta aproximadamente n²/2 movimientos (~5.000 millones). La `Cola` con nodos solo mueve la referencia `frente` al siguiente nodo, sin tocar los demás, así que desencolar es O(1) sin importar cuántos esperen. El `push` del arreglo es algo más rápido que `encolar` porque no crea un objeto `Nodo` por elemento, pero esa ventaja constante es mínima frente al costo de `shift`.

---

## MiniReto 6: Urgencias primero

### Cálculo manual (antes de programar)

Reglas: un consultorio, 20 min por atención, urgencias antes que generales, FIFO dentro de cada tipo, y solo se atiende a quien ya llegó.

| Reloj (consultorio libre) | Llegaron y esperan | Se atiende | Inicio–Fin | Espera |
|---|---|---|---|---|
| 8:00 | Toby(G) | Toby | 8:00–8:20 | 0 |
| 8:20 | Max(G 8:05), **Luna(U 8:10)**, Simón(G 8:20) | Luna | 8:20–8:40 | 10 |
| 8:40 | Max, Simón, **Kira(U 8:25)**, Nala(G 8:40) | Kira | 8:40–9:00 | 15 |
| 9:00 | Max, Simón, Nala, **Rocky(U 9:00)** | Rocky | 9:00–9:20 | 0 |
| 9:20 | Max, Simón, Nala | Max | 9:20–9:40 | 75 |
| 9:40 | Simón, Nala | Simón | 9:40–10:00 | 80 |
| 10:00 | Nala | Nala | 10:00–10:20 | 80 |

- Promedio urgencias: (10 + 15 + 0) / 3 = **8,33 min**
- Promedio generales: (0 + 75 + 80 + 80) / 4 = **58,75 min**

### Diseño de la simulación (`src/simulacion.js`)

Las horas se convierten a minutos desde la medianoche (8:00 → 480). Las llegadas se guardan en una `Cola` de pendientes y el reloj avanza por eventos:

1. Se registran en `Recepcion` todas las llegadas con `hora <= reloj`.
2. Si nadie espera, el reloj salta a la siguiente llegada.
3. Si alguien espera, se llama a `llamarSiguiente()`, se registra la atención y `reloj = fin`.

### Comparación programa vs. cálculo manual

`node src/simulacion.js` produce exactamente el mismo orden, horas y esperas, con promedios 8,33 y 58,75. `pruebas/recepcion.js` lo verifica de forma automática. **Coinciden.**

### Caso delicado analizado: llegadas simultáneas

- **Síntoma posible:** a las 9:00 Rocky (urgencia) llega justo cuando el consultorio queda libre. Si el programa llama al siguiente *antes* de registrar las llegadas de ese minuto, atiende a Max a las 9:00 y Rocky espera hasta las 9:20.
- **Hipótesis:** el orden de los pasos del bucle importa. La condición de llegada debe ser `<=` y no `<`, y las llegadas deben procesarse antes de llamar.
- **Corrección aplicada:** el paso 1 registra *todas* las llegadas con `horaLlegada <= reloj` antes del paso 3. Lo mismo aplica a Simón (8:20). Con eso, el resultado coincide con la tabla manual.

---

## MiniReto 7: Deshacer y rehacer, la pila

### Decisión: pila con nodos

`Pila` se construyó con **nodos**: el `tope` es el primer nodo de la cadena. `apilar` crea un nodo que apunta al tope actual; `desapilar` mueve el tope a `tope.siguiente`. Ambas son O(1) **garantizado**, sin redimensionamientos, y reutilizan la clase `Nodo` del Día 1, igual que la `Cola`. Un arreglo con `push`/`pop` también sería O(1) amortizado y válido, pero con nodos todo el motor queda construido sobre la misma pieza.

| Operación | Complejidad |
|---|---|
| `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio`, `vaciar` | O(1) |
| `aArreglo` (solo para trazas) | O(n²) por `unshift`, aceptable porque no se usa en producción |

### Diseño del Editor

- Cada acción es un objeto **que describe qué se hizo y cómo revertirlo**:
  - `{ tipo: "agregar", mascota, atencion, creoHistorial }` → se revierte eliminando esa misma atención (por referencia).
  - `{ tipo: "eliminar", mascota, atencion, anterior }` → se revierte reinsertando la atención **después de `anterior`** (o al inicio si `anterior` es `null`). Así vuelve a su posición original.
- `deshacer`: desapila de *deshacer*, revierte y apila en *rehacer*.
- `rehacer`: desapila de *rehacer*, aplica y apila en *deshacer*.
- **Regla del editor:** toda acción nueva vacía la pila de rehacer. Un `eliminar` que no encuentra nada no es una acción, así que no se apila ni vacía *rehacer*.

### Traza de la secuencia (`node pruebas/editor.js`)

Pilas escritas del fondo al tope. `+X` = agregar X, `-X` = eliminar X.

| # | Acción | Historial de Lola | Pila deshacer | Pila rehacer |
|---|---|---|---|---|
| 1 | agregar A | [A] | [+A] | [] |
| 2 | agregar B | [A, B] | [+A, +B] | [] |
| 3 | eliminar A | [B] | [+A, +B, -A] | [] |
| 4 | deshacer | [A, B] | [+A, +B] | [-A] |
| 5 | deshacer | [A] | [+A] | [-A, +B] |
| 6 | rehacer | [A, B] | [+A, +B] | [-A] |
| 7 | agregar C | [A, B, C] | [+A, +B, +C] | [] ← acción nueva vacía *rehacer* |
| 8 | rehacer | [A, B, C] | [+A, +B, +C] | [] ← no hace nada |

En el paso 4, A vuelve **al inicio** (era la cabeza), no al final. En el paso 8, `rehacer()` devuelve `null`: el `-A` pendiente se descartó en el paso 7.

Casos borde probados: deshacer y rehacer con pilas vacías no lanzan errores, eliminar algo inexistente no se registra como acción, y deshacer la eliminación de un nodo intermedio lo reinserta en su posición.

---

## MiniReto 8: Patitas v0.2, la recepción completa

### Integración

```
llegadas ──► Cola pendientes ──► Recepcion (urgencias: Cola, generales: Cola)
                                      │ llamarSiguiente()
                                      ▼
                                 consultorio (20 min)
                                      │ atención terminada
                                      ▼
                     Editor.agregar(mascota, atencion) ──► Pila deshacer
                                      │
                                      ▼
                RegistroClinico (Map) ──► ListaEnlazada por mascota
```

- Cada atención terminada se registra en el historial con `Editor.agregar`.
- **Error simulado:** al terminar la atención de Kira, la recepcionista la registra en el historial de **Luna** (la mascota anterior). El sistema verifica que la última atención del historial de la mascota atendida sea la recién creada. Como no lo es, muestra `[Error]`, llama a `editor.deshacer()` (que la quita del historial de Luna) y la registra en el de Kira: `[Corregido]`.
- **Validación de seguridad:** `Recepcion.llamarSiguiente()` con la sala vacía imprime `La sala de espera está vacía` y devuelve `null`, sin lanzar errores.
- Los historiales del Día 1 se conservan: Toby suma su "Control de vacunas" del sábado a sus tres atenciones previas.

### Tabla de estructuras del motor

| Estructura | Principio | Uso en Patitas | Operaciones principales y complejidad |
|---|---|---|---|
| `Nodo` | Enlace | Pieza base de lista, cola y pila | crear: O(1) |
| `ListaEnlazada` | Secuencial | Historial clínico de cada mascota | agregarAlFinal O(1), agregarAlInicio O(1), recorrer O(n), buscar O(n), insertarDespuesDe O(n), eliminar O(n) |
| `RegistroClinico` (Map + listas) | Índice por clave | Historiales de todas las mascotas | registrarAtencion O(1)*, obtenerHistorial O(1)*, costoTotal O(n), ultimaVacunacion O(n) |
| `Cola` | FIFO | Sala de espera (pendientes, urgencias, generales) | encolar O(1), desencolar O(1), verFrente O(1), tamanio O(1) |
| `Recepcion` (2 colas) | FIFO con prioridad | Urgencias antes que generales | registrarLlegada O(1), llamarSiguiente O(1) |
| `Pila` | LIFO | Pilas de deshacer y rehacer | apilar O(1), desapilar O(1), verTope O(1), vaciar O(1) |
| `Editor` (2 pilas) | LIFO | Corregir errores de registro | agregar O(1)*, eliminar O(n), deshacer/rehacer O(1) para agregar y O(n) para eliminar** |

\* O(1) promedio por el `Map`.
\*\* Revertir o reaplicar una acción ejecuta la operación inversa sobre la lista: eliminar una atención por referencia o reinsertarla después de su anterior es O(n). Las operaciones sobre las pilas son O(1).

---

# Día 3: Recursión

## MiniReto 9: El catálogo de servicios anidado

### Diseño de cada función (antes de programar)

| Función | Caso base | Reducción | Combinación |
|---|---|---|---|
| `contarServicios(cat)` | Categoría sin subcategorías: devuelve `cat.servicios.length` (el `for...of` no itera) | Llamar sobre cada subcategoría, que es un catálogo más pequeño | `servicios.length + Σ contarServicios(sub)` |
| `listarCatalogo(cat, nivel)` | Sin subcategorías: imprime el nombre y sus servicios con sangría `"  ".repeat(nivel)` | Llamar con cada subcategoría y `nivel + 1` | El orden de impresión (nombre → servicios → subcategorías) construye la jerarquía |
| `profundidad(cat)` | Sin subcategorías: `1` | Profundidad de cada subcategoría | `1 + max(profundidad(sub))` |

Ninguna función usa ciclos anidados de profundidad fija: el único `for...of` recorre las subcategorías *del nivel actual*, y la recursión baja a los demás niveles.

### Resultados (`node pruebas/catalogo.js`)

- `contarServicios(catalogo)` = **9**
- `profundidad(catalogo)` = **3** (Patitas → Consultas → Especializada)
- Al agregar **Oftalmología** (un servicio) dentro de Especializada, sin tocar el código: `contarServicios` = **10**, `profundidad` = **4**, y `listarCatalogo` la muestra con la sangría correcta.

### Traza de la pila de llamadas: `contarServicios(Cirugías)`

```
contarServicios(Cirugías)                     total = 0 (sin servicios propios)
│  pila: [Cirugías]
├─► contarServicios(Esterilización)           total = 2 (Gata, Perra)
│     pila: [Cirugías, Esterilización]
│     sin subcategorías → caso base
│   ◄── devuelve 2                            Cirugías: total = 0 + 2 = 2
│  pila: [Cirugías]
├─► contarServicios(Limpieza dental)          total = 1 (Con anestesia)
│     pila: [Cirugías, Limpieza dental]
│     sin subcategorías → caso base
│   ◄── devuelve 1                            Cirugías: total = 2 + 1 = 3
│  pila: [Cirugías]
◄── devuelve 3
pila: []
```

La pila de llamadas nunca supera la profundidad del árbol: la profundidad máxima es 2 marcos para Cirugías y 3 para el catálogo completo.

---

## MiniReto 10: Buscar en profundidad, rutas y paquetes

### Diseño

| Función | Caso base | Reducción | Combinación |
|---|---|---|---|
| `buscarServicio(cat, nombre)` | El servicio está en `cat.servicios`: se devuelve. Sin subcategorías y sin coincidencia: `null` | Buscar en cada subcategoría | **Retorno temprano:** la primera rama que devuelve algo distinto de `null` termina la búsqueda |
| `rutaDeServicio(cat, nombre)` → `rutaAux(cat, nombre, ruta)` | Encontrado: `[...ruta, cat.nombre, servicio.nombre]` | `rutaAux(sub, nombre, [...ruta, cat.nombre])` | Igual que buscar: la primera ruta no nula sube intacta |
| `precioPaquete(cat)` → `sumarPrecios(cat)` | Sin subcategorías: suma de sus precios | `sumarPrecios(sub)` | Suma. El **descuento se aplica una sola vez** en la función principal |
| `serviciosEnRango(cat, min, max)` | Sin subcategorías: servicios propios filtrados | Llamar sobre cada subcategoría | Concatenar los resultados |

Separar la **auxiliar recursiva** (que suma o acumula la ruta) de la **función principal** (que inicializa la ruta o aplica el descuento) evita que una regla de "una sola vez" se repita en cada nivel.

### Pruebas (primer nivel, nivel más profundo e inexistente)

- `buscarServicio`: "Consulta general" (primer nivel con servicios), "Cardiología" (nivel más profundo) y "Peluquería" → `null`. Con un `Proxy` que registra las categorías visitadas, buscar "Consulta a domicilio" solo visita *Patitas* y *Consultas*: **no sigue recorriendo** después de encontrarlo.
- `rutaDeServicio(catalogo, "Gata")` → `["Patitas", "Cirugías", "Esterilización", "Gata"]`; `"Peluquería"` → `null`.
- `precioPaquete(Cirugías)` → 780.000 × 0,9 = **702.000**.
- `serviciosEnRango(catalogo, 80000, 150000)` → Consulta a domicilio (90.000), Dermatología (110.000), Cardiología (130.000), Con anestesia (150.000) y Triple felina (85.000): **5 servicios** (los límites son inclusivos).

### El error más común: aplicar el descuento en cada llamada recursiva

```js
function precioPaqueteIncorrecto(cat) {
  let total = suma de cat.servicios;
  for (const sub of cat.subcategorias) total += precioPaqueteIncorrecto(sub); // ya viene con descuento
  return total * 0.9;                                                       // y se descuenta otra vez
}
```

**Cirugías:**

| Nivel | Cálculo incorrecto | Resultado |
|---|---|---|
| Esterilización | (280.000 + 350.000) × 0,9 | 567.000 |
| Limpieza dental | 150.000 × 0,9 | 135.000 |
| Cirugías | (0 + 567.000 + 135.000) × 0,9 | **631.800** |

Correcto: (280.000 + 350.000 + 150.000) × 0,9 = **702.000**. La diferencia es de **$70.200**: los servicios del segundo nivel recibieron el descuento dos veces (0,9 × 0,9 = 0,81, o sea un 19 %).

**Todo Patitas:** la versión incorrecta da **$970.380** contra **$1.170.000** correctos. Dermatología y Cardiología están a 3 niveles de profundidad y reciben 0,9³ = 0,729, o sea un 27,1 % de descuento. El error crece con la profundidad, así que un catálogo más anidado sería todavía más barato por accidente.

---

## MiniReto 11: El historial, de forma recursiva

### Idea: una lista es un nodo seguido de una lista más pequeña

Cada operación tiene un método público que llama a una **auxiliar que recibe un nodo**:

| Método | Auxiliar | Caso base | Reducción | Combinación |
|---|---|---|---|---|
| `tamanioRecursivo()` | `_tamanioDesde(nodo)` | `nodo === null` → 0 | `nodo.siguiente` | `1 + resto` |
| `costoTotalRecursivo()` | `_costoDesde(nodo)` | `null` → 0 | `nodo.siguiente` | `nodo.dato.costo + resto` |
| `buscarRecursivo(cond)` | `_buscarDesde(nodo, cond)` | `null` → `null`; `cond(dato)` → dato | `nodo.siguiente` | Se devuelve tal cual (retorno temprano) |
| `imprimirAlReves()` | `_imprimirAlRevesDesde(nodo)` | `null` → no hace nada | `nodo.siguiente` | Imprime **después** de la llamada recursiva |

### ¿Por qué `imprimirAlReves` no necesita arreglos ni pilas?

```
_imprimir(02/02)                 ← pila: [02/02]
  _imprimir(15/03)               ← pila: [02/02, 15/03]
    _imprimir(20/05)             ← pila: [02/02, 15/03, 20/05]
      _imprimir(null) → return   ← caso base
    imprime 20/05                ← al regresar, se desapila 20/05
  imprime 15/03
imprime 02/02
```

Cada llamada queda **suspendida** en la pila de llamadas del motor de JavaScript, con su `nodo` guardado, hasta que vuelve la llamada siguiente. Al regresar, los marcos se desapilan en orden LIFO, así que la pila de llamadas cumple el papel de la `Pila` explícita.

### Verificación con Lola, Toby y Mía (`node pruebas/recursiva.js`)

En las tres mascotas, `tamanioRecursivo` = `obtenerTamanio`, `costoTotalRecursivo` = `costoTotal` (275.000 / 265.000 / 280.000), `buscarRecursivo` = `buscar` con 3 condiciones (incluida una sin coincidencia), e `imprimirAlReves` devuelve exactamente el orden inverso de `aArreglo()`.

### Desbordamiento con 100.000 atenciones

```
tamanioRecursivo(): RangeError: Maximum call stack size exceeded
Límite aproximado en este equipo (Node v26): ~10.000 nodos
```

**Causa:** cada llamada recursiva reserva un **marco** en la pila de llamadas (parámetros, variables locales y dirección de retorno), y ese marco no se libera hasta que la llamada siguiente termina. Para n nodos hay n marcos vivos al mismo tiempo: memoria **O(n)**. La pila de V8 tiene un tamaño fijo (alrededor de 1 MB), así que se agota cerca de los 10.000 marcos. JavaScript (V8) no implementa optimización de llamadas de cola, así que reescribir la función en forma "tail-recursive" no lo evita. Las versiones iterativas usan un solo marco y una variable `actual`: memoria **O(1)**. Por eso con 100.000 nodos funcionan sin problema.

### Tabla comparativa

| Operación | Iterativa: tiempo | Iterativa: memoria | Recursiva: tiempo | Recursiva: memoria |
|---|---|---|---|---|
| Tamaño | O(1) (atributo `tamanio`), O(n) si se cuenta | O(1) | O(n) | O(n) pila |
| Costo total | O(n) | O(1) | O(n) | O(n) pila |
| Buscar | O(n) | O(1) | O(n) | O(n) pila (peor caso) |
| Imprimir al revés | O(n) | O(n) (arreglo o `Pila` auxiliar) | O(n) | O(n) pila |

### Decisión: versión oficial en el motor

| Operación | Oficial | Justificación |
|---|---|---|
| Tamaño | **Atributo `tamanio`** (O(1)) | No hay que recorrer: se mantiene en cada inserción y eliminación |
| Costo total | **Iterativa** | Mismo tiempo y memoria O(1); no tiene límite de tamaño |
| Buscar | **Iterativa** | Igual que el costo: la recursiva no aporta nada y puede desbordar |
| Imprimir al revés | **Recursiva** | Ambas usan O(n) de memoria y la recursiva es la más simple. El historial de una mascota tiene decenas de atenciones, muy lejos del límite de ~10.000. Si el motor llegara a procesar listas masivas, se cambiaría por la versión con `Pila`. |

Las versiones recursivas se conservan en `ListaEnlazada` como material de estudio y para las pruebas de equivalencia.

---

## MiniReto 12: Patitas v1.0, lanzamiento

### Organización final

- `src/estructuras/`: `Nodo`, `ListaEnlazada`, `Cola`, `Pila` (genéricas, no saben nada de mascotas).
- `src/dominio/`: `RegistroClinico`, `Recepcion`, `Editor`, `catalogo`, `simulacion`, `reporte`, `datos` (la lógica de Patitas, construida sobre las estructuras).
- `demo.js` en la raíz muestra las 5 secciones: catálogo, simulación con urgencias, deshacer/rehacer, historiales finales y búsqueda con ruta y paquete.
- `pruebas/todo.js`: suite final con al menos un caso normal y uno borde por estructura (30 pruebas, todas OK).
- Se verificó que el repositorio se puede clonar y ejecutar desde cero (`git clone` en una carpeta vacía → `node demo.js` y `node pruebas/todo.js` sin errores).

---

# Cierre de la semana: resumen de los 12 MiniRetos

| # | MiniReto | Qué construí | Estructura elegida | Por qué |
|---|---|---|---|---|
| 1 | La consulta cero | Clase `Nodo` y tres atenciones de Lola enlazadas a mano | Nodos enlazados | Modela la carpeta de la directora: cada hoja apunta a la siguiente. Descubrí que perder un enlace hace inalcanzable el resto |
| 2 | Historial como lista | `ListaEnlazada` con `cabeza`, `cola`, `tamanio` | Lista simplemente enlazada con referencia a la cola | Agregar al final (atenciones nuevas) y al inicio (digitalización de papel) en O(1) |
| 3 | Corregir sin romper | `buscar`, `insertarDespuesDe`, `eliminar` | La misma lista, recorrida con `anterior`/`actual` | Corregir duplicados y olvidos sin cortar la cadena, cubriendo cabeza, cola y lista vacía |
| 4 | Patitas v0.1 | `RegistroClinico`, reporte y tabla lista vs. arreglo | `Map` de nombre → `ListaEnlazada` | Acceso O(1) al historial de cada mascota; cada historial crece por el final |
| 5 | Sala de espera | `Cola` con `frente` y `final` | Cola FIFO con nodos | `shift()` de un arreglo es O(n): 770 ms contra 1 ms con 100.000 turnos |
| 6 | Urgencias primero | `Recepcion` y simulación por eventos | Dos colas (urgencias y generales) | La prioridad se resuelve revisando primero la cola de urgencias, sin perder el orden de llegada dentro de cada tipo |
| 7 | Deshacer y rehacer | `Pila` y `Editor` | Dos pilas LIFO con nodos | La última acción es la primera en deshacerse; una acción nueva vacía *rehacer* |
| 8 | Patitas v0.2 | Simulación integrada con corrección de errores | Cola + Pila + Lista + Map | Cada estructura resuelve una parte: turnos (FIFO), correcciones (LIFO), historiales (secuencial) |
| 9 | Catálogo anidado | `contarServicios`, `listarCatalogo`, `profundidad` | Árbol de objetos + recursión | La profundidad es variable: un ciclo anidado fijo no sirve. La recursión se adapta sola (Oftalmología) |
| 10 | Rutas y paquetes | `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango` | Recursión con retorno temprano y auxiliares | Separar la suma recursiva del descuento evita el error de 631.800 vs. 702.000 |
| 11 | Historial recursivo | Versiones recursivas de la lista e `imprimirAlReves` | Recursión sobre nodos (caso base `null`) | Es elegante, pero usa O(n) de pila y desborda con ~10.000 nodos; las versiones oficiales son iterativas, salvo imprimir al revés |
| 12 | Patitas v1.0 | `demo.js`, `pruebas/todo.js`, README de producto | Todas | Integrar y documentar para que otro desarrollador pueda continuar |

**Lección de la semana:** no hay una estructura "mejor" en general, sino una adecuada para cada problema. La pregunta clave fue siempre **por dónde entra y por dónde sale la información**: por el final y en orden (lista), por un extremo y por el otro (cola), por el mismo extremo (pila), o en niveles de profundidad desconocida (árbol con recursión).
