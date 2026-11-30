// =====================================================================
// Reglas de las tareas
// Aquí no se toca el HTML: solo se trabaja con datos. Cada función recibe
// el array de tareas y devuelve uno NUEVO, sin modificar el original
// (esto se llama "inmutabilidad" y evita errores difíciles de encontrar).
//
// Una tarea es: { id, text, completed, priority, dueDate }
// =====================================================================

export const PRIORITIES = ["alta", "media", "baja"]; // en orden: la primera sale antes
export const PRIORITY_LABELS = { alta: "Alta", media: "Media", baja: "Baja" };
export const DEFAULT_PRIORITY = "media";

export const FILTERS = ["todas", "pendientes", "completadas"];

// ===== Crear =====

export function createTask(text, priority = DEFAULT_PRIORITY, dueDate = "") {
  return {
    id: createId(),
    text: text,
    completed: false,
    priority: priority,
    dueDate: dueDate, // "AAAA-MM-DD" o "" si no tiene fecha
  };
}

// Id único en forma de texto. Date.now() solo podría repetirse si se crean dos
// tareas en el mismo milisegundo; la parte aleatoria lo evita.
function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Convierte un objeto cualquiera (por ejemplo, leído de localStorage) en una
// tarea válida, o devuelve null si no se puede aprovechar.
// Las tareas de fases anteriores pueden no tener todos los campos: les damos
// un valor por defecto.
export function normalizeTask(raw) {
  if (!raw || typeof raw.text !== "string") return null;

  return {
    id: raw.id != null ? String(raw.id) : createId(),
    text: raw.text,
    completed: raw.completed === true,
    priority: PRIORITIES.includes(raw.priority) ? raw.priority : DEFAULT_PRIORITY,
    dueDate: typeof raw.dueDate === "string" ? raw.dueDate : "",
  };
}

// ===== Cambiar =====

export function addTask(tasks, task) {
  return [...tasks, task];
}

export function toggleTask(tasks, id) {
  return updateTask(tasks, id, (task) => ({ ...task, completed: !task.completed }));
}

export function renameTask(tasks, id, text) {
  return updateTask(tasks, id, (task) => ({ ...task, text: text }));
}

export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

export function removeCompleted(tasks) {
  return tasks.filter((task) => !task.completed);
}

// Aplica `change` solo a la tarea con ese id; el resto se queda igual.
function updateTask(tasks, id, change) {
  return tasks.map((task) => (task.id === id ? change(task) : task));
}

// ===== Consultar =====

export function findTask(tasks, id) {
  return tasks.find((task) => task.id === id);
}

// Tareas del filtro indicado, ordenadas por prioridad (alta → media → baja).
// Si dos tienen la misma prioridad, sort mantiene su orden de creación.
export function getVisibleTasks(tasks, filter) {
  return tasks
    .filter((task) => matchesFilter(task, filter))
    .sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority));
}

function matchesFilter(task, filter) {
  if (filter === "pendientes") return !task.completed;
  if (filter === "completadas") return task.completed;
  return true; // "todas"
}

export function countPending(tasks) {
  return tasks.filter((task) => !task.completed).length;
}

export function hasCompleted(tasks) {
  return tasks.some((task) => task.completed);
}

// Vencida = tiene fecha, esa fecha es anterior a hoy y no está completada.
// Las fechas "AAAA-MM-DD" se pueden comparar directamente como texto.
// `today` se recibe como parámetro para que la función no dependa del reloj.
export function isOverdue(task, today) {
  return task.dueDate !== "" && task.dueDate < today && !task.completed;
}
