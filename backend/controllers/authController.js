import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// POST /api/auth/login
// Acceso: Público
export const iniciarSesion = async (req, res) => {
  try {
    const { correo_electronico, contrasena } = req.body;

    // Validar que se hayan enviado los datos
    if (
      typeof correo_electronico !== 'string' ||
      typeof contrasena !== 'string' ||
      !correo_electronico.trim() ||
      !contrasena
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Escribe tu correo electrónico y tu contraseña.'
      });
    }

    // Buscar al usuario por su correo
    const correo = correo_electronico.trim().toLowerCase();

    const usuario = await User.findOne({
      correo_electronico: correo
    });

    if (!usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas.'
      });
    }

    // Comprobar que la cuenta esté activa
    if (usuario.estado !== 'activo') {
      return res.status(403).json({
        ok: false,
        mensaje: 'Tu cuenta se encuentra inactiva o suspendida.'
      });
    }

    // Comparar la contraseña ingresada con el hash guardado
    const contrasenaValida = await bcrypt.compare(
      contrasena,
      usuario.contrasena
    );

    if (!contrasenaValida) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas.'
      });
    }

    // Verificar que exista la clave secreta para generar el token
    if (!process.env.JWT_SECRET) {
      console.error('Falta configurar JWT_SECRET en el archivo .env');

      return res.status(500).json({
        ok: false,
        mensaje: 'Error de configuración del servidor.'
      });
    }

    // Registrar la fecha y hora del último acceso
    await User.updateOne(
      { _id: usuario._id },
      { $set: { ultimo_acceso: new Date() } }
    );

    // Información que se incluirá en el token
    const payload = {
      uid: usuario._id.toString(),
      nombre: usuario.primer_nombre,
      roles: usuario.roles
    };

    // Generar token JWT con duración de 8 horas
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Responder sin enviar la contraseña ni su hash
    return res.status(200).json({
      ok: true,
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id: usuario._id,
        nombre: `${usuario.primer_nombre} ${usuario.primer_apellido}`,
        correo: usuario.correo_electronico,
        roles: usuario.roles,
        cliente_info: usuario.cliente_info
      }
    });

  } catch (error) {
    console.error('Error en iniciarSesion:', error);

    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno del servidor al iniciar sesión.'
    });
  }
};