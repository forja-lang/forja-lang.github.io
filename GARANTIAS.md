# Garantías y límites de Forja

Este documento dice **qué garantiza el compilador hoy, con qué evidencia**, y
qué **no** promete. Sirve para no confundir un contrato de runtime con una
prueba formal.

> Última revisión: 2026-12-22, contra el árbol de trabajo (base `93a17ceb`).
> Si el código cambia, actualizá la tabla y el archivo/test que la respalda.

## Tabla de garantías

| Garantía | ¿Cuándo se cumple? | Evidencia en el repo |
|---|---|---|
| Sintaxis y AST válidos | Siempre: si el parser falla, no se ejecuta | `compiler/forja-syntax`, `tests/lexer_comprehensive_tests.rs`, `tests/parser_comprehensive_tests.rs` |
| Inferencia y chequeo de tipos | Siempre; en `estricto` además rechaza coerciones implícitas, errores de ownership, constantes que desbordan `i64`, división por cero constante e índices constantes fuera de un arreglo literal o de una variable de arreglo inmutable (sólo leída indexada) | `compiler/forja-types`, `tests/inferencia_tipos.rs`, `tests/prestamos_ownership.rs`, `tests/modo_estricto.rs` |
| Contratos `requiere` / `asegura` / invariantes | **En runtime** cuando `contratos: verdadero`; si se viola, el programa falla con “contrato violado”. **No se demuestran en compilación** | `tests/contratos_tests.rs`, `src/backend_llvm/lowering/sentencias.rs`, `src/backend_llvm/runtime.c` |
| Misma salida en VM, JIT y AOT | En el corpus verificado, no para todo programa posible | `scripts/paridad-native-vm.sh` (235/235), `tests/jit_diferencial.rs`, `benches/competencias/` |
| Límites de rangos en arreglos AOT | Si `verificar_rangos: verdadero` (default); con `verificar_rangos: falso` un índice inválido es UB | `forja.yaml`, lowering de arreglos en `src/backend_llvm/` |
| Memoria administrada | La VM y el AOT usan GC conservador por defecto; `memoria: sin_gc` en AOT lo desactiva (el RSS sólo crece hasta que termina el proceso); `memoria: arena` desactiva el GC automático y hace un GC completo al final de cada solicitud HTTP de `std/servidor_web`, devolviendo bloques vacíos al SO. No hay promesa de techo de RSS para otros bucles | `src/backend_llvm/runtime.c`, `std/servidor_web.fa`, `plans/LISTA-COMPETIR-RUST.md` ítem 5 |
| Código nativo correcto | Se confía en `clang -O3` y en el lowering propio; hay paridad y fuzzing, **no** hay prueba formal del backend | `src/backend_llvm/`, `fuzz/`, `scripts/paridad-native-vm.sh` |
| Reserva, crecimiento, asignación y concatenación fallible | `arreglo.intentar_reservar(n)`, `intentar_empujar(v)` e `intentar_fijar(i, v)` (también mapas con clave Texto o entera) devuelven `verdadero`/`falso` sin abortar; `texto.intentar_concatenar(otro)` devuelve `nulo` en fallo en AOT (en VM es best-effort porque la tabla de textos usa `Arc<str>`); `std/colecciones` expone `reservar_seguro` / `agregar_seguro` / `fijar_seguro` / `concatenar_seguro` con `Resultado`. Las operaciones normales siguen abortando si el SO niega memoria | `tests/intentar_reservar.rs`, `tests/intentar_concatenar.rs`, `compiler/forja-vm/src/vm_fast/builtins.rs`, `src/backend_llvm/runtime.c` |
| Memoización AOT (`memoizacion: verdadero`) | Sólo funciones puras (sin llamadas ajenas, globals ni I/O); la caché es exacta (compara argumentos) y con `perfil: usar` puede incluir funciones puras calientes del `.forjaprof` | `src/lib.rs` (`memoizar_puras`), `tests/memoizacion_aot.rs` |
| Terminación y ausencia de pánicos | **No garantizadas** | — |
| Aislamiento de sandbox | El sandbox de red se aplica en la VM; el AOT usa las defensas del SO | `forja.yaml` (`permitir_red`, `permitir_puertos`), `tests/sandbox_nativos.rs` |
| Dependencias de terceros | Fijadas en `Cargo.lock` y `forja.lock`; no auditadas formalmente | `Cargo.lock`, `forja.lock`, `deny.toml` |

## Lo que Forja NO garantiza

- **Verificación formal.** No hay teorema de que el binario respete la
  especificación ni de que el backend preserva la semántica del lenguaje.
  Para una verificación con pruebas matemáticas hay lenguajes y asistentes
  específicos (Coq, Lean, AnTT, F*, Dafny); Forja no compite en eso.
- **Que un contrato no se viole.** `requiere` y `asegura` se evalúan al
  ejecutar la función. Un camino no ejercitado puede violar el contrato y
  pasar los tests.
- **Terminación, deadlock-freedom o tiempo constante.** No se analizan.
- **Cotas de memoria o de pila.** El programa puede abortar por falta de
  memoria o pila.
- **Corrección del compilador.** Los errores de lowering, optimizador o del
  backend LLVM se detectan con tests diferenciales y fuzzing (ítem 6 de
  `plans/PLAN-MEJORAS-DESDE-RATTLE.md`), no con una prueba.
- **Paridad universal VM/AOT.** La paridad se mide sobre el corpus; hay
  constructos y primitivas que sólo bajan a VM (documentados en
  `docs/arquitectura/aot.md` y `scripts/paridad-exclusiones`). Ejemplo de
  límite conocido: operaciones de texto sobre parámetros sin tipo estático
  (`funcion unir(a, b) { retornar a + b }` con textos) pueden diferir entre
  VM y AOT; no es una regresión de las APIs `intentar_*`.

## Cómo leer un programa con contratos

```forja
funcion dividir(a: Entero, b: Entero) -> Entero
    requiere b != 0, "No se puede dividir por cero"
    asegura resultado <= a, "El resultado es menor o igual al dividendo"
{
    retornar a / b
}
```

En Forja eso significa: **al ejecutar** `dividir`, se comprueba `b != 0`
antes del cuerpo y `resultado <= a` antes de cada `retornar`. Para `b = -1`
y `a = 1`, el contrato `asegura` se viola en runtime (no en compilación).
Un verificador formal rechazaría el programa o pediría la precondición
`a >= 0`; Forja no lo hace todavía.

## Mejoras en curso

- `forja contratos <archivo.fa>` (ítems 3a/3b): busca contraejemplos de
  `asegura` con entradas deterministas que cumplen `requiere` y, para un
  subconjunto lineal (sin bucles o con `mientras`/`para`/`repetir` de tope
  constante desenrollables), intenta demostrarlo o refutarlo con aritmética de
  intervalos. Es evidencia acotada a ese subconjunto, **no** una
  prueba formal del lenguaje; el contrato se sigue comprobando en runtime.
- Chequeos estáticos acotados en modo `estricto` para constantes y arreglos
  literales (ítem 2). No reemplaza al contrato de runtime.
- Fuzzing diferencial AST/IR/VM y AOT con semilla variable (ítem 6):
  `tests/diferencial_aleatorio.rs` + `scripts/fuzz-diferencial.sh` + workflow
  nocturno. Sigue siendo evidencia empírica acotada al subconjunto generado.

Cuando alguno se cierre, actualizar esta tabla: si una garantía pasa a
comprobarse en compilación, va aquí con su test.
