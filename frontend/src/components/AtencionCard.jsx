import { Link } from "react-router";
import { CircleCheck } from "lucide-react";

/**
 * Lo que el cliente tiene pendiente de hacer:
 *  - tickets donde el agente espera su respuesta (RF-29)
 *  - tickets resueltos sin calificar (RF-15)
 */
export default function AtencionCard({ porResponder, porCalificar }) {
  const items = [
    ...porResponder.map((ticket) => ({
      ticket,
      texto: "El agente espera tu respuesta",
      accion: "Responder",
    })),
    ...porCalificar.map((ticket) => ({
      ticket,
      texto: "Resuelto: califica la atención",
      accion: "Calificar",
    })),
  ];

  return (
    <section
      aria-labelledby="titulo-atencion"
      className="rounded-lg border border-slate-200 bg-white p-6"
    >
      <h2 id="titulo-atencion" className="text-base font-semibold text-navy">
        Requiere tu atención
      </h2>

      {items.length === 0 ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-600">
          <CircleCheck size={18} className="text-teal-brand-dark" aria-hidden="true" />
          Todo al día. No tienes nada pendiente.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {items.map(({ ticket, texto, accion }) => (
            <li key={`${ticket.id}-${accion}`}>
              <Link
                to={`/portal/mis-tickets/${ticket.id}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-slate-50
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-brand"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-navy">
                    {ticket.asunto}
                  </span>
                  <span className="block text-xs text-slate-600">
                    {ticket.numero} · {texto}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-teal-brand-dark">
                  {accion}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
