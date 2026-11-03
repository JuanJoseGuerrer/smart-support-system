
import express from 'express';
import { verificarToken } from '../middleware/authMiddleware.js';

import {
  obtenerMisTickets,
  obtenerTicketPorId,
  crearTicket,
  agregarComentario,
  cancelarTicket
} from '../controllers/ticketController.js';

const router = express.Router();

router.use(verificarToken);

router.get('/mis-tickets', obtenerMisTickets);
router.post('/', crearTicket);
router.get('/:id', obtenerTicketPorId);
router.post('/:id/comentarios', agregarComentario);
router.patch('/:id/cancelar', cancelarTicket);

export default router;
