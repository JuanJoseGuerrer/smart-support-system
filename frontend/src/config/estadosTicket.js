// Lista ÚNICA de estados de un ticket (propuesta: unifica los nombres del documento de requisitos).
// El modelo Ticket del backend debe usar exactamente estos textos en su enum.
export const ESTADOS = {
  PENDIENTE: "Pendiente",
  EN_PROCESO: "En Proceso",
  EN_ESPERA_CLIENTE: "En Espera del Cliente",
  RESUELTO: "Resuelto",
  CERRADO: "Cerrado",
  CERRADO_INACTIVIDAD: "Cerrado por Inactividad",
  CANCELADO: "Cancelado por el Cliente",
  REABIERTO: "Reabierto - En Proceso",
};

// "En curso" = alguien todavía está trabajando en el ticket o esperando respuesta.
const EN_CURSO = [
  ESTADOS.PENDIENTE,
  ESTADOS.EN_PROCESO,
  ESTADOS.EN_ESPERA_CLIENTE,
  ESTADOS.REABIERTO,
];

export const esEnCurso = (estado) => EN_CURSO.includes(estado);
