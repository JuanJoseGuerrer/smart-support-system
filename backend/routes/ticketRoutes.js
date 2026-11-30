import express from 'express';
import { verificarToken } from '../middleware/authMiddleware.js';
import { verificarRol } from '../middleware/roleMiddleware.js';
import {
  contarTicketsPorEstado,
  contarTicketsPorPrioridad,
  contarTicketsPorModulo,
  obtenerTicketsRecientes,
  contarTicketsPorMes,
  contarComentariosPorTicket,
  obtenerResumenTicketsActivos,
  obtenerTicketsConCliente,
  obtenerTiemposResolucion,
  obtenerCargaLaboralAgentes,
} from '../controllers/statisticsController.js';
import {
  obtenerMisTickets,
  obtenerTicketPorId,
  crearTicket,
  agregarComentario,
  cancelarTicket,
  reabrirTicket,
  cerrarTicketCliente,
  obtenerTicketsGestion,
  obtenerTicketDetalle,
  asignarTicket,
  cambiarEstadoTicket,
  responderComoAgente,
} from '../controllers/ticketController.js';

const ROLES_SOPORTE = ['Agente de Soporte', 'Administrador', 'Admin'];
const router = express.Router();

router.use(verificarToken);

// Rutas específicas (deben ir antes de /:id)
router.get('/mis-tickets', obtenerMisTickets);
router.get('/cola', verificarRol(...ROLES_SOPORTE), obtenerTicketsGestion);
router.get('/estadisticas/por-estado', contarTicketsPorEstado);
router.get('/estadisticas/por-prioridad', contarTicketsPorPrioridad);
router.get(
  '/estadisticas/por-modulo',
  verificarRol('Administrador', 'Admin'),
  contarTicketsPorModulo
);
router.get('/estadisticas/recientes', obtenerTicketsRecientes);
router.get('/estadisticas/por-mes', contarTicketsPorMes);
router.get('/estadisticas/comentarios', contarComentariosPorTicket);
router.get('/estadisticas/activos', obtenerResumenTicketsActivos);
router.get('/estadisticas/con-clientes', obtenerTicketsConCliente);
router.get(
  '/estadisticas/tiempos-resolucion',
  verificarRol('Administrador', 'Admin'),
  obtenerTiemposResolucion
);

router.get(
  '/estadisticas/carga-laboral',
  verificarRol('Administrador', 'Admin'),
  obtenerCargaLaboralAgentes
);

// Creación y rutas por :id
router.post('/', crearTicket);
router.get('/:id', obtenerTicketPorId);
router.get('/:id/detalle', obtenerTicketDetalle);
router.post('/:id/comentarios', agregarComentario);
router.patch('/:id/cancelar', cancelarTicket);
router.patch('/:id/reabrir', reabrirTicket);
router.patch('/:id/cerrar', cerrarTicketCliente);
router.patch('/:id/asignar', verificarRol(...ROLES_SOPORTE), asignarTicket);
router.patch('/:id/estado', verificarRol(...ROLES_SOPORTE), cambiarEstadoTicket);
router.post('/:id/respuesta-agente', verificarRol(...ROLES_SOPORTE), responderComoAgente);

export default router;
