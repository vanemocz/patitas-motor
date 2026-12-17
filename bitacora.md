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
