import crypto from 'crypto';

// Pasarela de pago SIMULADA para RF-4. No se conecta a ningún proveedor real.
//
// Tarjetas de prueba (el resultado depende de los últimos 4 dígitos):
//   ...0000  -> rechazada: fondos insuficientes
//   ...1111  -> rechazada: tarjeta bloqueada por el banco emisor
//   cualquier otra -> aprobada
// PSE siempre se aprueba.

export const METODOS_PAGO = ['Tarjeta de crédito', 'Tarjeta débito', 'PSE'];

const esTarjeta = (metodo) => metodo !== 'PSE';

const RECHAZOS = {
  '0000': 'Fondos insuficientes.',
  '1111': 'La tarjeta fue bloqueada por el banco emisor.',
};

export const normalizarTarjeta = (numero) =>
  typeof numero === 'string' ? numero.replace(/[\s-]/g, '') : '';

export const requiereTarjeta = esTarjeta;

export const tarjetaValida = (numero) => /^\d{16}$/.test(normalizarTarjeta(numero));

/**
 * Devuelve { aprobado, motivo, referencia, ultimos4 }.
 * El número de tarjeta solo se usa aquí: nunca se guarda ni se registra en logs.
 */
export const simularPago = ({ metodo, numero_tarjeta }) => {
  const referencia = `SIM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  if (!esTarjeta(metodo)) {
    return { aprobado: true, motivo: null, referencia, ultimos4: null };
  }

  const ultimos4 = normalizarTarjeta(numero_tarjeta).slice(-4);
  const motivo = RECHAZOS[ultimos4] ?? null;

  return { aprobado: !motivo, motivo, referencia, ultimos4 };
};
