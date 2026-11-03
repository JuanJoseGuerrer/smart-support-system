import { CLASES_ESTADO } from "../config/estadosTicket";

export default function EstadoChip({ estado }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-1 text-xs font-medium ${
        CLASES_ESTADO[estado] ?? "border-slate-200 bg-slate-100 text-slate-600"
      }`}
    >
      {estado ?? "Sin estado"}
    </span>
  );
}
