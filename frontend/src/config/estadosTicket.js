export const ESTADOS_ACTIVOS = [
  "Pendiente",
  "Reabierto",
  "En Proceso",
  "En Espera del Cliente",
];

export const ESTADOS_FINALIZADOS = [
  "Resuelto",
  "Cerrado",
  "Cerrado por Inactividad",
  "Cancelado",
];

// Estados desde los que el cliente puede cancelar
export const ESTADOS_CANCELABLES = ["Pendiente", "En Espera del Cliente"];

export const CLASES_ESTADO = {
  Pendiente: "border-blue-200 bg-blue-50 text-blue-700",
  Reabierto: "border-blue-200 bg-blue-50 text-blue-700",
  "En Proceso": "border-indigo-200 bg-indigo-50 text-indigo-700",
  "En Espera del Cliente": "border-amber-200 bg-amber-50 text-amber-700",
  Resuelto: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Cerrado: "border-slate-200 bg-slate-100 text-slate-600",
  "Cerrado por Inactividad": "border-slate-200 bg-slate-100 text-slate-600",
  Cancelado: "border-red-200 bg-red-50 text-red-700",
};