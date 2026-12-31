# Forja Docs

Sitio de documentación del lenguaje de programación **Forja**, construido con [Astro](https://astro.build).

## Desarrollo

```bash
npm install
npm run dev      # Servidor local en http://localhost:4321
npm run build    # Compilación estática en dist/
npm run preview  # Previsualizar build
```

## Estructura

```
src/
├── pages/           # Páginas del sitio
│   ├── sintaxis/    # Documentación del lenguaje
│   └── arquitectura/gui.astro, sintaxis/gui.astro  # Documentación de la UI inmediata (std/ui)
│   └── ...
├── components/      # Header, Sidebar, Footer, DemoForja
├── data/            # nav.ts (navegación), site.ts (datos del sitio) y codigo.ts (fuentes)
├── layouts/         # Layout.astro: head, shell de docs y scripts
├── styles/          # global.css: tokens y todo el diseño
└── wasm/            # Playground WASM + run.js (ejecución compartida)
```

## Diseño

Todo el estilo vive en [`src/styles/global.css`](src/styles/global.css): tokens de color y
tipografía en `:root` (`[data-theme="light"]` para el tema claro), layout del sitio y
componentes de contenido. **Las páginas no definen colores nuevos**: usan las variables
(`--accent`, `--surface`, `--muted`…) y las clases disponibles (`.info`, `.warning`, `.tip`,
`.code-block-wrapper`, `.feature-card`, `.tag`, `.step-list`, `details`).

Los iconos son un sprite SVG de [lucide](https://lucide.dev) (`src/components/SpriteIconos.astro`),
generado por `scripts/iconos.mjs`, que también reemplaza los emojis del HTML por
`<svg class="ico"><use href="#i-…"/></svg>`. No toca `<pre>/<code>`: ahí vive código de ejemplo.

La navegación del sidebar, el menú móvil y el paginador anterior/siguiente salen de
`src/data/nav.ts`. Para agregar una página al sidebar, editá ese archivo.

La navegación entre páginas la hace `<ClientRouter />` (Astro) con transiciones de vista; los
scripts del layout escuchan `astro:page-load` para reconstruir el índice, los botones de
copiar/ejecutar y el paginador después de cada navegación.

## Bloques de ejemplo y código fuente

- **Ejecutar**: todo bloque de código Forja (el que lleva resaltado de sintaxis) recibe un
  botón *Ejecutar* y una mini consola pegada debajo. Corre la VM real compilada a WASM
  (`src/wasm/run.js`, el mismo módulo que el playground). Los bloques que usan stdin,
  archivos, red, SQLite, GUI (`std/ui`) o módulos no disponibles en WASM se omiten
  automáticamente; para fragmentos, ejemplos multi-archivo o pseudocódigo en Forja usá
  `data-sin-ejecutar` en el `<div class="code-block-wrapper">`.
- **Curso**: los datos de los 30 días viven en `src/data/curso.ts`; la cabecera y el pie de
  cada lección usan `CursoBarra.astro` y `CursoPie.astro` (estilos en `global.css`).
- **Ver código**: las páginas de `arquitectura/` muestran un botón *Ver código* que descarga
  el fuente real desde GitHub (`src/data/codigo.ts`). Una página documenta **un crate**, así
  que el mapa página → fuente es una lista corta mantenida a mano: al agregar una página de
  arquitectura, agregá su entrada ahí.

## Pipeline de compilación canónico

El compilador está partido en **crates por fase**, y la documentación de arquitectura sigue
esa misma división: una página por crate (ver `src/pages/arquitectura/` y
`src/data/nav.ts`), más [`/arquitectura/pipeline/`](src/pages/arquitectura/pipeline.astro)
con el flujo completo.

- **Frontend:** `forja-syntax` (tokens, lexer, parser, AST) → `forja-types` (tipos,
  préstamos, inferencia) → `forja-hir` (`DefId`, módulos, desugar).
- **Medio:** `forja-ir` (SSA + optimizador) → `forja-bytecode` (opcodes, contratos, `.fbc`).
- **Ejecución:** `forja-vm` (ForjaFast + JIT tiered) sobre `forja-runtime` (GC, `Host`) y
  `forja-native` (primitivas del sistema).
- **Entrypoint único:** `compilar_pipeline_completa()` y sus variantes en
  [`src/lib.rs`](../src/lib.rs); `transpilar_a_rust()` es una ruta independiente que no genera
  bytecode.
- **Frontera de capas:** `tests/frontera_crates.rs` verifica que ninguna crate dependa hacia
  arriba.

## Playground WASM

El playground interactivo requiere el binario WASM del compilador, que se genera desde [forja-lang/forja](https://github.com/forja-lang/forja) y se copia a `src/wasm/`. El CI se encarga de descargar el artifact del release más reciente.

## Repositorios relacionados

- [forja-lang/forja](https://github.com/forja-lang/forja) — Núcleo del lenguaje
- [forja-lang/forja-linters](https://github.com/forja-lang/forja-linters) — Extensiones para VS Code, Neovim, JetBrains, Zed, Sublime Text y Helix
- [forja-lang/ejemplos](https://github.com/forja-lang/ejemplos) — Ejemplos
- [forja-lang/patches](https://github.com/forja-lang/patches) — Parches a dependencias
