import { FileSearch, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PortalAuditoria() {
  const { usuario } = useAuth();
  const primerNombre = usuario?.nombre?.split(" ")[0] ?? "Auditor";

  return (
    <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Trazabilidad y auditoría
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Hola, {primerNombre}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Inspección de bitácoras de tickets y control de sesiones activas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-blue-700">
            <span className="text-xs font-semibold uppercase">Bitácora de tickets</span>
            <FileSearch size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Consulta la línea de tiempo de cambios de estado, prioridad y transferencias.
          </p>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-emerald-700">
            <span className="text-xs font-semibold uppercase">Sesiones activas</span>
            <ShieldCheck size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Revisa sesiones vigentes y revoca accesos ante anomalías.
          </p>
        </div>
      </div>
    </div>
  );
}
