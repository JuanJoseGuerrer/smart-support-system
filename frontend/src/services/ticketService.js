import { normalizarEstadoTicket } from "../config/estadosTicket.js";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";
const BASE_URL = `${API_URL.replace(/\/$/, "")}/tickets`;

const adaptarTicket = (t) => {
  if (!t) return null;

  return {
    ...t,
    id: t._id,
    numero: t.numero_ticket,
    estado: normalizarEstadoTicket(t.estado),
    modulo: t.modulo_afectado,
    funcionalidad: t.campos_especificos?.funcionalidad,
    tipoReporte: t.tipo_reporte,
    createdAt: t.fecha_creacion,
    agenteNombre: t.agente_nombre,

    comentarios: (t.comentarios ?? []).map((c) => ({
      _id: c._id,
      autorNombre: c.autor_nombre,
      autorRol: c.autor_rol,
      contenido: c.contenido,
      createdAt: c.fecha,
    })),
  };
};

// Función general para realizar peticiones HTTP.
async function peticion(url, opciones = {}) {
  const token = localStorage.getItem("token");

  let respuesta;

  try {
    respuesta = await fetch(`${BASE_URL}${url}`, {
      ...opciones,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opciones.headers,
      },
    });
  } catch (error) {
    console.error("Error de conexión:", error);
    throw new Error("Error de conexión con el servidor.");
  }

  const data = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    if (respuesta.status === 401) {
      window.dispatchEvent(new Event("sesion-expirada"));
    }

    throw new Error(
      data.message ??
      data.mensaje ??
      `Error ${respuesta.status} en la petición.`
    );
  }

  return data;
}

// GET /api/tickets/mis-tickets
export const obtenerMisTickets = async () => {
  const data = await peticion("/mis-tickets");

  return data.map(adaptarTicket);
};

// GET /api/tickets/:id
export const obtenerTicket = async (id) => {
  const data = await peticion(`/${id}`);

  return adaptarTicket(data);
};

// POST /api/tickets
export const crearTicket = async (datos) => {
  const data = await peticion("/", {
    method: "POST",
    body: JSON.stringify(datos),
  });

  return adaptarTicket(data);
};

// POST /api/tickets/:id/comentarios
export const agregarComentarioTicket = async (id, contenido) => {
  const data = await peticion(`/${id}/comentarios`, {
    method: "POST",
    body: JSON.stringify({ contenido }),
  });

  return adaptarTicket(data);
};

// PATCH /api/tickets/:id/cancelar
export const cancelarTicket = async (id, { motivo }) => {
  const data = await peticion(`/${id}/cancelar`, {
    method: "PATCH",
    body: JSON.stringify({ motivo }),
  });

  return adaptarTicket(data);
};

// GET /api/tickets/estadisticas/activos
export const obtenerResumenTicketsActivos = async () => {
  return await peticion("/estadisticas/activos");
};

// GET /api/tickets/estadisticas/por-prioridad
export const obtenerTicketsPorPrioridad = async () => {
  return await peticion("/estadisticas/por-prioridad");
};
