import { ESTADOS } from "../config/estadosTicket";

const ESTILOS = {
  [ESTADOS.PENDIENTE]: "bg-slate-100 text-slate-700",
  [ESTADOS.EN_PROCESO]: "bg-sky-50 text-sky-800",
  [ESTADOS.REABIERTO]: "bg-sky-50 text-sky-800",
  [ESTADOS.EN_ESPERA_CLIENTE]: "bg-amber-50 text-amber-900",
  [ESTADOS.RESUELTO]: "bg-emerald-50 text-emerald-800",
};
const ESTILO_FINAL = "bg-slate-100 text-slate-600"; // cerrado, cancelado...

/** Etiqueta de estado. Se reutiliza en Inicio, Mis tickets, el detalle, etc. */
export default function EstadoChip({ estado }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold ${
        ESTILOS[estado] ?? ESTILO_FINAL
      }`}
    >
      {estado}
    </span>
  );
}
