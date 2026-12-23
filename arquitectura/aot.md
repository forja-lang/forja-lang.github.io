# AOT nativo

`forja aot <archivo.fa> [salida]` compila a código máquina real:

1. AST → LLVM IR (`forja::compilar_a_llvm`).
2. Normalización del IR (main, labels, temporales, strings).
3. `clang -O3` genera el ejecutable.
4. Sin intérprete ni bytecode embebido.

`forja compilar` intenta esta ruta primero y cae al AOT de bytecode
(stub `forja-rt` + `.fbc`) si LLVM o clang no están disponibles.

## Medición

```bash
python scripts/bench-aot.py --runs 5
```

Baseline en `benches/aot-baseline.json`.

## Memoización

En `forja.yaml`:

```yaml
memoizacion: verdadero
```

Por defecto está activada. Desactivala con:

```yaml
memoizacion: falso
```

Sólo aplica a funciones puras, recursivas, de un `i64` a `i64`.

## Cobertura y límites

El backend nativo no es un intérprete disfrazado: cada primitiva de la stdlib
que usa el corpus tiene su equivalente en `src/backend_llvm/runtime.c`. Cuando
falta una, el mensaje dice cuál y qué hacer (`forja compilar` / `forja run`)
en vez de caer en silencio.

### Cómo se mide

```bash
# paridad de los ejemplos: mismo stdout que la VM
bash scripts/paridad-native-vm.sh
```

El script compila cada ejemplo con `FORJA_AOT_NATIVO_OBLIGATORIO=1` (si el AOT
falla, falla; no cae a bytecode), compara la salida byte a byte y clasifica:

- **coinciden**: mismo stdout.
- **no bajan a nativo**: error de compilación explicado (primitiva faltante,
  constructo fuera del subconjunto, ejemplo GUI…).
- **difieren**: salida distinta (nunca aceptable fuera de exclusiones).
- **revientan**: señal (nunca aceptable).
- **no terminan**: se colgaron más de `TIMEOUT`.

Los casos que difieren *por diseño* (aleatoriedad sin semilla, marcas de tiempo,
orden de hilos) están en `scripts/paridad-exclusiones`, cada uno con su motivo.

### Qué falta y por qué (no es una lista de deseos)

**Decisión de producto**

- SQLite (`707`, `740`): vendorizar el amalgama no se hizo; `_sqlite_*` no tiene
  equivalente nativo y el mensaje lo dice.
- Apps GUI: la UI actual (`std/ui`) sí compila en AOT nativo (`forja aot`, GDI
  por software). La GUI anterior (`importar gui`, Xilem/Masonry) y su runtime
  `forja-rt-gui` fueron eliminados; los 26 ejemplos viejos de `ejemplos/gui/`
  ya no aplican.

**Bloque grande, sin empezar**

- `_json_parsear` (`209`), `_h2_preface` (`221`), `_ws_handshake_*` (`219`),
  `_proceso_ejecutar` (`738`): primitivas con lógica propia (parser, HTTP/2,
  WebSocket, procesos).
- `_sha224/384/512` (`706`): SHA-512 en C.

**Modelo de valores dinámicos (el próximo escalón real)**

Un slot `Entero` guarda un `i64` que puede ser un entero, un puntero, un nulo o
los bits de un decimal. Hoy hay tres mecanismos (`FORJA_T_CAJA`, el centinela
`INT64_MIN` y el tag por casilla de mapas/arreglos) que cubren lo que el corpus
usa, pero no alcanzan cuando el **tipo de la casilla** se pierde al leer:

```forja
funcion intercambiar<T, U>(a: T, b: U) -> auto { retornar [b, a] }
variable x, y = intercambiar("Activo", falso)   # x debe imprimir "Activo"
```

(`102`, `143`, `194_enums_tuplas`). Cerrarlo pide que la lectura de una casilla
devuelva **valor + tag** (una caja) y que `longitud`, indexado, `a_texto` y la
aritmética sepan desenvolverla. Compilarlo antes de eso imprimiría `0` donde la
VM dice `falso`, que es peor que el error explícito de hoy.

### Diferencias conocidas (con reproductor)

No hay ejemplo del corpus que las ejercite; quedan documentadas para que no se
redescubran:

```forja
variable m = {"activo": falso}
variable b = m["activo"]
escribir(a_texto(b))          # VM: falso   nativo: 0
```

El tag de la casilla se pierde al guardarlo en una variable `Entero` (mismo
motivo que el punto anterior). `escribir(m["activo"])` sí coincide, porque ahí
la lectura va por `forja_mapa_valor_a_texto_*`.

```forja
escribir(a_texto(0 == falso)) # VM: falso   nativo: verdadero
```

Un `0` en un slot sin tipo no distingue entero de `falso`; el centinela cubre
`nulo` pero no los booleanos.

### Semántica que sí se copia de la VM (a propósito)

- `nulo` en una casilla sin tipo viaja como `INT64_MIN` (el 0 es el entero 0 y el
  puntero nulo a la vez).
- `retornar nulo` de una función con puntero devuelve `null`; imprimir y
  concatenar lo muestran como "nulo".
- `mapa.campo` lee como `mapa["campo"]`. **Escribe** el mapa (la VM ignora la
  asignación): se prefiere el comportamiento correcto y queda anotado acá.
- Los mapas se imprimen y serializan con claves ordenadas, igual que en la VM.
