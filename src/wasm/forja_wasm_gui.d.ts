/* tslint:disable */
/* eslint-disable */

/**
 * Diagnóstico del modo DOM (para depurar en el navegador).
 */
export function diagnostico_dom(): string;

/**
 * Ejecuta código Forja y lo pinta como **DOM** en `raiz_id`.
 *
 * Nombre que usa el playground de la documentación (antes pintaba un canvas).
 */
export function ejecutar_dom(raiz_id: string, codigo: string): string;

/**
 * Renderiza la interfaz como **DOM real** dentro del elemento `raiz_id`.
 *
 * Es el reemplazo del canvas: los widgets quedan como `div`/`button`/`input`
 * con etiquetas accesibles, y los clics ejecutan la función Forja indicada en
 * la acción del botón. Devuelve "ok" o un mensaje de error.
 */
export function renderizar_dom(raiz_id: string, codigo: string): string;

/**
 * Fuerza un repintado completo (recrea el árbol). Sirve para comparar el costo
 * del repintado total contra la actualización dirigida.
 */
export function repintar_completo(): void;

/**
 * Repinta el DOM con el estado actual, sin recompilar el programa.
 */
export function rerenderizar_dom(): string;

/**
 * Retorna la versión del crate
 */
export function version(): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly diagnostico_dom: () => [number, number];
    readonly ejecutar_dom: (a: number, b: number, c: number, d: number) => [number, number];
    readonly renderizar_dom: (a: number, b: number, c: number, d: number) => [number, number];
    readonly repintar_completo: () => void;
    readonly rerenderizar_dom: () => [number, number];
    readonly version: () => [number, number];
    readonly wasm_bindgen_56ca16e51643e7dd___convert__closures_____invoke___web_sys_98163704bd3fe541___features__gen_KeyboardEvent__KeyboardEvent______true_: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_56ca16e51643e7dd___convert__closures_____invoke___web_sys_98163704bd3fe541___features__gen_KeyboardEvent__KeyboardEvent______true__7: (a: number, b: number, c: any) => void;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_destroy_closure: (a: number, b: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
