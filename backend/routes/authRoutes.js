import express from 'express';
import { iniciarSesion } from '../controllers/authController.js'; 

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Registrar un nuevo usuario 
// @access  Public / Private (según si el Admin registra o es registro directo)
// router.post('/register', registrarUsuario);

// @route   POST /api/auth/login
// @desc    Inicio de sesión del usuario // @access  Public
router.post('/login', iniciarSesion);

export default router;
