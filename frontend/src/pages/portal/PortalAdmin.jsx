import { Users, TicketCheck, BarChart3, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PortalAdmin() {
  const { usuario } = useAuth();
  const primerNombre = usuario?.nombre?.split(" ")[0] ?? "Administrador";

  return (
    <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Panel de administración
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Hola, {primerNombre}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Gestión de usuarios, asignación de tickets, métricas y sesiones activas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-blue-700">
            <span className="text-xs font-semibold uppercase">Usuarios</span>
            <Users size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Registro de cuentas y asignación de roles en el sistema.
          </p>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-indigo-700">
            <span className="text-xs font-semibold uppercase">Asignación</span>
            <TicketCheck size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Asigna o reasigna tickets por módulo y ejecuta cierres masivos.
          </p>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-emerald-700">
            <span className="text-xs font-semibold uppercase">Analítica</span>
            <BarChart3 size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Fallas por módulo, tiempos de resolución y carga laboral.
          </p>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between text-amber-700">
            <span className="text-xs font-semibold uppercase">Seguridad</span>
            <ShieldAlert size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Consulta y revocación de sesiones JWT activas.
          </p>
        </div>
      </div>
    </div>
  );
}
