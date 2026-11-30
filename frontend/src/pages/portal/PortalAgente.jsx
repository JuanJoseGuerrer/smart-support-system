import { Headset, Clock3, CheckCircle2, BookOpen } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PortalAgente() {
  const { usuario } = useAuth();
  const primerNombre = usuario?.nombre?.split(" ")[0] ?? "Agente";

  return (
    <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Mesa de trabajo
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Hola, {primerNombre}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Bandeja prioritaria, atención de solicitudes y gestión de artículos.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-blue-700">
            <span className="text-xs font-semibold uppercase">Bandeja prioritaria</span>
            <Clock3 size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Consulta tickets pendientes ordenados por criticidad y antigüedad.
          </p>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-indigo-700">
            <span className="text-xs font-semibold uppercase">Casos asignados</span>
            <Headset size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Responde al cliente, actualiza estados y evita colisiones de atención.
          </p>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-emerald-700">
            <span className="text-xs font-semibold uppercase">Base de conocimientos</span>
            <BookOpen size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Promueve soluciones de tickets resueltos a borradores de artículos.
          </p>
        </div>
      </div>
    </div>
  );
}
