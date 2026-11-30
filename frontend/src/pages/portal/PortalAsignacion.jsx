import { useEffect, useState } from "react";
import {
  obtenerTicketsCola,
  asignarTicket,
} from "../../services/ticketService";
import { listarAgentes } from "../../services/adminService";


export default function PortalAsignacion() {
  const [tickets, setTickets] = useState([]);
  const [agentes, setAgentes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [ticketGuardando, setTicketGuardando] = useState(null);
  const [mensajeAsignacion, setMensajeAsignacion] = useState("");
  const [errorAsignacion, setErrorAsignacion] = useState("");
  const [filtroAsignacion, setFiltroAsignacion] = useState("todos");

    const handleAsignacion = async (ticket, agenteId) => {
        if (!agenteId) return;

        const agenteSeleccionado = agentes.find(
            (agente) => agente._id === agenteId
        );

        if (!agenteSeleccionado) return;

        const agenteNombre = [
            agenteSeleccionado.primer_nombre,
            agenteSeleccionado.primer_apellido,
        ]
        .filter(Boolean)
        .join(" ");

        try {
            setTicketGuardando(ticket.id);
            setMensajeAsignacion("");
            setErrorAsignacion("");

            await asignarTicket(ticket.id, {
                agente_id: agenteId,
                agente_nombre: agenteNombre,
            });

            setTickets((ticketsActuales) =>
                ticketsActuales.map((item) =>
                    item.id === ticket.id
                    ? {
                        ...item,
                        agenteId,
                        agenteNombre,
                        estado:
                        item.estado === "Pendiente" ? "En Proceso" : item.estado,
                    }
                    : item
                )
            );

            setMensajeAsignacion(
                `El ticket ${ticket.numero} fue asignado a ${agenteNombre}.`
            );
        } catch (err) {
            setErrorAsignacion(
                err.message || "No se pudo asignar el ticket."
            );
        } finally {
            setTicketGuardando(null);
        }
    };



  useEffect(() => {
    const cargarTickets = async () => {
      try {
        const [resultadoTickets, resultadoAgentes] = await Promise.all([
            obtenerTicketsCola({ asignacion: filtroAsignacion }),
            listarAgentes(),
        ]);

        setTickets(resultadoTickets);
        setAgentes(resultadoAgentes);
      } catch (err) {
        setError(err.message || "No se pudieron cargar los tickets.");
      } finally {
        setCargando(false);
      }
    };

    cargarTickets();
  }, [filtroAsignacion]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800">
        Asignación de tickets
      </h1>

      <p className="mt-2 text-gray-600">
            Consulta y administra la asignación de tickets a los agentes de soporte.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
            <label htmlFor="filtroAsignacion" className="font-medium text-gray-700">
                Mostrar:
            </label>

            <select
                id="filtroAsignacion"
                value={filtroAsignacion}
                onChange={(e) => setFiltroAsignacion(e.target.value)}
                className="rounded-lg border border-gray-300 p-2"
            >
                <option value="todos">Todos los tickets</option>
                <option value="sin_asignar">Sin asignar</option>
                <option value="asignados">Asignados</option>
            </select>
        </div>

      {cargando && <p className="mt-6">Cargando tickets...</p>}

      {error && (
        <p className="mt-6 text-red-600">
          {error}
        </p>
      )}

      {!cargando && !error && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-gray-200">
            {mensajeAsignacion && (
                <p className="mb-4 rounded-lg bg-green-50 p-3 text-green-700">
                    {mensajeAsignacion}
                </p>
            )}

            {errorAsignacion && (
                <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
                    {errorAsignacion}
                </p>
            )}
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700">
                    <tr>
                        <th className="p-3">Ticket</th>
                        <th className="p-3">Asunto</th>
                        <th className="p-3">Prioridad</th>
                        <th className="p-3">Estado</th>
                        <th className="p-3">Asignar agente</th>
                    </tr>
                </thead>

                <tbody>
                    {tickets.map((ticket) => (
                        <tr key={ticket.id} className="border-t border-gray-200">
                            <td className="p-3 font-medium">{ticket.numero}</td>
                            <td className="p-3">{ticket.asunto}</td>
                            <td className="p-3">{ticket.prioridad}</td>
                            <td className="p-3">{ticket.estado}</td>
                            <td className="p-3">
                                <select
                                    value={ticket.agenteId || ""}
                                    onChange={(e) => handleAsignacion(ticket, e.target.value)}
                                    disabled={ticketGuardando === ticket.id}
                                    className="w-full rounded-lg border border-gray-300 p-2 disabled:opacity-50"
                                >
                                      <option value="" disabled>
                                        Selecciona un agente
                                    </option>
                                    {agentes.map((agente) => (
                                        <option key={agente._id} value={agente._id}>
                                            {agente.primer_nombre} {agente.primer_apellido}
                                        </option>
                                    ))}
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        )}
    </div>
  );
}