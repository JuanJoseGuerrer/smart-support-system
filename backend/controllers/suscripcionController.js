import User from '../models/User.js';
import Pago from '../models/Pago.js';
import {
  MODULOS_ERP,
  NOMBRES_PLANES,
  PERIODOS,
  PLANES,
  VENTANA_RENOVACION_DIAS,
  calcularNuevoVencimiento,
  calcularPrecio,
  evaluarMembresia,
  nivelDePlan,
  tipoDeOperacion,
} from '../config/planes.js';
import {
  METODOS_PAGO,
  requiereTarjeta,
  simularPago,
  tarjetaValida,
} from '../services/pagoSimuladoService.js';

const ES_CLIENTE = (usuario) => usuario.roles?.includes('Cliente');

// Forma en la que el frontend recibe la membresía
const serializar = (clienteInfo) => {
  const m = evaluarMembresia(clienteInfo);
  return {
    plan: m.plan,
    estado: m.estado,
    vigente: m.vigente,
    estado_pago: m.estado_pago,
    fecha_vencimiento: m.fecha_vencimiento,
    dias_restantes: m.dias_restantes,
    puede_renovar: m.puede_renovar,
    ventana_renovacion_dias: VENTANA_RENOVACION_DIAS,
    modulos_activos: m.modulos_activos,
    modulos_catalogo: MODULOS_ERP,
  };
};

// Datos de membresía de un cliente que todavía no tiene ninguno
const CLIENTE_INFO_INICIAL = {
  membresia: { nivel_acceso: 'Básico', estado_pago: 'Al Día', estado: 'Activa' },
  modulos_activos: [],
};

// Middleware: los clientes creados sin `cliente_info` (por ejemplo, a mano en la
// base de datos) quedan inicializados como "Sin suscripción". El filtro
// `cliente_info: null` evita sobrescribir datos que ya existan.
export const asegurarClienteInfo = async (req, res, next) => {
  try {
    if (ES_CLIENTE(req.usuario) && !req.usuario.cliente_info) {
      await User.updateOne(
        { _id: req.usuario._id, cliente_info: null },
        { $set: { cliente_info: CLIENTE_INFO_INICIAL } }
      );
      req.usuario.cliente_info = CLIENTE_INFO_INICIAL;
    }
    next();
  } catch (error) {
    console.error('Error en asegurarClienteInfo:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'No se pudo preparar tu cuenta de suscripción.',
    });
  }
};

const sinPermiso = (res) =>
  res.status(403).json({
    ok: false,
    mensaje: 'Solo los clientes pueden gestionar una suscripción.',
  });

// GET /api/suscripcion
// Acceso: Cliente
export const obtenerMiSuscripcion = async (req, res) => {
  try {
    if (!ES_CLIENTE(req.usuario) || !req.usuario.cliente_info) return sinPermiso(res);

    return res.json({ ok: true, suscripcion: serializar(req.usuario.cliente_info) });
  } catch (error) {
    console.error('Error en obtenerMiSuscripcion:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'No se pudo consultar tu suscripción.',
    });
  }
};

// GET /api/suscripcion/planes
// Acceso: Cliente
export const obtenerPlanes = (req, res) => {
  const planes = NOMBRES_PLANES.map((nombre) => ({
    nombre,
    nivel: nivelDePlan(nombre),
    descripcion: PLANES[nombre].descripcion,
    soporte: PLANES[nombre].soporte,
    modulos: PLANES[nombre].modulos,
    precio_mensual: PLANES[nombre].precio_mensual,
    precios: Object.keys(PERIODOS).map((meses) => ({
      meses: Number(meses),
      descuento_pct: Math.round(PERIODOS[meses] * 100),
      total: calcularPrecio(nombre, Number(meses)),
    })),
  }));

  return res.json({
    ok: true,
    planes,
    periodos: Object.keys(PERIODOS).map(Number),
    metodos_pago: METODOS_PAGO,
    modulos_catalogo: MODULOS_ERP,
    ventana_renovacion_dias: VENTANA_RENOVACION_DIAS,
  });
};

