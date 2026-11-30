    import mongoose from 'mongoose';
    import Ticket from '../models/Ticket.js';
    import Counter from '../models/Counter.js';
    import { evaluarPermisoTicket } from '../config/planes.js';

    const ESTADOS_ACTIVOS = ["Pendiente", "Reabierto", "En Proceso", "En Espera del Cliente"];
    const ESTADOS_CANCELABLES = ["Pendiente", "En Espera del Cliente"];
    const MOTIVOS_CANCELACION = [
    "Problema resuelto por el usuario",
    "Ticket creado por error",
    "Ya no requiero asistencia",
    ];

    
    const idCliente = (req) => req.usuario?._id ?? req.usuario?.id;

    // Número consecutivo atómico (aunque dos usuarios creen a la vez, no se repite)
    const siguienteNumero = async () => {
    const contador = await Counter.findByIdAndUpdate(
        "ticket",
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
    if (error.name === "ValidationError") {
        const detalle = Object.values(error.errors).map((e) => e.message).join(". ");
        return res.status(400).json({ message: detalle });
    }
    console.error(mensaje, error);
    return res.status(500).json({ message: mensaje });
    };

    // GET /api/tickets/mis-tickets
    export const obtenerMisTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find({ cliente_id: idCliente(req) })
        .sort({ fecha_creacion: -1 })
        .lean();
        res.json(tickets);
    } catch (error) {
        responderError(res, error, "No se pudieron obtener los tickets");
    }
    };

    // GET /api/tickets/:id
    export const obtenerTicketPorId = async (req, res) => {
    try {
        const ticket = await buscarTicketDelCliente(req);
        if (!ticket) return res.status(404).json({ message: "Ticket no encontrado" });
        res.json(ticket);
    } catch (error) {
        responderError(res, error, "No se pudo obtener el ticket");
    }
    };

    // POST /api/tickets
    export const crearTicket = async (req, res) => {
    try {
        const { asunto, tipoReporte, prioridad, modulo, funcionalidad, descripcion } = req.body;

        const permiso = evaluarPermisoTicket(req.usuario.cliente_info, modulo);
            if (!permiso.ok) {
            return res.status(403).json({ message: permiso.mensaje, codigo: permiso.codigo });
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

        res.status(201).json(ticket);
    } catch (error) {
        responderError(res, error, "No se pudo crear el ticket");
    }
    };

    // POST /api/tickets/:id/comentarios
    export const agregarComentario = async (req, res) => {
    try {
        const ticket = await buscarTicketDelCliente(req);
        if (!ticket) return res.status(404).json({ message: "Ticket no encontrado" });

        if (!ESTADOS_ACTIVOS.includes(ticket.estado)) {
        return res.status(400).json({ message: "Este ticket ya no admite comentarios" });
        }

        ticket.comentarios.push({
        autor_id: idCliente(req),
        autor_nombre: req.usuario.nombre ||
            [req.usuario.primer_nombre, req.usuario.primer_apellido]
            .filter(Boolean)
            .join(' '),
        autor_rol: "cliente",
        contenido: req.body.contenido,
        });

        // Opcional: si el cliente responde, el ticket vuelve a soporte
        // if (ticket.estado === "En Espera del Cliente") ticket.estado = "En Proceso";

        await ticket.save();
        res.status(201).json(ticket);
    } catch (error) {
        responderError(res, error, "No se pudo agregar el comentario");
    }
    };

    // PATCH /api/tickets/:id/cancelar
    export const cancelarTicket = async (req, res) => {
    try {
        const { motivo } = req.body;
        if (!MOTIVOS_CANCELACION.includes(motivo)) {
        return res.status(400).json({ message: "Motivo de cancelación no válido" });
        }

        const ticket = await buscarTicketDelCliente(req);
        if (!ticket) return res.status(404).json({ message: "Ticket no encontrado" });

        if (!ESTADOS_CANCELABLES.includes(ticket.estado)) {
        return res.status(400).json({ message: "Este ticket ya no se puede cancelar" });
        }

        ticket.estado = "Cancelado";
        ticket.motivo_cancelacion = motivo;
        await ticket.save();

        res.json(ticket);
    } catch (error) {
        responderError(res, error, "No se pudo cancelar el ticket");
    }
    };