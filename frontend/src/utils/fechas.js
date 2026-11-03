const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** "2026-11-30T00:00:00.000Z" → "30 nov 2026" */
export function formatearFecha(iso, opciones = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", opciones);
}

/** Días que faltan para una fecha (negativo si ya pasó). null si no hay fecha. */
export function diasHasta(iso) {
  if (!iso) return null;
  return Math.ceil((new Date(iso) - new Date()) / MS_POR_DIA);
}
