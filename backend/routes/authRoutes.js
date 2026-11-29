import express from 'express';
import {
  iniciarSesion,
  registrarUsuario,
  verificarCorreo,
  reenviarVerificacion
} from '../controllers/authController.js'; 
import { verificarToken } from '../middleware/authMiddleware.js';
import { verificarRol } from '../middleware/roleMiddleware.js';

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Registrar un nuevo usuario 
// @access  Public / Private (según si el Admin registra o es registro directo)
// router.post('/register', registrarUsuario);

// @route   POST /api/auth/login
// @desc    Inicio de sesión del usuario // @access  Public
router.post('/login', iniciarSesion);

router.post(
  '/register',
  verificarToken,
  verificarRol('Administrador'),
  registrarUsuario
);

router.post(
  '/reenviar-verificacion',
  verificarToken,
  verificarRol('Administrador'),
  reenviarVerificacion
);

// Ruta de prueba: verificar que el usuario tenga un token válido
router.get('/perfil', verificarToken, (req, res) => {
  return res.status(200).json({
    ok: true,
    mensaje: 'Acceso autorizado.',
    usuario: {
      id: req.usuario._id,
      nombre: req.usuario.primer_nombre,
      correo: req.usuario.correo_electronico,
      roles: req.usuario.roles
    }
  });
});

// Ruta de prueba: verificar que el usuario sea administrador
router.get(
  '/admin-test',
  verificarToken,
  verificarRol('Administrador'),
  (req, res) => {
    return res.status(200).json({
      ok: true,
      mensaje: 'Acceso permitido para administradores.'
    });
  }
);

router.get('/verificar-correo/:token', verificarCorreo);

export default router;
