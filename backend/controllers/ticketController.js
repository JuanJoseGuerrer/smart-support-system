import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';
import Counter from '../models/Counter.js';
import User from '../models/User.js';
import { evaluarPermisoTicket } from '../config/planes.js';
import { registrarTrazabilidad } from '../services/ticketService.js';

const ESTADOS_ACTIVOS = [
  'Pendiente',
  'Reabierto',
  'En Proceso',
  'En Espera del Cliente',
];
const ESTADOS_CANCELABLES = ['Pendiente', 'En Espera del Cliente'];
const MOTIVOS_CANCELACION = [
  'Problema resuelto por el usuario',
  'Ticket creado por error',
  'Ya no requiero asistencia',
];

const ROLES_GESTION = ['Agente de Soporte', 'Administrador', 'Admin'];

const idCliente = (req) => req.usuario?._id ?? req.usuario?.id;
const idUsuario = (req) => req.usuario?._id ?? req.usuario?.id;

const nombreUsuario = (usuario) =>
  usuario?.nombre ||
  [usuario?.primer_nombre, usuario?.primer_apellido].filter(Boolean).join(' ') ||
  'Usuario';

const esPersonalGestion = (usuario) => {
  const roles = Array.isArray(usuario?.roles) ? usuario.roles : [];
  return roles.some((r) => ROLES_GESTION.includes(r));
};

// Número consecutivo atómico (aunque dos usuarios creen a la vez, no se repite)
const siguienteNumero = async () => {
  const contador = await Counter.findByIdAndUpdate(
    'ticket',
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return String(contador.seq);
};

// Busca el ticket SOLO si pertenece al usuario autenticado
const buscarTicketDelCliente = (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  return Ticket.findOne({ _id: req.params.id, cliente_id: idCliente(req) });
};

const responderError = (res, error, mensaje) => {
  if (error.name === 'ValidationError') {
    const detalle = Object.values(error.errors)
      .map((e) => e.message)
      .join('. ');
    return res.status(400).json({ message: detalle });
  }
  console.error(mensaje, error);
  return res.status(500).json({ message: mensaje });
};

// -----------------------------------------------------------------------------
// ENDPOINTS DE CLIENTE
// -----------------------------------------------------------------------------

// GET /api/tickets/mis-tickets
export const obtenerMisTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ cliente_id: idCliente(req) })
      .sort({ fecha_creacion: -1 })
      .lean();
    res.json(tickets);
  } catch (error) {
    responderError(res, error, 'No se pudieron obtener los tickets');
  }
};

// GET /api/tickets/:id
export const obtenerTicketPorId = async (req, res) => {
  try {
    const ticket = await buscarTicketDelCliente(req);
    if (!ticket) return res.status(404).json({ message: 'Ticket no encontrado' });
    res.json(ticket);
  } catch (error) {
    responderError(res, error, 'No se pudo obtener el ticket');
  }
};

// POST /api/tickets
export const crearTicket = async (req, res) => {
  try {
    const {
      asunto,
      tipoReporte,
      prioridad,
      modulo,
      funcionalidad,
      descripcion,
    } = req.body;

    const permiso = evaluarPermisoTicket(req.usuario.cliente_info, modulo);
    if (!permiso.ok) {
      return res
        .status(403)
        .json({ message: permiso.mensaje, codigo: permiso.codigo });
    }

    const ticket = await Ticket.create({
      numero_ticket: await siguienteNumero(),
      cliente_id: idCliente(req), // siempre del token, nunca del body
      tipo_reporte: tipoReporte,
      modulo_afectado: modulo,
      asunto,
      descripcion,
      prioridad,
      campos_especificos: { funcionalidad },
    });

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: 'Creación',
      estadoNuevo: ticket.estado,
      detalle: `Ticket creado en ${modulo} (${funcionalidad})`,
    });

    res.status(201).json(ticket);
  } catch (error) {
    responderError(res, error, 'No se pudo crear el ticket');
  }
};

// POST /api/tickets/:id/comentarios
export const agregarComentario = async (req, res) => {
  try {
    const ticket = await buscarTicketDelCliente(req);
    if (!ticket) return res.status(404).json({ message: 'Ticket no encontrado' });

    if (!ESTADOS_ACTIVOS.includes(ticket.estado)) {
      return res
        .status(400)
        .json({ message: 'Este ticket ya no admite comentarios' });
    }

    ticket.comentarios.push({
      autor_id: idCliente(req),
      autor_nombre: nombreUsuario(req.usuario),
      autor_rol: 'cliente',
      contenido: req.body.contenido,
    });

    await ticket.save();

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: 'Comentario',
      estadoAnterior: ticket.estado,
      estadoNuevo: ticket.estado,
      detalle: req.body.contenido,
    });

    res.status(201).json(ticket);
  } catch (error) {
    responderError(res, error, 'No se pudo agregar el comentario');
  }
};

