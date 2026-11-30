// =====================================================================
// Gestor de tareas: punto de entrada
// Guarda el estado (las tareas y el filtro) y conecta los eventos de la
// página con las acciones. Cada acción sigue los mismos pasos:
//   1. calcular las tareas nuevas (funciones de tasks.js)
//   2. update(): guardar → repintar → colocar el foco
// =====================================================================

import {
  FILTERS,
  createTask,
  addTask,
  toggleTask,
  renameTask,
  removeTask,
  removeCompleted,
} from "./tasks.js";
import { loadTasks, saveTasks } from "./storage.js";
import { getTodayString } from "./dates.js";
import * as view from "./view.js";

// ===== Estado =====
let tasks = loadTasks();
let currentFilter = "todas";

// Guarda, repinta y, si se indica, ejecuta `focus` para recolocar el foco
// (al repintar, los elementos son nuevos y el foco se pierde).
function update(newTasks, focus) {
  tasks = newTasks;
  saveTasks(tasks);
  refresh(focus);
}

// Repinta sin guardar (por ejemplo, al cambiar de filtro o cancelar una edición).
function refresh(focus) {
  view.render(tasks, currentFilter, getTodayString());
  if (focus) focus();
}

// ===== Acciones =====

function handleSubmit(event) {
  event.preventDefault(); // evita que el formulario recargue la página

  const { text, priority, dueDate } = view.readForm();
  if (text === "") {
    view.showError("Escribe algo antes de añadir la tarea.");
    view.focusInput();
    return;
  }

  view.clearError();
  view.resetForm();
  update(addTask(tasks, createTask(text, priority, dueDate)), view.focusInput);
}

function handleToggle(id) {
  update(toggleTask(tasks, id), () => view.focusTask(id, ".task__checkbox"));
}

function handleDelete(id) {
  // El botón pulsado desaparece: llevamos el foco al campo de texto.
  update(removeTask(tasks, id), view.focusInput);
}

function handleEdit(id) {
  view.openEditor(id, (newText, withKeyboard) => {
    // Con teclado, el foco vuelve al botón ✎ de esa tarea para seguir desde ahí.
    const focus = withKeyboard ? () => view.focusTask(id, ".task__button--edit") : null;

    if (newText === null) {
      refresh(focus); // cancelar: la tarea vuelve a como estaba
    } else {
      update(renameTask(tasks, id, newText), focus);
    }
  });
}

function handleFilter(filter) {
  if (!FILTERS.includes(filter)) return;
  currentFilter = filter;
  refresh();
}

function handleClearCompleted() {
  // El botón queda desactivado, así que movemos el foco a un sitio útil.
  update(removeCompleted(tasks), view.focusInput);
}

// ===== Eventos =====

// Id de la tarea a la que pertenece un elemento (lo busca en el <li> con data-id).
function getTaskId(element) {
  return element.closest("[data-id]").dataset.id;
}

view.elements.form.addEventListener("submit", handleSubmit);

// Al empezar a escribir, el aviso de error desaparece.
view.elements.input.addEventListener("input", view.clearError);

// Delegación de eventos: en vez de poner escuchadores en cada tarea, ponemos
// uno solo en la lista y miramos qué elemento se ha pulsado (data-action).
view.elements.list.addEventListener("change", (event) => {
  if (event.target.dataset.action === "toggle") {
    handleToggle(getTaskId(event.target));
  }
});

view.elements.list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = getTaskId(button);
  if (button.dataset.action === "edit") handleEdit(id);
  if (button.dataset.action === "delete") handleDelete(id);
});

view.elements.list.addEventListener("dblclick", (event) => {
  if (event.target.classList.contains("task__text")) {
    handleEdit(getTaskId(event.target));
  }
});

view.elements.filters.forEach((button) => {
  button.addEventListener("click", () => handleFilter(button.dataset.filter));
});

view.elements.clearCompleted.addEventListener("click", handleClearCompleted);

// ===== Inicio =====
refresh();
