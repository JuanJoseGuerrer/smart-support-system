
const API_URL = "http://localhost:5000/api";

// Mientras desarrollas puedes activar o desactivar los datos de prueba.
const USE_MOCK = false;

const TICKETS_PRUEBA = [];

// Convierte los estados de MongoDB a los que utiliza la interfaz.
const ESTADOS_UI = {
  abierto: "Pendiente",
  pendiente: "Pendiente",
  en_proceso: "En Proceso",
  reabierto: "Reabierto",
  en_espera_cliente: "En Espera del Cliente",
  resuelto: "Resuelto",
  cerrado: "Cerrado",
  cancelado: "Cancelado",
  cerrado_por_inactividad: "Cerrado por Inactividad",
};

function normalizarTicket(ticket) {
  if (!ticket) return null;

  const campos = ticket.campos_especificos ?? {};

  return {
    id: ticket._id ?? ticket.id,
    _id: ticket._id ?? ticket.id,

    numero: ticket.numero_ticket ?? ticket.numero,
    asunto: ticket.asunto,
    descripcion: ticket.descripcion,

    modulo: ticket.modulo_afectado ?? ticket.modulo,
    funcionalidad: campos.funcionalidad ?? ticket.funcionalidad,

    prioridad: ticket.prioridad,
    estado:
      ESTADOS_UI[String(ticket.estado ?? "").toLowerCase()] ??
      ticket.estado,

    tipoReporte: ticket.tipo_reporte ?? ticket.tipoReporte,

    createdAt: ticket.fecha_creacion ?? ticket.createdAt,
    updatedAt: ticket.fecha_actualizacion ?? ticket.updatedAt,

    clienteId: ticket.cliente_id,
    agenteId: ticket.agente_id,

    agenteNombre: ticket.agente_nombre,

    camposEspecificos: campos,

    comentarios: ticket.comentarios ?? [],
    historial: ticket.historial ?? [],
    calificado: ticket.calificado ?? false,
  };
}

async function peticion(url, opciones = {}) {
  const token = localStorage.getItem("token");

  const respuesta = await fetch(`${API_URL}${url}`, {
    ...opciones,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opciones.headers,
    },
  });

  const data = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(
      data.mensaje ?? data.message ?? "Ocurrió un error en el servidor."
    );
  }

  return data;
}

// Obtener tickets del usuario autenticado.
export async function obtenerMisTickets() {
  if (USE_MOCK) {
    return TICKETS_PRUEBA.map(normalizarTicket);
  }

  const data = await peticion("/tickets");

  return (data.tickets ?? []).map(normalizarTicket);
}

// Crear ticket.
export async function crearTicket(datos) {
  const payload = {
    asunto: datos.asunto,
    tipo_reporte: datos.tipoReporte,
    prioridad: datos.prioridad,
    modulo_afectado: datos.modulo,
    descripcion: datos.descripcion,

    campos_especificos: {
      funcionalidad: datos.funcionalidad,
    },
  };

  const data = await peticion("/tickets", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return normalizarTicket(data.ticket);
}

// Consultar un ticket específico.
export async function obtenerTicketPorId(id) {
  const data = await peticion(`/tickets/${id}`);

  return normalizarTicket(data.ticket);
}

// Agregar comentario.
export async function agregarComentarioTicket(id, contenido) {
  const data = await peticion(`/tickets/${id}/comentarios`, {
    method: "POST",
    body: JSON.stringify({ contenido }),
  });

  return normalizarTicket(data.ticket);
}
