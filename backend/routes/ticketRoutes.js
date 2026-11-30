
import express from 'express';
import { verificarToken } from '../middleware/authMiddleware.js';
import {
    contarTicketsPorEstado, 
    contarTicketsPorPrioridad, 
    contarTicketsPorModulo, 
    obtenerTicketsRecientes, 
    contarTicketsPorMes,
    contarComentariosPorTicket,
    obtenerResumenTicketsActivos,
    obtenerTicketsConCliente
} from '../controllers/statisticsController.js';

import {
  obtenerMisTickets,
  obtenerTicketPorId,
  crearTicket,
  agregarComentario,
  cancelarTicket
} from '../controllers/ticketController.js';

const router = express.Router();

router.use(verificarToken);


router.get('/mis-tickets', verificarToken, obtenerMisTickets);
router.get('/estadisticas/por-estado', contarTicketsPorEstado);
router.get('/estadisticas/por-prioridad', contarTicketsPorPrioridad);
router.get('/estadisticas/por-modulo', contarTicketsPorModulo);
router.get('/estadisticas/recientes', obtenerTicketsRecientes);
router.get('/estadisticas/por-mes', contarTicketsPorMes);
router.get('/estadisticas/comentarios', contarComentariosPorTicket);
router.get('/estadisticas/activos', obtenerResumenTicketsActivos);
router.get('/estadisticas/con-clientes', obtenerTicketsConCliente);
router.post('/', crearTicket);
router.get('/:id', obtenerTicketPorId);
router.post('/:id/comentarios', agregarComentario);
router.patch('/:id/cancelar', cancelarTicket);

export default router;
