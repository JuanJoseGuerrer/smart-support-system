import { Link } from "react-router";

const PASOS = [
  { titulo: "Revisa tu plan y tus módulos", ruta: "/portal/suscripcion" },
  { titulo: "Crea tu primera solicitud", ruta: "/portal/mis-tickets/nuevo" },
  { titulo: "Explora la base de conocimientos", ruta: "/portal/conocimiento" },
];

/** Guía para clientes que todavía no tienen tickets. */
export default function PrimerosPasosCard() {
  return (
    <section
      aria-labelledby="titulo-primeros-pasos"
      className="rounded-lg border border-slate-200 bg-white p-6"
    >
      <h2 id="titulo-primeros-pasos" className="text-base font-semibold text-navy">
        Para empezar
      </h2>

      <ol className="mt-3 divide-y divide-slate-100">
        {PASOS.map((paso, i) => (
          <li key={paso.ruta}>
            <Link
              to={paso.ruta}
              className="flex items-center gap-3 py-3 text-sm hover:text-teal-brand-dark
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-brand"
            >
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full
                           border border-teal-brand text-xs font-semibold text-teal-brand-dark"
              >
                {i + 1}
              </span>
              <span className="font-medium text-navy">{paso.titulo}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
