// Datos del curso «Forja en 30 días»: única fuente para el índice y la navegación.
export interface Capitulo {
  n: number;
  slug: string;
  titulo: string;
  resumen: string;
}

export interface Modulo {
  titulo: string;
  descripcion: string;
  capitulos: Capitulo[];
}

export const modulos = [
  {
    titulo: 'Módulo 1 · Fundamentos (días 1–10)',
    descripcion: 'Del "Hola mundo" a las estructuras de control. Sin experiencia previa.',
    capitulos: [
      { n: 1, slug: '01-hola-mundo', titulo: 'Hola, Forja', resumen: 'Instalación, primer programa y el comando forja run.' },
      { n: 2, slug: '02-variables', titulo: 'Variables y constantes', resumen: 'variable vs constante, mutabilidad e inferencia de tipos.' },
      { n: 3, slug: '03-tipos', titulo: 'Tipos de datos', resumen: 'Entero, Decimal, Texto, Booleano y conversiones.' },
      { n: 4, slug: '04-operadores', titulo: 'Operadores', resumen: 'Aritméticos, lógicos y de comparación.' },
      { n: 5, slug: '05-condicionales', titulo: 'Condicionales', resumen: 'si / sino / sino si y expresiones condicionales.' },
      { n: 6, slug: '06-bucles', titulo: 'Bucles', resumen: 'mientras, para y control de flujo (romper / continuar).' },
      { n: 7, slug: '07-funciones', titulo: 'Funciones', resumen: 'Parámetros, retorno y ámbito.' },
      { n: 8, slug: '08-texto', titulo: 'Cadenas de texto', resumen: 'Concatenación, interpolación y funciones de texto.' },
      { n: 9, slug: '09-arreglos', titulo: 'Arreglos', resumen: 'Creación, acceso, recorrido y operaciones comunes.' },
      { n: 10, slug: '10-mapas', titulo: 'Mapas', resumen: 'Diccionarios clave-valor y su recorrido.' },
    ],
  },
  {
    titulo: 'Módulo 2 · Intermedio (días 11–20)',
    descripcion: 'Abstracción, modelado de datos y organización del código.',
    capitulos: [
      { n: 11, slug: '11-clases', titulo: 'Clases y objetos', resumen: 'Atributos, constructores, métodos y este.' },
      { n: 12, slug: '12-enums', titulo: 'Enums y tipos algebraicos', resumen: 'Variantes con datos y modelado de estados.' },
      { n: 13, slug: '13-coincidir', titulo: 'Pattern matching', resumen: 'coincidir, patrones y exhaustividad.' },
      { n: 14, slug: '14-genericos', titulo: 'Genéricos', resumen: 'Funciones y estructuras parametrizadas por tipo.' },
      { n: 15, slug: '15-traits', titulo: 'Traits / Interfaces', resumen: 'Contratos, implementaciones y polimorfismo.' },
      { n: 16, slug: '16-resultado', titulo: 'Resultado y Opcion', resumen: 'Manejo de errores con Ok/Error y el operador ?.' },
      { n: 17, slug: '17-modulos', titulo: 'Módulos e importar', resumen: 'Organización en archivos y la biblioteca estándar.' },
      { n: 18, slug: '18-archivos', titulo: 'Archivos y E/S', resumen: 'Leer y escribir archivos, entrada de usuario.' },
      { n: 19, slug: '19-json', titulo: 'JSON y datos', resumen: 'Serialización, parseo y formatos de datos.' },
      { n: 20, slug: '20-pruebas', titulo: 'Pruebas', resumen: 'Atributo @test, aserciones y forja test.' },
    ],
  },
  {
    titulo: 'Módulo 3 · Avanzado (días 21–30)',
    descripcion: 'Concurrencia, UI nativa, rendimiento y proyectos reales.',
    capitulos: [
      { n: 21, slug: '21-ownership', titulo: 'Ownership y préstamos', resumen: 'Propiedad, referencias y el borrow checker.' },
      { n: 22, slug: '22-concurrencia', titulo: 'Concurrencia', resumen: 'Hilos, canales y select.' },
      { n: 23, slug: '23-iteradores', titulo: 'Iteradores y algoritmos', resumen: 'Recorridos funcionales y algoritmos clásicos.' },
      { n: 24, slug: '24-gui', titulo: 'UI inmediata nativa', resumen: 'Primera app con std/ui y forja aot.' },
      { n: 25, slug: '25-gui-avanzada', titulo: 'UI: layout, estilos y fotos', resumen: 'Grillas responsivas, temas, imágenes y latencia en ms.' },
      { n: 26, slug: '26-red', titulo: 'Red y HTTP', resumen: 'Cliente/servidor HTTP, sockets y JSON.' },
      { n: 27, slug: '27-sqlite', titulo: 'Persistencia con SQLite', resumen: 'Bases de datos embebidas desde Forja.' },
      { n: 28, slug: '28-paquetes', titulo: 'Paquetes y dependencias', resumen: 'forja.json, forja add y el registry.' },
      { n: 29, slug: '29-rendimiento', titulo: 'Rendimiento y perfilado', resumen: 'JIT, PGO y el profiler integrado.' },
      { n: 30, slug: '30-proyecto-final', titulo: 'Proyecto final', resumen: 'Construí y publicá una app completa.' },
    ],
  },
];

export const capitulos: Capitulo[] = modulos.flatMap((m) => m.capitulos);
export const totalCapitulos = capitulos.length;
