// =====================================================================
// Utilidades de fechas
// Trabajamos con el formato "AAAA-MM-DD", el mismo que usa <input type="date">.
// =====================================================================

// Fecha de hoy en formato "AAAA-MM-DD" (según la hora local del ordenador).
export function getTodayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// "2026-11-21" → "21/11/2026"
export function formatDate(dateString) {
  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}