// PATCH /api/tickets/:id/cancelar
export const cancelarTicket = async (req, res) => {
  try {
    const { motivo } = req.body;
    if (!MOTIVOS_CANCELACION.includes(motivo)) {
      return res
        .status(400)
        .json({ message: 'Motivo de cancelación no válido' });
    }

    const ticket = await buscarTicketDelCliente(req);
    if (!ticket) return res.status(404).json({ message: 'Ticket no encontrado' });

    if (!ESTADOS_CANCELABLES.includes(ticket.estado)) {
      return res
        .status(400)
        .json({ message: 'Este ticket ya no se puede cancelar' });
    }

    const estadoAnterior = ticket.estado;
    ticket.estado = 'Cancelado';
    ticket.motivo_cancelacion = motivo;
    await ticket.save();

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: 'Cancelación',
      estadoAnterior,
      estadoNuevo: 'Cancelado',
      detalle: motivo,
    });

    res.json(ticket);
  } catch (error) {
    responderError(res, error, 'No se pudo cancelar el ticket');
  }
};

// PATCH /api/tickets/:id/reabrir
export const reabrirTicket = async (req, res) => {
  try {
    const ticket = await buscarTicketDelCliente(req);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket no encontrado' });
    }

    if (ticket.estado !== 'Resuelto') {
      return res.status(400).json({
        message: 'Solo se pueden reabrir tickets que estén en estado Resuelto',
      });
    }

    const motivo = req.body?.motivo?.trim();
    if (motivo) {
      ticket.comentarios.push({
        autor_id: idCliente(req),
        autor_nombre: nombreUsuario(req.usuario),
        autor_rol: 'cliente',
        contenido: motivo,
      });
    }

    const estadoAnterior = ticket.estado;
    ticket.estado = 'Reabierto';
    await ticket.save();

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: 'Reapertura',
      estadoAnterior,
      estadoNuevo: 'Reabierto',
      detalle: motivo || 'Ticket reabierto por el cliente',
    });

    return res.json(ticket);
  } catch (error) {
    return responderError(res, error, 'No se pudo reabrir el ticket');
  }
};

// PATCH /api/tickets/:id/cerrar
export const cerrarTicketCliente = async (req, res) => {
  try {
    const ticket = await buscarTicketDelCliente(req);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket no encontrado" });
    }

    if (ticket.estado !== "Resuelto") {
      return res.status(400).json({
        message: "Solo se pueden cerrar tickets que estén en estado Resuelto",
      });
    }

    const puntuacion = Number(req.body?.calificacion);
    if (!Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > 5) {
      return res.status(400).json({
        message: "Debes seleccionar una calificación de 1 a 5 estrellas",
      });
    }

    const comentarioValoracion =
      typeof req.body?.comentario === "string" ? req.body.comentario.trim() : "";

    const estadoAnterior = ticket.estado;
    ticket.estado = "Cerrado";
    ticket.calificacion_servicio = puntuacion;
    ticket.comentario_calificacion = comentarioValoracion;

    await ticket.save();

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: "Cierre",
      estadoAnterior,
      estadoNuevo: "Cerrado",
      detalle: comentarioValoracion
        ? `Calificación ${puntuacion}/5: ${comentarioValoracion}`
        : `Calificación ${puntuacion}/5`,
    });

    return res.json(ticket);
  } catch (error) {
    return responderError(res, error, "No se pudo cerrar el ticket");
  }
};

// -----------------------------------------------------------------------------
// ENDPOINTS DE AGENTE DE SOPORTE / GESTIÓN
// -----------------------------------------------------------------------------

// GET /api/tickets/cola
// Filtros opcionales: estado, prioridad, modulo, asignacion ("mios" | "sin_asignar" | "todos"), buscar
export const obtenerTicketsGestion = async (req, res) => {
  try {
    const { estado, prioridad, modulo, asignacion, buscar } = req.query;
    const filtro = {};

    if (estado && estado !== 'Todos') {
      filtro.estado = estado;
    }

    if (prioridad && prioridad !== 'Todas') {
      filtro.prioridad = prioridad;
    }

    if (modulo && modulo !== 'Todos') {
      filtro.modulo_afectado = modulo;
    }

    if (asignacion === 'mios') {
      filtro.agente_id = idUsuario(req);
    } else if (asignacion === 'sin_asignar') {
      filtro.$or = [{ agente_id: null }, { agente_id: { $exists: false } }];
    } else if (asignacion === 'asignados') {
      filtro.agente_id = { $ne: null };
    }

    if (buscar && buscar.trim()) {
      const regex = new RegExp(buscar.trim(), 'i');
      const condBusqueda = [{ numero_ticket: regex }, { asunto: regex }];
      if (filtro.$or) {
        filtro.$and = [{ $or: filtro.$or }, { $or: condBusqueda }];
        delete filtro.$or;
      } else {
        filtro.$or = condBusqueda;
      }
    }

    const tickets = await Ticket.find(filtro)
      .sort({ fecha_actualizacion: -1 })
      .lean();

    return res.json(tickets);
  } catch (error) {
    return responderError(res, error, 'No se pudieron obtener los tickets');
  }
};

