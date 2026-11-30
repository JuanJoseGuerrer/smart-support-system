import mongoose from 'mongoose';
import { NOMBRES_PLANES } from '../config/planes.js';
import { METODOS_PAGO } from '../services/pagoSimuladoService.js';

// Registro de cada intento de pago de suscripción (aprobado o rechazado).
// Nunca se guarda el número de tarjeta, solo los últimos 4 dígitos.
const pagoSchema = new mongoose.Schema(
  {
    cliente_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true,
    },
    referencia: { type: String, required: true, unique: true },
    plan: { type: String, enum: NOMBRES_PLANES, required: true },
    tipo_operacion: {
      type: String,
      enum: ['Nueva suscripción', 'Renovación', 'Mejora de plan', 'Reducción de plan'],
      required: true,
    },
    periodo_meses: { type: Number, required: true },
    monto: { type: Number, required: true },
    moneda: { type: String, default: 'COP' },
    metodo_pago: { type: String, enum: METODOS_PAGO, required: true },
    tarjeta_ultimos4: { type: String, default: null },
    estado: { type: String, enum: ['Aprobado', 'Rechazado'], required: true },
    motivo_rechazo: { type: String, default: null },
  },
  { timestamps: { createdAt: 'fecha', updatedAt: false } }
);

const Pago = mongoose.model('Pago', pagoSchema);

export default Pago;
