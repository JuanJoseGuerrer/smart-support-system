export const ESTADOS_TICKET = [
  "Pendiente",
  "En Proceso",
  "En Espera del Cliente",
  "Resuelto",
  "Cerrado",
];

export const ESTADOS_ACTIVOS = [
  "Pendiente",
  "En Proceso",
  "En Espera del Cliente",
];

export const ESTADOS_FINALIZADOS = [
  "Resuelto",
  "Cerrado",
];

export const ESTADOS_CANCELABLES = [
  "Pendiente",
  "En Espera del Cliente",
];

export const CLASES_ESTADO = {
  Pendiente: "border-blue-200 bg-blue-50 text-blue-700",
  "En Proceso": "border-indigo-200 bg-indigo-50 text-indigo-700",
  "En Espera del Cliente": "border-amber-200 bg-amber-50 text-amber-700",
  Resuelto: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Cerrado: "border-slate-200 bg-slate-100 text-slate-600",
};

export const normalizarEstadoTicket = (estado) => {
  if (!estado) return "Pendiente";
  if (estado === "Reabierto") return "En Proceso";
  if (estado === "Cerrado por Inactividad" || estado === "Cancelado") {
    return "Cerrado";
  }
  return ESTADOS_TICKET.includes(estado) ? estado : "Pendiente";
};
