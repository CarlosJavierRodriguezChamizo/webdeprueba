// =====================================================================
// Vista: todo lo que crea o cambia el HTML de la página.
// No decide nada sobre los datos: recibe las tareas y las pinta.
// =====================================================================

import {
  PRIORITY_LABELS,
  DEFAULT_PRIORITY,
  getVisibleTasks,
  countPending,
  hasCompleted,
  isOverdue,
} from "./tasks.js";
import { formatDate } from "./dates.js";

// Mensaje cuando no hay tareas que mostrar, según el filtro activo.
const EMPTY_MESSAGES = {
  todas: "No hay tareas todavía. ¡Añade la primera!",
  pendientes: "No tienes tareas pendientes. ¡Buen trabajo!",
  completadas: "Aún no has completado ninguna tarea.",
};

// Referencias a los elementos del HTML que usamos.
export const elements = {
  form: document.getElementById("task-form"),
  input: document.getElementById("task-input"),
  priority: document.getElementById("task-priority"),
  due: document.getElementById("task-due"),
  error: document.getElementById("task-error"),
  list: document.getElementById("task-list"),
  empty: document.getElementById("empty-message"),
  counter: document.getElementById("task-count"),
  filters: document.querySelectorAll(".filters__button"),
  clearCompleted: document.getElementById("clear-completed"),
};

// =====================================================================
// Pintar
// =====================================================================

// Vuelve a pintar todo lo que depende de las tareas y del filtro.
export function render(tasks, filter, today) {
  const visibleTasks = getVisibleTasks(tasks, filter);

  elements.list.replaceChildren(...visibleTasks.map((task) => createTaskItem(task, today)));

  // Si no hay nada que mostrar, enseñamos un mensaje en lugar de la lista.
  elements.empty.hidden = visibleTasks.length > 0;
  elements.empty.textContent = EMPTY_MESSAGES[filter];

  const pending = countPending(tasks);
  elements.counter.textContent = pending === 1 ? "1 tarea pendiente" : `${pending} tareas pendientes`;

  // "Borrar completadas" solo se puede pulsar si hay alguna completada.
  elements.clearCompleted.disabled = !hasCompleted(tasks);

  // Marca (visualmente y para lectores de pantalla) qué filtro está activo.
  elements.filters.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });
}

// Crea el <li> de una tarea. No añade escuchadores de eventos: app.js usa un
// único escuchador en la lista y mira el atributo data-action del elemento pulsado.
function createTaskItem(task, today) {
  const overdue = isOverdue(task, today);

  const item = document.createElement("li");
  item.className = `task task--${task.priority}`; // color de la prioridad (ver styles.css)
  item.classList.toggle("task--completed", task.completed); // tacha el texto
  item.classList.toggle("task--overdue", overdue); // destaca en rojo
  item.dataset.id = task.id; // atributo data-id para saber a qué tarea pertenece

  const textId = `task-text-${task.id}`;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task__checkbox";
  checkbox.checked = task.completed;
  checkbox.dataset.action = "toggle";
  // El texto no va dentro de un <label> (un doble clic marcaría la casilla),
  // así que lo enlazamos con aria-labelledby para que la casilla tenga nombre.
  checkbox.setAttribute("aria-labelledby", textId);

  const text = document.createElement("span");
  text.className = "task__text";
  text.id = textId;
  text.textContent = task.text; // textContent: el texto nunca se interpreta como HTML
  text.title = "Doble clic para editar";

  const content = document.createElement("div");
  content.className = "task__content";
  content.append(text, createTaskDetails(task, overdue));

  item.append(
    checkbox,
    content,
    createIconButton("✎", `Editar tarea: ${task.text}`, "edit"),
    createIconButton("✕", `Eliminar tarea: ${task.text}`, "delete")
  );
  return item;
}

// Línea pequeña bajo el texto: prioridad y, si la hay, fecha límite.
function createTaskDetails(task, overdue) {
  const details = document.createElement("span");
  details.className = "task__details";

  const priority = document.createElement("span");
  priority.className = "task__priority";
  priority.textContent = PRIORITY_LABELS[task.priority];
  details.append(priority);

  if (task.dueDate !== "") {
    const due = document.createElement("span");
    due.className = "task__due";
    due.textContent = (overdue ? "Vencida: " : "Vence: ") + formatDate(task.dueDate);
    details.append(due);
  }

  return details;
}

// Botón que solo muestra un símbolo; aria-label le da un nombre claro
// para lectores de pantalla, y title lo muestra al pasar el ratón.
function createIconButton(symbol, label, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `task__button task__button--${action}`;
  button.textContent = symbol;
  button.dataset.action = action;
  button.setAttribute("aria-label", label);
  button.title = label;
  return button;
}

// =====================================================================
// Editar en línea
// =====================================================================

// Cambia el texto de una tarea por un campo de texto.
// Enter guarda, Escape cancela y salir del campo (blur) también guarda.
// Al terminar llama a onDone(texto, conTeclado):
//   - texto: el nuevo texto, o null si se cancela.
//   - conTeclado: true si se terminó con Enter/Escape (entonces hay que
//     recolocar el foco); false si fue un clic fuera (el foco ya está donde se pulsó).
export function openEditor(id, onDone) {
  const text = elements.list.querySelector(`[data-id="${id}"] .task__text`);
  if (!text) return; // la tarea no se ve o ya se está editando

  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.className = "task__edit";
  editInput.value = text.textContent;
  editInput.setAttribute("aria-label", `Editar tarea: ${text.textContent}`);

  // Evita terminar dos veces (Enter repinta y entonces el campo pierde el foco → blur).
  let finished = false;
  function finish(save, withKeyboard) {
    if (finished) return;
    finished = true;

    const newText = editInput.value.trim();
    onDone(save && newText !== "" ? newText : null, withKeyboard); // texto vacío = cancelar
  }

  editInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    // preventDefault: sin esto, la misma pulsación de Enter "pulsaría" también
    // el botón ✎ que recibe el foco justo después y volvería a abrir la edición.
    event.preventDefault();
    finish(event.key === "Enter", true);
  });
  editInput.addEventListener("blur", () => finish(true, false));

  text.replaceWith(editInput);
  editInput.focus();
  editInput.select(); // selecciona el texto para poder reescribirlo directamente
}

// =====================================================================
// Foco
// =====================================================================

// Pone el foco en un elemento de la tarea indicada. Si la tarea ya no se ve
// (por ejemplo, por el filtro), lo lleva al campo de texto para que quien
// usa el teclado no "se pierda".
export function focusTask(id, selector) {
  const element = elements.list.querySelector(`[data-id="${id}"] ${selector}`);
  (element || elements.input).focus();
}

export function focusInput() {
  elements.input.focus();
}

// =====================================================================
// Formulario
// =====================================================================

export function readForm() {
  return {
    text: elements.input.value.trim(), // trim() quita los espacios de los extremos
    priority: elements.priority.value,
    dueDate: elements.due.value,
  };
}

export function resetForm() {
  elements.input.value = "";
  elements.priority.value = DEFAULT_PRIORITY;
  elements.due.value = "";
}

export function showError(message) {
  elements.error.textContent = message;
  elements.input.setAttribute("aria-invalid", "true");
}

export function clearError() {
  elements.error.textContent = "";
  elements.input.removeAttribute("aria-invalid");
}