// GET /api/tickets/:id/detalle
export const obtenerTicketDetalle = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de ticket no válido' });
    }

    const filtro = esPersonalGestion(req.usuario)
      ? { _id: req.params.id }
      : { _id: req.params.id, cliente_id: idUsuario(req) };

    const ticket = await Ticket.findOne(filtro);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket no encontrado' });
    }

    return res.json(ticket);
  } catch (error) {
    return responderError(res, error, 'No se pudo obtener el ticket');
  }
};

// PATCH /api/tickets/:id/asignar
// Si no se envía agente_id en el body, asigna al usuario autenticado (tomar ticket)
export const asignarTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de ticket no válido' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket no encontrado' });
    }

    if (
      ['Cerrado', 'Cerrado por Inactividad', 'Cancelado'].includes(
        ticket.estado
      )
    ) {
      return res
        .status(400)
        .json({ message: 'No se puede asignar un ticket cerrado o cancelado' });
    }

    const agenteId = req.body?.agente_id;

    if (!agenteId || !mongoose.isValidObjectId(agenteId)) {
      return res.status(400).json({
        message: 'Debes seleccionar un agente válido.',
      });
    }

    const agente = await User.findById(agenteId).select(
      'primer_nombre primer_apellido roles estado'
    );

    if (!agente) {
      return res.status(404).json({
        message: 'El agente seleccionado no existe.',
      });
    }

    const rolesAgente = Array.isArray(agente.roles)
    ? agente.roles
    : [agente.roles];

    if (!rolesAgente.includes('Agente de Soporte')) {
      return res.status(400).json({
        message: 'El usuario seleccionado no tiene el rol de Agente de Soporte.',
      });
    }

    if (agente.estado !== 'activo') {
      return res.status(400).json({
        message: 'No puedes asignar tickets a un agente inactivo.',
      });
    }

    const estadoAnterior = ticket.estado;
    const agenteAnterior = ticket.agente_nombre || null;

    ticket.agente_id = agente._id;
    ticket.agente_nombre = [
      agente.primer_nombre,
      agente.primer_apellido,
    ].filter(Boolean).join(' ');

    if (ticket.estado === 'Pendiente') {
      ticket.estado = 'En Proceso';
    }

    await ticket.save();

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: 'Asignación',
      estadoAnterior,
      estadoNuevo: ticket.estado,
      agenteAnterior,
      agenteNuevo: ticket.agente_nombre,
      detalle: `Asignado a ${ticket.agente_nombre}`,
    });

    return res.json(ticket);
  } catch (error) {
    return responderError(res, error, 'No se pudo asignar el ticket');
  }
};

// PATCH /api/tickets/:id/estado
export const cambiarEstadoTicket = async (req, res) => {
  try {
    const { estado } = req.body;
    const estadosPermitidos = [
      'Pendiente',
      'Reabierto',
      'En Proceso',
      'En Espera del Cliente',
      'Resuelto',
      'Cerrado',
    ];

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({ message: 'Estado no válido' });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de ticket no válido' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket no encontrado' });
    }

    const estadoAnterior = ticket.estado;
    ticket.estado = estado;
    await ticket.save();

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: 'Cambio de estado',
      estadoAnterior,
      estadoNuevo: estado,
    });

    return res.json(ticket);
  } catch (error) {
    return responderError(
      res,
      error,
      'No se pudo actualizar el estado del ticket'
    );
  }
};

// POST /api/tickets/:id/respuesta-agente
export const responderComoAgente = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de ticket no válido' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket no encontrado' });
    }

    if (!ESTADOS_ACTIVOS.includes(ticket.estado)) {
      return res
        .status(400)
        .json({ message: 'Este ticket ya no admite respuestas' });
    }

    const estadoAnterior = ticket.estado;
    const agenteAnterior = ticket.agente_nombre || null;

    const roles = Array.isArray(req.usuario?.roles) ? req.usuario.roles : [];
    const esAdmin =
      roles.includes('Administrador') || roles.includes('Admin');

    ticket.comentarios.push({
      autor_id: idUsuario(req),
      autor_nombre: nombreUsuario(req.usuario),
      autor_rol: esAdmin ? 'admin' : 'agente',
      contenido: req.body.contenido,
    });

    if (!ticket.agente_id) {
      ticket.agente_id = idUsuario(req);
      ticket.agente_nombre = nombreUsuario(req.usuario);
    }

    if (req.body.nuevoEstado) {
      ticket.estado = req.body.nuevoEstado;
    }

    await ticket.save();

    await registrarTrazabilidad({
      ticket,
      usuario: req.usuario,
      accion: 'Comentario',
      estadoAnterior,
      estadoNuevo: ticket.estado,
      agenteAnterior,
      agenteNuevo: ticket.agente_nombre || null,
      detalle: req.body.contenido,
    });

    return res.status(201).json(ticket);
  } catch (error) {
    return responderError(res, error, 'No se pudo registrar la respuesta');
  }
};
