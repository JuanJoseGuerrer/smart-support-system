
import { useEffect, useState } from "react";
import { obtenerMisTickets } from "../../services/ticketService.js";
import { useNavigate } from "react-router";

export default function Tickets() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarTickets = async () => {
      try {
        const data = await obtenerMisTickets();
        setTickets(data);
      } catch (err) {
        console.error("Error al cargar los tickets:", err);
        setError(err.message || "No se pudieron cargar los tickets.");
      } finally {
        setCargando(false);
      }
    };

    cargarTickets();
  }, []);

  if (cargando) {
    return <p className="text-gray-500">Cargando tus tickets...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-navy">Mis tickets</h1>

      {tickets.length === 0 ? (
        <p className="text-gray-500">
          No tienes tickets registrados.
        </p>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
                onClick={() =>
                  navigate("/portal", {
                    state: { ticketId: ticket.id },
                  })
                }
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm cursor-pointer hover:shadow-md transition"
            >
              <h2 className="font-semibold text-navy">
                {ticket.asunto}
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                Ticket #{ticket.numero} · {ticket.modulo}
              </p>

              <p className="mt-2 text-sm text-gray-700">
                Estado: {ticket.estado}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Prioridad: {ticket.prioridad}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