// POST /api/suscripcion/cambiar
// Acceso: Cliente
// Cuerpo: { plan, periodo_meses, metodo_pago, numero_tarjeta? }
export const cambiarPlan = async (req, res) => {
  try {
    if (!ES_CLIENTE(req.usuario) || !req.usuario.cliente_info) return sinPermiso(res);

    const { plan, metodo_pago, numero_tarjeta } = req.body ?? {};
    const meses = Number(req.body?.periodo_meses);

    // --- Validación de la solicitud (paso 5 y 6 del flujo normal)
    if (!NOMBRES_PLANES.includes(plan)) {
      return res.status(400).json({ ok: false, mensaje: 'Selecciona un plan válido.' });
    }
    if (!(meses in PERIODOS)) {
      return res.status(400).json({ ok: false, mensaje: 'Selecciona un periodo de suscripción válido.' });
    }
    if (!METODOS_PAGO.includes(metodo_pago)) {
      return res.status(400).json({ ok: false, mensaje: 'Selecciona una forma de pago válida.' });
    }
    if (requiereTarjeta(metodo_pago) && !tarjetaValida(numero_tarjeta)) {
      return res.status(400).json({ ok: false, mensaje: 'El número de tarjeta debe tener 16 dígitos.' });
    }

    const ahora = new Date();
    const estado = evaluarMembresia(req.usuario.cliente_info, ahora);

    // --- Flujo alternativo 7.1: el mismo plan vigente fuera del periodo de renovación
    if (estado.plan === plan && !estado.puede_renovar) {
      return res.status(409).json({
        ok: false,
        codigo: 'PLAN_VIGENTE',
        mensaje: `Ya tienes el plan ${plan} vigente. Podrás renovarlo cuando falten ${VENTANA_RENOVACION_DIAS} días o menos para su vencimiento.`,
      });
    }

    const monto = calcularPrecio(plan, meses);
    const tipoOperacion = tipoDeOperacion(estado.plan, plan);

    // --- Paso 6: pago simulado
    const pago = simularPago({ metodo: metodo_pago, numero_tarjeta });

    const datosPago = {
      cliente_id: req.usuario._id,
      referencia: pago.referencia,
      plan,
      tipo_operacion: tipoOperacion,
      periodo_meses: meses,
      monto,
      metodo_pago,
      tarjeta_ultimos4: pago.ultimos4,
    };

    // --- Flujo alternativo 6.1: pago rechazado, no se toca la membresía
    if (!pago.aprobado) {
      await Pago.create({ ...datosPago, estado: 'Rechazado', motivo_rechazo: pago.motivo });
      return res.status(402).json({
        ok: false,
        codigo: 'PAGO_RECHAZADO',
        mensaje: `El pago fue rechazado: ${pago.motivo} No se realizaron cambios en tu plan.`,
      });
    }

    // --- Paso 7: actualizar la membresía y los módulos habilitados.
    // El filtro por la fecha de vencimiento leída evita que dos solicitudes
    // simultáneas (doble clic, dos pestañas) apliquen el mismo cambio dos veces.
    const nuevoVencimiento = calcularNuevoVencimiento(estado, plan, meses, ahora);

    const actualizado = await User.findOneAndUpdate(
      {
        _id: req.usuario._id,
        'cliente_info.membresia.fecha_vencimiento': estado.fecha_vencimiento,
      },
      {
        $set: {
          'cliente_info.membresia.nivel_acceso': plan,
          'cliente_info.membresia.estado': 'Activa',
          'cliente_info.membresia.estado_pago': 'Al Día',
          'cliente_info.membresia.fecha_vencimiento': nuevoVencimiento,
          'cliente_info.modulos_activos': PLANES[plan].modulos,
        },
      },
      { new: true, runValidators: true }
    );

    if (!actualizado) {
      await Pago.create({
        ...datosPago,
        estado: 'Rechazado',
        motivo_rechazo: 'La suscripción cambió mientras se procesaba el pago.',
      });
      return res.status(409).json({
        ok: false,
        codigo: 'SUSCRIPCION_MODIFICADA',
        mensaje: 'Tu suscripción cambió mientras se procesaba el pago. Actualiza la página e inténtalo de nuevo.',
      });
    }

    await Pago.create({ ...datosPago, estado: 'Aprobado' });

    // --- Paso 8: confirmación
    return res.status(200).json({
      ok: true,
      mensaje: 'Tu suscripción fue actualizada exitosamente.',
      pago: {
        referencia: pago.referencia,
        tipo_operacion: tipoOperacion,
        plan,
        periodo_meses: meses,
        monto,
        moneda: 'COP',
        metodo_pago,
      },
      suscripcion: serializar(actualizado.cliente_info),
    });
  } catch (error) {
    console.error('Error en cambiarPlan:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al procesar tu suscripción.',
    });
  }
};
