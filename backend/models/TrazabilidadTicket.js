import mongoose from 'mongoose';

const eventoTrazabilidadSchema = new mongoose.Schema(
  {
    accion: {
      type: String,
      enum: [
        'Creación',
        'Asignación',
        'Cambio de estado',
        'Comentario',
        'Cancelación',
        'Reapertura',
        'Cierre',
      ],
      required: true,
    },
    estado_anterior: { type: String },
    estado_nuevo: { type: String },
    agente_anterior: { type: String },
    agente_nuevo: { type: String },
    usuario_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
    usuario_nombre: { type: String, required: true },
    usuario_rol: { type: String, required: true },
    detalle: { type: String, trim: true },
  },
  {
    timestamps: { createdAt: 'fecha', updatedAt: false },
  }
);

const trazabilidadTicketSchema = new mongoose.Schema(
  {
    ticket_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      required: true,
      unique: true,
      index: true,
    },
    numero_ticket: {
      type: String,
      required: true,
    },
    historial_eventos: {
      type: [eventoTrazabilidadSchema],
      default: [],
    },
    tiempo_primera_respuesta_min: {
      type: Number,
      default: null,
    },
  },
  {
    collection: 'trazabilidad_ticket',
    timestamps: {
      createdAt: 'fecha_creacion',
      updatedAt: 'fecha_ultima_actualizacion',
    },
  }
);

const TrazabilidadTicket = mongoose.model(
  'TrazabilidadTicket',
  trazabilidadTicketSchema
);

export default TrazabilidadTicket;
