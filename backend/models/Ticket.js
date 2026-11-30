import mongoose from 'mongoose';

export const ESTADOS = [
  "Pendiente",
  "Reabierto",
  "En Proceso",
  "En Espera del Cliente",
  "Resuelto",
  "Cerrado",
  "Cerrado por Inactividad",
  "Cancelado",
];

const comentarioSchema = new mongoose.Schema(
  {
    autor_id: { type: mongoose.Schema.Types.ObjectId },
    autor_nombre: { type: String, trim: true },
    autor_rol: {
      type: String,
      enum: ["cliente", "agente", "admin"],
      default: "cliente"
    },
    contenido: {
      type: String,
      required: [true, "El comentario no puede estar vacío"],
      trim: true,
      minlength: [10, "El comentario debe tener al menos 10 caracteres"],
      maxlength: [1000, "El comentario no puede superar 1000 caracteres"],
    },
  },
  { timestamps: { createdAt: "fecha", updatedAt: false } }
);

const ticketSchema = new mongoose.Schema(
  {
    numero_ticket: { type: String, required: true, unique: true },

    cliente_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
      index: true,
    },

    tipo_reporte: {
      type: String,
      enum: ["Incidente Técnico", "Sugerencia de Mejora"],
      default: "Incidente Técnico",
    },

    modulo_afectado: {
      type: String,
      required: [true, "El módulo es obligatorio"]
    },

    asunto: {
      type: String,
      required: [true, "El asunto es obligatorio"],
      trim: true,
      minlength: [5, "El asunto debe tener al menos 5 caracteres"],
      maxlength: [60, "El asunto no puede superar 60 caracteres"],
    },

    descripcion: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
      minlength: [30, "La descripción debe tener al menos 30 caracteres"],
      maxlength: [700, "La descripción no puede superar 700 caracteres"],
    },

    prioridad: {
      type: String,
      enum: ["Baja", "Media", "Alta", "Crítica"],
      default: "Media",
    },

    estado: {
      type: String,
      enum: ESTADOS,
      default: "Pendiente"
    },

    campos_especificos: {
      type: Object,
      default: {}
    },

    agente_id: { type: mongoose.Schema.Types.ObjectId },
    agente_nombre: { type: String },

    comentarios: {
      type: [comentarioSchema],
      default: []
    },

    motivo_cancelacion: { type: String },

    calificacion_servicio: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    comentario_calificacion: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: {
      createdAt: "fecha_creacion",
      updatedAt: "fecha_actualizacion"
    },
  },
);

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
