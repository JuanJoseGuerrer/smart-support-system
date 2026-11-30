import mongoose from 'mongoose';

// Subesquema para los datos específicos de clientes
const ClienteInfoSchema = new mongoose.Schema({
  membresia: {
    nivel_acceso: {
      type: String,
      enum: ['Básico', 'Estándar', 'Premium'],
      default: 'Básico'
    },
    estado_pago: {
      type: String,
      enum: ['Al Día', 'Pendiente', 'Mora', 'Cancelado'],
      default: 'Al Día'
    },
    estado: {
      type: String,
      enum: ['Activa', 'Suspendida'],
      default: 'Activa'
    },
    fecha_vencimiento: {
      type: Date
    }
  },
  modulos_activos: [{
    type: String,
    enum: [
      'Inventarios', 
      'Compras', 
      'Ventas Online', 
      'Ventas en Sitio', 
      'Produccion'
    ] // Módulos permitidos según el requerimiento
  }]
}, { _id: false });

// Esquema principal de Usuario
const UsuarioSchema = new mongoose.Schema({
  primer_nombre: {
    type: String,
    required: [true, 'El primer nombre es obligatorio'],
    trim: true,
    minlength: [2, 'El nombre debe tener al menos 2 caracteres'], // Validaciones requerimiento 1
    maxlength: [50, 'El nombre no puede superar los 50 caracteres']
  },
  segundo_nombre: {
    type: String,
    trim: true,
    maxlength: [50, 'El segundo nombre no puede superar los 50 caracteres']
  },
  primer_apellido: {
    type: String,
    required: [true, 'El primer apellido es obligatorio'],
    trim: true,
    minlength: [2, 'El apellido debe tener al menos 2 caracteres'],
    maxlength: [50, 'El apellido no puede superar los 50 caracteres']
  },
  segundo_apellido: {
    type: String,
    trim: true,
    maxlength: [50, 'El segundo apellido no puede superar los 50 caracteres']
  },
  correo_electronico: {
    type: String,
    required: [true, 'El correo electrónico es obligatorio'],
    unique: true, // Evita duplicados en registro
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Formato de correo no válido']
  },
  documento: {
    type: String,
    required: [true, 'El documento es obligatorio'],
    unique: true,
    trim: true,
    match: [/^\d{8,10}$/, 'El documento debe tener entre 8 y 10 dígitos numéricos'] // Validaciones requerimiento 1[cite: 1]
  },
  telefono: {
    type: String,
    required: [true, 'El teléfono es obligatorio'],
    trim: true,
    match: [/^\d{10}$/, 'El teléfono debe ser un número de exactamente 10 dígitos'] // Validaciones requerimiento 1[cite: 1]
  },
  contrasena: {
    type: String,
    required: [true, 'La contraseña es obligatoria']
  },
  roles: [{
    type: String,
    enum: ['Agente de Soporte', 'Cliente', 'Administrador', 'Auditor'], // Roles definidos[cite: 1]
    required: true
  }],
  estado: {
    type: String,
    enum: ["pendiente", "activo", "inactivo", "suspendido"],
    default: "pendiente"
  },
  ultimo_acceso: {
  type: Date,
  default: null
},
  // Subdocumento opcional: solo poblado si el usuario incluye el rol 'Cliente'
  cliente_info: {
    type: ClienteInfoSchema,
    default: null
  },
  tokenVerificacion: {
    type: String,
    default: null
  },

  tokenVerificacionExpira: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Genera automáticamente createdAt y updatedAt
});

const User = mongoose.model('Usuario', UsuarioSchema);
export default User;
