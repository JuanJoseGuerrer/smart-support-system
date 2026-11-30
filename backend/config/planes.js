// Catálogo de planes de suscripción y reglas de negocio de la membresía (RF-4).
//
// Los nombres de los planes coinciden con el enum `nivel_acceso` del modelo User
// ('Básico' | 'Estándar' | 'Premium') y los módulos con `modulos_activos`.
// Los precios están en COP y son valores de ejemplo: ajústalos al negocio real.

export const MODULOS_ERP = [
  'Inventarios',
  'Compras',
  'Ventas Online',
  'Ventas en Sitio',
  'Produccion',
];

// El orden del objeto define el nivel: Básico (0) < Estándar (1) < Premium (2)
export const PLANES = {
  'Básico': {
    descripcion: 'Para negocios que están empezando a ordenar su operación.',
    precio_mensual: 89000,
    modulos: ['Inventarios', 'Compras'],
    soporte: 'Respuesta en 48 horas hábiles',
  },
  'Estándar': {
    descripcion: 'Para comercios que venden en tienda y en línea.',
    precio_mensual: 189000,
    modulos: ['Inventarios', 'Compras', 'Ventas en Sitio', 'Ventas Online'],
    soporte: 'Respuesta en 24 horas hábiles',
  },
  'Premium': {
    descripcion: 'Operación completa, incluida la producción.',
    precio_mensual: 349000,
    modulos: [...MODULOS_ERP],
    soporte: 'Respuesta en 4 horas hábiles',
  },
};

export const NOMBRES_PLANES = Object.keys(PLANES);

// Periodos de contratación en meses y su descuento
export const PERIODOS = {
  1: 0,
  6: 0.05,
  12: 0.15,
};

// Días previos al vencimiento en los que el cliente ya puede renovar su plan actual
export const VENTANA_RENOVACION_DIAS = 30;

const MS_DIA = 24 * 60 * 60 * 1000;

export const nivelDePlan = (plan) => NOMBRES_PLANES.indexOf(plan);

export const calcularPrecio = (plan, meses) =>
  Math.round(PLANES[plan].precio_mensual * meses * (1 - PERIODOS[meses]));

// Suma meses de calendario sin desbordar (31 de enero + 1 mes = 28/29 de febrero)
export const sumarMeses = (fecha, meses) => {
  const resultado = new Date(fecha);
  const dia = resultado.getDate();
  resultado.setMonth(resultado.getMonth() + meses);
  if (resultado.getDate() !== dia) resultado.setDate(0);
  return resultado;
};

// Acepta subdocumentos de Mongoose u objetos planos
const plano = (valor) => (valor?.toObject ? valor.toObject() : valor) ?? null;

/**
 * Estado calculado de la membresía a partir de lo guardado en la base de datos.
 * `estado` puede ser: 'Activa' | 'Suspendida' | 'Vencida' | 'Sin suscripción'.
 */
export const evaluarMembresia = (clienteInfo, ahora = new Date()) => {
  const info = plano(clienteInfo);
  const membresia = info?.membresia ?? {};
  const vencimiento = membresia.fecha_vencimiento
    ? new Date(membresia.fecha_vencimiento)
    : null;
  const guardado = membresia.estado ?? 'Activa'; // documentos anteriores a RF-4

  let estado;
  if (!vencimiento) estado = 'Sin suscripción';
  else if (guardado === 'Suspendida') estado = 'Suspendida';
  else if (vencimiento <= ahora) estado = 'Vencida';
  else estado = 'Activa';

  const vigente = estado === 'Activa';
  const diasRestantes = vigente
    ? Math.ceil((vencimiento - ahora) / MS_DIA)
    : 0;

  return {
    plan: vencimiento ? membresia.nivel_acceso ?? null : null,
    estado,
    vigente,
    estado_pago: membresia.estado_pago ?? null,
    fecha_vencimiento: vencimiento,
    dias_restantes: diasRestantes,
    // El mismo plan solo se puede volver a pagar si no está vigente o ya está por vencer
    puede_renovar: !vigente || diasRestantes <= VENTANA_RENOVACION_DIAS,
    modulos_activos: info?.modulos_activos ?? [],
  };
};

export const tipoDeOperacion = (planActual, planNuevo) => {
  if (!planActual) return 'Nueva suscripción';
  const diferencia = nivelDePlan(planNuevo) - nivelDePlan(planActual);
  if (diferencia === 0) return 'Renovación';
  return diferencia > 0 ? 'Mejora de plan' : 'Reducción de plan';
};

/**
 * Nueva fecha de vencimiento:
 *  - Renovar el mismo plan que sigue vigente suma el periodo al vencimiento actual
 *    (no se pierden los días que quedaban).
 *  - En cualquier otro caso el nuevo periodo empieza hoy. No se prorratea el tiempo
 *    restante del plan anterior.
 */
export const calcularNuevoVencimiento = (estado, planNuevo, meses, ahora = new Date()) => {
  const renuevaVigente = estado.vigente && estado.plan === planNuevo;
  const base = renuevaVigente ? estado.fecha_vencimiento : ahora;
  return sumarMeses(base, meses);
};

/**
 * Regla de la postcondición de RF-4: la membresía manda sobre los permisos
 * para crear tickets de soporte.
 */
export const evaluarPermisoTicket = (clienteInfo, modulo, ahora = new Date()) => {
  const estado = evaluarMembresia(clienteInfo, ahora);

  if (estado.estado === 'Sin suscripción') {
    return {
      ok: false,
      codigo: 'SIN_SUSCRIPCION',
      mensaje: 'Aún no tienes una suscripción. Activa un plan en "Mi suscripción" para crear tickets de soporte.',
    };
  }
  if (estado.estado === 'Suspendida') {
    return {
      ok: false,
      codigo: 'SUSCRIPCION_SUSPENDIDA',
      mensaje: 'Tu suscripción está suspendida. Regulariza tu plan en "Mi suscripción" para crear tickets de soporte.',
    };
  }
  if (estado.estado === 'Vencida') {
    return {
      ok: false,
      codigo: 'SUSCRIPCION_VENCIDA',
      mensaje: 'Tu suscripción está vencida. Renueva tu plan en "Mi suscripción" para crear tickets de soporte.',
    };
  }
  if (!estado.modulos_activos.includes(modulo)) {
    return {
      ok: false,
      codigo: 'MODULO_NO_INCLUIDO',
      mensaje: `Tu plan ${estado.plan} no incluye el módulo ${modulo}. Puedes mejorar tu plan en "Mi suscripción".`,
    };
  }
  return { ok: true };
};
