
import mongoose from 'mongoose';

// Subesquema para los campos específicos de cada módulo
const CamposEspecificosSchema = new mongoose.Schema({
  funcionalidad: {
    type: String,
    trim: true
  },
  id_pasarela_pago: {
    type: String,
    trim: true
  },
  monto_transaccion: {
    type: Number,
    min: [0, 'El monto no puede ser negativo']
  },
  codigo_error: {
    type: String,
    trim: true
  },
  navegador: {
    type: String,
    trim: true
  }
}, { _id: false, strict: false });

// Subesquema para los comentarios del ticket
const ComentarioSchema = new mongoose.Schema({
  autor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  autor_nombre: {
    type: String,
    required: true,
    trim: true
  },
  autor_rol: {
    type: String,
    enum: ['Cliente', 'Agente de Soporte', 'Administrador'],
    required: true
  },
  contenido: {
    type: String,
    required: [true, 'El comentario no puede estar vacío'],
    trim: true,
    minlength: [2, 'El comentario debe tener al menos 2 caracteres'],
    maxlength: [2000, 'El comentario no puede superar los 2000 caracteres']
  },
  fecha: {
    type: Date,
    default: Date.now
  }
});

// Subesquema para registrar los cambios del ticket
const HistorialSchema = new mongoose.Schema({
  evento: {
    type: String,
    required: true,
    trim: true
  },
  estado_anterior: {
    type: String
  },
  estado_nuevo: {
    type: String
  },
  autor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  fecha: {
    type: Date,
    default: Date.now
  }
});

// Subesquema para la calificación del servicio
const CalificacionSchema = new mongoose.Schema({
  puntuacion: {
    type: Number,
    required: true,
    min: [1, 'La puntuación mínima es 1'],
    max: [5, 'La puntuación máxima es 5']
  },
  comentario: {
    type: String,
    trim: true,
    maxlength: [500, 'El comentario no puede superar los 500 caracteres']
  },
  fecha: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

// Esquema principal de Ticket
const TicketSchema = new mongoose.Schema({

  numero_ticket: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  cliente_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },

  agente_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    default: null
  },

  modulo_afectado: {
    type: String,
    required: [true, 'El módulo afectado es obligatorio'],
    enum: [
      'Inventarios',
      'Compras',
      'Ventas Online',
      'Ventas en Sitio',
      'Produccion'
    ]
  },

  asunto: {
    type: String,
    required: [true, 'El asunto es obligatorio'],
    trim: true,
    minlength: [5, 'El asunto debe tener al menos 5 caracteres'],
    maxlength: [60, 'El asunto no puede superar los 60 caracteres']
  },

  tipo_reporte: {
    type: String,
    required: true,
    enum: ['Incidente Técnico', 'Sugerencia de Mejora']
  },

  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true,
    minlength: [30, 'La descripción debe tener al menos 30 caracteres'],
    maxlength: [700, 'La descripción no puede superar los 700 caracteres']
  },

  prioridad: {
    type: String,
    required: true,
    enum: ['Baja', 'Media', 'Alta', 'Crítica'],
    default: 'Media'
  },

  estado: {
    type: String,
    enum: [
      'abierto',
      'en_proceso',
      'reabierto',
      'en_espera_cliente',
      'resuelto',
      'cerrado',
      'cancelado',
      'cerrado_por_inactividad'
    ],
    default: 'abierto'
  },

  campos_especificos: {
    type: CamposEspecificosSchema,
    default: () => ({})
  },

  comentarios: {
    type: [ComentarioSchema],
    default: []
  },

  historial: {
    type: [HistorialSchema],
    default: []
  },

  calificacion: {
    type: CalificacionSchema,
    default: null
  }

}, {
  timestamps: {
    createdAt: 'fecha_creacion',
    updatedAt: 'fecha_actualizacion'
  }
});

// Índices para facilitar las consultas
TicketSchema.index({ cliente_id: 1, fecha_creacion: -1 });
TicketSchema.index({ estado: 1, prioridad: 1 });
TicketSchema.index({ agente_id: 1, estado: 1 });

const Ticket = mongoose.model('Ticket', TicketSchema);

export default Ticket;
