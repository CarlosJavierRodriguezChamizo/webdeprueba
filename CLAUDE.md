# CLAUDE.md

Guía para Claude Code al trabajar en este repositorio.

## Proyecto
Gestor de tareas (to-do list) web, hecho como proyecto de aprendizaje. Se desarrolla
por fases siguiendo `PLAN.md`.

## Reglas de trabajo
- Trabaja **solo en la fase indicada** de `PLAN.md`. Al terminarla y comprobar que
  funciona, marca sus casillas con `[x]` y **no avances** a la siguiente sin que se pida.
- Explica los cambios en español y de forma sencilla (el autor está aprendiendo).
- Un commit por fase con el formato: `Fase X: descripción`.

## Stack y restricciones
- HTML, CSS y JavaScript "vanilla". Sin frameworks, sin npm, sin paso de build.
- Se prueba abriendo `index.html` con Live Server (VS Code). Hace falta un servidor:
  el código usa módulos (`import`/`export`), que no funcionan abriendo el archivo
  directamente (`file://`).
- Persistencia solo con `localStorage` (a partir de la Fase 3).
- Publicación final en GitHub Pages (Fase 9), así que todas las rutas deben ser relativas.

## Estructura
| Archivo          | Contenido                                                        |
|------------------|------------------------------------------------------------------|
| `index.html`     | Estructura de la página: formulario, lista, filtros y contador   |
| `styles.css`     | Estilos, diseño responsive (ordenador y móvil)                   |
| `js/app.js`      | Punto de entrada: estado, eventos y acciones                     |
| `js/tasks.js`    | Reglas de las tareas, sin tocar el HTML (funciones puras)        |
| `js/view.js`     | Todo lo que crea o cambia el HTML                                |
| `js/storage.js`  | Guardar y cargar en `localStorage`                               |
| `js/dates.js`    | Utilidades de fechas (`AAAA-MM-DD`)                              |

`index.html` solo carga `js/app.js` con `<script type="module">`; el resto se importa.

## Arquitectura
- El estado (`tasks` y `currentFilter`) vive solo en `js/app.js`.
- Las funciones de `tasks.js` no modifican el array: devuelven uno nuevo.
- Cada acción hace `update(nuevasTareas, foco)`: guardar → repintar → colocar el foco.
- Los eventos de la lista usan delegación: un escuchador en `#task-list` y el
  atributo `data-action` (`toggle`, `edit`, `delete`) del elemento pulsado.
- Ids de tarea: texto (`string`). Los ids numéricos antiguos se convierten al cargar.

## Estado actual
Fases 0–8 completadas y código refactorizado en módulos. Falta la Fase 9 (GitHub Pages).
Tareas: `{ id, text, completed, priority, dueDate }`.

## Convenciones
- Idioma: interfaz, comentarios y nombres de commits en español.
- Código: indentación de 2 espacios, `const`/`let` (no `var`), funciones pequeñas.
- Accesibilidad: cada campo con su `<label>`, todo usable con teclado, HTML semántico.
- Nada de `innerHTML` con texto introducido por el usuario: usar `textContent`.
