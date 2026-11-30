import TrazabilidadTicket from '../models/TrazabilidadTicket.js';

const obtenerRolPrincipal = (usuario) => {
  const roles = Array.isArray(usuario?.roles) ? usuario.roles : [];
  if (roles.includes('Administrador') || roles.includes('Admin')) return 'admin';
  if (roles.includes('Agente de Soporte')) return 'agente';
  return 'cliente';
};

const obtenerNombreCompleto = (usuario) =>
  usuario?.nombre ||
  [usuario?.primer_nombre, usuario?.primer_apellido]
    .filter(Boolean)
    .join(' ') ||
  'Usuario';

export const registrarTrazabilidad = async ({
  ticket,
  usuario,
  accion,
  estadoAnterior = null,
  estadoNuevo = null,
  agenteAnterior = null,
  agenteNuevo = null,
  detalle = null,
}) => {
  try {
    const rol = obtenerRolPrincipal(usuario);
    const evento = {
      accion,
      estado_anterior: estadoAnterior,
      estado_nuevo: estadoNuevo,
      agente_anterior: agenteAnterior,
      agente_nuevo: agenteNuevo,
      usuario_id: usuario._id ?? usuario.id,
      usuario_nombre: obtenerNombreCompleto(usuario),
      usuario_rol: rol,
      detalle,
    };

    const actualizacion = {
      $setOnInsert: {
        ticket_id: ticket._id,
        numero_ticket: ticket.numero_ticket,
      },
      $push: {
        historial_eventos: evento,
      },
    };

    // Si es la primera intervención de soporte, calcular minutos desde la creación
    if (
      (rol === 'agente' || rol === 'admin') &&
      ['Asignación', 'Comentario', 'Cambio de estado'].includes(accion) &&
      ticket.fecha_creacion
    ) {
      const existente = await TrazabilidadTicket.findOne({
        ticket_id: ticket._id,
      }).lean();

      if (!existente || existente.tiempo_primera_respuesta_min === null) {
        const diffMs = Date.now() - new Date(ticket.fecha_creacion).getTime();
        const minutos = Math.max(1, Math.round(diffMs / 60000));
        actualizacion.$set = { tiempo_primera_respuesta_min: minutos };
      }
    }

    await TrazabilidadTicket.findOneAndUpdate(
      { ticket_id: ticket._id },
      actualizacion,
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error('Error al registrar trazabilidad:', error);
  }
};
