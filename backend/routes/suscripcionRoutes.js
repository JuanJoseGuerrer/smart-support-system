import express from 'express';
import { verificarToken } from '../middleware/authMiddleware.js';
import { verificarRol } from '../middleware/roleMiddleware.js';
import {
  obtenerMiSuscripcion,
  obtenerPlanes,
  cambiarPlan,
  asegurarClienteInfo,
} from '../controllers/suscripcionController.js';

const router = express.Router();

router.use(verificarToken, verificarRol('Cliente'), asegurarClienteInfo);

// @route   GET /api/suscripcion          Estado de la membresía y módulos habilitados
// @route   GET /api/suscripcion/planes   Planes disponibles para la tabla comparativa
// @route   POST /api/suscripcion/cambiar Cambiar de plan o renovar (pago simulado)
router.get('/', obtenerMiSuscripcion);
router.get('/planes', obtenerPlanes);
router.post('/cambiar', cambiarPlan);

export default router;
