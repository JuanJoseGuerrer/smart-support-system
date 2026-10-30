import User from '../models/User.js'; 
// import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

/**
 * @desc    Registrar un nuevo usuario (Administrador o Cliente)
 * @route   POST /api/auth/register
 * @access  Private/Admin
export const registrarUsuario = async (req, res) => {
  try {
    const {
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      correo_electronico,
      documento,
      telefono,
      contrasena,
      roles,
      cliente_info
    } = req.body;

    const usuarioExistente = await User.findOne({
      $or: [{ correo_electronico }, { documento }]
    });

    if (usuarioExistente) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El correo electrónico o el número de documento ya se encuentra registrado.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const contrasenaEncriptada = await bcrypt.hash(contrasena, salt);

    const nuevoUsuario = new User({
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      correo_electronico,
      documento,
      telefono,
      contrasena: contrasenaEncriptada,
      roles: roles || ['Cliente'],
      cliente_info: roles?.includes('Cliente') ? cliente_info : null
    });

    await nuevoUsuario.save();

    return res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado exitosamente',
      usuario: {
        id: nuevoUsuario._id,
        nombre: `${nuevoUsuario.primer_nombre} ${nuevoUsuario.primer_apellido}`,
        correo: nuevoUsuario.correo_electronico,
        roles: nuevoUsuario.roles
      }
    });

  } catch (error) {
    console.error('Error en registrarUsuario:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno del servidor al registrar el usuario',
      error: error.message
    });
  }
};

 * @desc    Iniciar sesión de usuario
 * @route   POST /api/auth/login
 * @access  Public
 */
export const iniciarSesion = async (req, res) => {
  try {
    const { correo_electronico, contrasena } = req.body;
    
    console.log("--> Datos recibidos en req.body:", req.body);

    if (typeof correo_electronico !== 'string' || typeof contrasena !== 'string') {
      return res.status(400).json({
        ok: false,
        mensaje: 'Escribe tu correo electrónico y tu contraseña.'
      });
    }

    const usuario = await User.findOne({ correo_electronico });
    if (!usuario) {
      console.log("--> FALLO 401: Usuario no encontrado con el correo:", correo_electronico);
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas. Verifique el correo'
      });
    }

    if (usuario.estado !== 'activo') {
      return res.status(403).json({
        ok: false,
        mensaje: 'Su cuenta se encuentra inactiva o suspendida. Contacte al administrador.'
      });
    }

    // Validación mediante bcrypt.compare para contraseñas encriptadas
    const contrasenaValida = contrasena === usuario.contrasena;
    console.log("Contraseña válida", contrasenaValida);
    if (!contrasenaValida) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas. Verifique la contraseña.'
      });
    }

    const payload = {
      uid: usuario._id,
      nombre: usuario.primer_nombre,
      roles: usuario.roles,
      modulos_activos: usuario.cliente_info ? usuario.cliente_info.modulos_activos : []
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    console.log('LOGIN EXITOSO');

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

    

    console.log('EXITOOOOO AL INGRESAR');

  } catch (error) {
    console.error('Error en iniciarSesion:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno del servidor al iniciar sesión',
      error: error.message
    });
  }
};
