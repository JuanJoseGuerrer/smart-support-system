import Ticket from '../models/Ticket.js';
import TrazabilidadTicket from '../models/TrazabilidadTicket.js';

//tickets por estado

export const contarTicketsPorEstado = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          cliente_id: req.usuario._id
        }
      },
      {
        $group: {
          _id: "$estado",
          cantidad: { $sum: 1 }
        }
      },
      {
        $sort: {
          cantidad: -1
        }
      }
    ]);

    res.json(resultado);

  } catch (error) {
    console.error("Error al contar tickets por estado:", error);
    res.status(500).json({
      message: "Error al obtener los tickets por estado"
    });
  }
};

//tickets por prioridad

export const contarTicketsPorPrioridad = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          cliente_id: req.usuario._id
        }
      },
      {
        $group: {
          _id: "$prioridad",
          cantidad: { $sum: 1 }
        }
      },
      {
        $sort: {
          cantidad: -1
        }
      }
    ]);

    res.json(resultado);

  } catch (error) {
    console.error("Error al contar tickets por prioridad:", error);
    res.status(500).json({
      message: "Error al obtener los tickets por prioridad"
    });
  }
};


// Cantidad de tickets por módulo (estadística general del sistema)
export const contarTicketsPorModulo = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $group: {
          _id: "$modulo_afectado",
          cantidad: { $sum: 1 }
        }
      },
      {
        $sort: {
          cantidad: -1
        }
      }
    ]);

    return res.json(resultado);

  } catch (error) {
    console.error("Error al contar tickets por módulo:", error);
    return res.status(500).json({
      message: "Error al obtener los tickets por módulo"
    });
  }
};

//Obtener los últimos tickets con información resumida
export const obtenerTicketsRecientes = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          cliente_id: req.usuario._id
        }
      },
      {
        $sort: {
          fecha_creacion: 1
        }
      },
      {
        $project: {
          _id: 0,
          numero: "$numero_ticket",
          asunto: 1,
          modulo: "$modulo_afectado",
          prioridad: 1,
          estado: 1,
          fecha: "$fecha_creacion"
        }
      },
      {
        $limit: 5
      }
    ]);

    res.json(resultado);

  } catch (error) {
    console.error("Error al obtener tickets recientes:", error);
    res.status(500).json({
      message: "Error al obtener los tickets recientes"
    });
  }
};

//Cantidad de tickets creados por mes
export const contarTicketsPorMes = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          cliente_id: req.usuario._id
        }
      },
      {
        $group: {
          _id: {
            anio: { $year: "$fecha_creacion" },
            mes: { $month: "$fecha_creacion" }
          },
          cantidad: { $sum: 1 }
        }
      },
      {
        $sort: {
          "_id.anio": 1,
          "_id.mes": 1
        }
      },
      {
        $project: {
          _id: 0,
          anio: "$_id.anio",
          mes: "$_id.mes",
          cantidad: 1
        }
      }
    ]);

    res.json(resultado);

  } catch (error) {
    console.error("Error al contar tickets por mes:", error);
    res.status(500).json({
      message: "Error al obtener los tickets por mes"
    });
  }
};

//Cantidad de comentarios por ticket

export const contarComentariosPorTicket = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          cliente_id: req.usuario._id
        }
      },
      {
        $project: {
          numero_ticket: 1,
          asunto: 1,
          cantidad_comentarios: {
            $size: "$comentarios"
          }
        }
      },
      {
        $sort: {
          cantidad_comentarios: -1
        }
      }
    ]);

    res.json(resultado);

  } catch (error) {
    console.error("Error al contar comentarios:", error);
    res.status(500).json({
      message: "Error al obtener la cantidad de comentarios"
    });
  }
};

