
import {
  Users,
  TicketCheck,
  BarChart3,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PortalAdmin() {
  const { usuario } = useAuth();
  const primerNombre = usuario?.nombre?.split(" ")[0] ?? "Administrador";

  const secciones = [
    {
      titulo: "Usuarios",
      descripcion: "Registra cuentas y administra los roles de los usuarios del sistema.",
      icono: Users,
      color: "text-blue-700",
      fondo: "bg-blue-50",
    },
    {
      titulo: "Asignaciones",
      descripcion: "Asigna o reasigna tickets por módulo y gestiona su distribución.",
      icono: TicketCheck,
      color: "text-indigo-700",
      fondo: "bg-indigo-50",
    },
    {
      titulo: "Analítica",
      descripcion: "Consulta estadísticas por módulo, tiempos de resolución y carga laboral.",
      icono: BarChart3,
      color: "text-emerald-700",
      fondo: "bg-emerald-50",
    },
    {
      titulo: "Seguridad",
      descripcion: "Consulta y gestiona las sesiones activas del sistema.",
      icono: ShieldAlert,
      color: "text-amber-700",
      fondo: "bg-amber-50",
    },
  ];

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
          Desde aquí puedes gestionar y supervisar las diferentes áreas del sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {secciones.map((seccion) => {
          const Icono = seccion.icono;

          return (
            <div
              key={seccion.titulo}
              className="border border-slate-200 bg-white p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  {seccion.titulo}
                </span>

                <div className={`rounded-lg p-2 ${seccion.fondo} ${seccion.color}`}>
                  <Icono size={20} />
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-500">
                {seccion.descripcion}
              </p>
            </div>
          );
        })}
      </div>

      <section className="mt-8 border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Bienvenido al panel administrativo
        </h2>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Utiliza el menú lateral para acceder a cada sección. Desde allí
          podrás administrar usuarios, gestionar las asignaciones de tickets,
          consultar indicadores y revisar aspectos de seguridad.
        </p>
      </section>
    </div>
  );
}
