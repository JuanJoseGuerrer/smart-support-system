
import { useEffect, useState } from "react";
import {
  obtenerTicketsPorModulo,
  obtenerTiemposResolucion,
  obtenerCargaLaboralAgentes,
} from "../../services/adminService";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function PortalAnalitica() {
  const [ticketsModulo, setTicketsModulo] = useState([]);
  const [tiemposResolucion, setTiemposResolucion] = useState([]);
  const [cargaLaboral, setCargaLaboral] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarEstadisticas() {
      try {
        setCargando(true);
        setError("");

        const [modulos, tiempos, carga] = await Promise.all([
          obtenerTicketsPorModulo(),
          obtenerTiemposResolucion(),
          obtenerCargaLaboralAgentes(),
        ]);

        setTicketsModulo(modulos);
        setTiemposResolucion(tiempos);
        setCargaLaboral(carga);
      } catch (err) {
        setError(err.message || "No se pudieron cargar las estadísticas.");
      } finally {
        setCargando(false);
      }
    }

    cargarEstadisticas();
  }, []);

  if (cargando) {
    return (
      <div className="p-6 text-center text-slate-500">
        Cargando estadísticas...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Panel de administración
        </p>

        <h1 className="text-2xl font-semibold text-slate-900">
          Analítica
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Consulta el comportamiento de los tickets y la actividad de los agentes.
        </p>
      </div>

        <section className="border border-slate-200 bg-white p-6">
            <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900">
                    Tickets por módulo
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Cantidad de tickets registrados en cada módulo del sistema.
                </p>
            </div>

            {ticketsModulo.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                    No hay datos disponibles para mostrar.
                </p>
            ) : (
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={ticketsModulo}
                                margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey="_id"
                                    tick={{ fontSize: 12 }}
                                    interval={0}
                                    angle={-15}
                                    textAnchor="end"
                                    height={65}
                                />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar
                                    dataKey="cantidad"
                                    name="Tickets"
                                    fill="#2563eb"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
        </section>
        <section className="mt-8 border border-slate-200 bg-white p-6">
            <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900">
                    Tiempos de resolución
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Tiempo que tardó cada ticket en ser resuelto, expresado en minutos.
                </p>
            </div>
            {tiemposResolucion.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                    No hay datos disponibles para mostrar.
                </p>
            ) : (
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={tiemposResolucion}
                                margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey="numero_ticket"
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis />
                                <Tooltip
                                    formatter={(valor) => [
                                        `${Number(valor).toFixed(2)} minutos`,
                                        "Tiempo de resolución",
                                    ]}
                                />
                                <Bar
                                    dataKey="tiempo_resolucion_min"
                                    name="Tiempo de resolución"
                                    fill="#0d9488"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
        </section>
        <section className="mt-8 border border-slate-200 bg-white p-6">
            <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900">
                    Carga laboral de los agentes
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Cantidad total de tickets que han sido asignados a cada agente.
                </p>
            </div>
            {cargaLaboral.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                    No hay datos disponibles para mostrar.
                </p>
            ) : (
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={cargaLaboral}
                                margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey="agente_nombre"
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar
                                    dataKey="total_tickets"
                                    name="Tickets asignados"
                                    fill="#7c3aed"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
        </section>
    </div>
  );
}