//Resumen de tickets activos
export const obtenerResumenTicketsActivos = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          cliente_id: req.usuario._id,
          estado: {
            $in: [
              "Pendiente",
              "Reabierto",
              "En Proceso",
              "En Espera del Cliente"
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          total_activos: { $sum: 1 },
          pendientes: {
            $sum: {
              $cond: [
                { $eq: ["$estado", "Pendiente"] },
                1,
                0
              ]
            }
          },
          reabiertos: {
            $sum: {
              $cond: [
                { $eq: ["$estado", "Reabierto"] },
                1,
                0
              ]
            }
          },
          en_proceso: {
            $sum: {
              $cond: [
                { $eq: ["$estado", "En Proceso"] },
                1,
                0
              ]
            }
          },
          en_espera: {
            $sum: {
              $cond: [
                { $eq: ["$estado", "En Espera del Cliente"] },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          total_activos: 1,
          pendientes: 1,
          reabiertos: 1,
          en_proceso: 1,
          en_espera: 1
        }
      }
    ]);

    res.json(resultado);

  } catch (error) {
    console.error("Error al obtener resumen de tickets activos:", error);
    res.status(500).json({
      message: "Error al obtener el resumen de tickets activos"
    });
  }
};

//Consultar tickets junto con información del cliente

export const obtenerTicketsConCliente = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          cliente_id: req.usuario._id
        }
      },
      {
        $lookup: {
          from: "usuarios",
          localField: "cliente_id",
          foreignField: "_id",
          as: "cliente"
        }
      },
      {
        $unwind: "$cliente"
      },
      {
        $project: {
          _id: 0,
          numero_ticket: 1,
          asunto: 1,
          modulo_afectado: 1,
          prioridad: 1,
          estado: 1,
          cliente_id: 1,
          nombre_cliente: "$cliente.primer_nombre"
        }
      },
      {
        $sort: {
          numero_ticket: -1
        }
      }
    ]);

    res.json(resultado);

  } catch (error) {
    console.error("Error al consultar tickets con cliente:", error);
    res.status(500).json({
      message: "Error al obtener los tickets con información del cliente"
    });
  }
};

// Tiempo de resolución de los tickets
export const obtenerTiemposResolucion = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $lookup: {
          from: "trazabilidad_ticket",
          localField: "_id",
          foreignField: "ticket_id",
          as: "trazabilidad"
        }
      },
      {
        $unwind: "$trazabilidad"
      },
      {
        $project: {
          numero_ticket: 1,
          asunto: 1,
          fecha_creacion: 1,
          eventos_resolucion: {
            $filter: {
              input: "$trazabilidad.historial_eventos",
              as: "evento",
              cond: {
                $eq: ["$$evento.estado_nuevo", "Resuelto"]
              }
            }
          }
        }
      },
      {
        $match: {
          "eventos_resolucion.0": { $exists: true }
        }
      },
      {
        $project: {
          numero_ticket: 1,
          asunto: 1,
          fecha_resolucion: {
            $arrayElemAt: ["$eventos_resolucion.fecha", 0]
          },
          tiempo_resolucion_min: {
            $divide: [
              {
                $subtract: [
                  { $arrayElemAt: ["$eventos_resolucion.fecha", 0] },
                  "$fecha_creacion"
                ]
              },
              60000
            ]
          }
        }
      },
      {
        $sort: {
          fecha_resolucion: -1
        }
      }
    ]);

    return res.json(resultado);

  } catch (error) {
    console.error("Error al obtener tiempos de resolución:", error);
    return res.status(500).json({
      message: "Error al obtener los tiempos de resolución"
    });
  }
};

// Cantidad de tickets asignados a cada agente
export const obtenerCargaLaboralAgentes = async (req, res) => {
  try {
    const resultado = await Ticket.aggregate([
      {
        $match: {
          agente_id: { $ne: null, $exists: true }
        }
      },
      {
        $group: {
          _id: "$agente_id",
          agente_nombre: { $first: "$agente_nombre" },
          total_tickets: { $sum: 1 }
        }
      },
      {
        $sort: {
          total_tickets: -1
        }
      }
    ]);

    return res.json(resultado);

  } catch (error) {
    console.error("Error al obtener la carga laboral:", error);
    return res.status(500).json({
      message: "Error al obtener la carga laboral de los agentes"
    });
  }
};