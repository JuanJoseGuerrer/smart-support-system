
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verificar que el usuario tenga un token válido
export const verificarToken = async (req, res, next) => {
  try {
    // Obtener el token del encabezado Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autorizado. Debes iniciar sesión.'
      });
    }

    const token = authHeader.split(' ')[1];

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET no está configurado.');

      return res.status(500).json({
        ok: false,
        mensaje: 'Error de configuración del servidor.'
      });
    }

    // Verificar la validez del token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Comprobar que el usuario todavía exista
    const usuario = await User.findById(decoded.uid)
      .select('-contrasena');

    if (!usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'El usuario ya no existe.'
      });
    }

    // Comprobar que la cuenta siga activa
    if (usuario.estado !== 'activo') {
      return res.status(403).json({
        ok: false,
        mensaje: 'Tu cuenta no está activa.'
      });
    }

    // Guardar los datos del usuario para usarlos en otras rutas
    req.usuario = usuario;

    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        ok: false,
        mensaje: 'Tu sesión ha expirado. Inicia sesión nuevamente.'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        ok: false,
        mensaje: 'Token inválido.'
      });
    }

    console.error('Error al verificar token:', error);

    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno al verificar la autenticación.'
    });
  }
};
