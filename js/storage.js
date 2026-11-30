// =====================================================================
// Guardar y cargar tareas en localStorage
// localStorage solo guarda texto: convertimos el array a JSON al guardar
// y lo volvemos a convertir en array al cargar.
// =====================================================================

import { normalizeTask } from "./tasks.js";

const STORAGE_KEY = "gestor-tareas";

export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Puede fallar en modo privado o si el almacenamiento está lleno.
    console.warn("No se pudieron guardar las tareas:", error);
  }
}

// Devuelve las tareas guardadas, o un array vacío si no hay nada válido.
export function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(data)) return [];

    // normalizeTask devuelve null para lo que no sirve; filter(Boolean) lo descarta.
    return data.map(normalizeTask).filter(Boolean);
  } catch (error) {
    // Datos corruptos o localStorage no disponible: empezamos con la lista vacía.
    return [];
  }
}
