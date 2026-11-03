export function formatearFecha(valor, conHora = false) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) throw new Error("Fecha inválida");

  return fecha.toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(conHora ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}