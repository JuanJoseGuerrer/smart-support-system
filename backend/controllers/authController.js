import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import transporter from '../config/email.js';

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
      roles
    } = req.body;

    // Validar los campos obligatorios
    if (
      !primer_nombre ||
      !primer_apellido ||
      !correo_electronico ||
      !documento ||
      !telefono ||
      !contrasena ||
      !Array.isArray(roles) ||
      roles.length === 0
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Completa todos los campos obligatorios."
      });
    }

    // Validar que los roles sean permitidos
    const rolesPermitidos = [
      "Agente de Soporte",
      "Cliente",
      "Administrador",
      "Auditor"
    ];

    const rolesValidos = roles.every(rol =>
      rolesPermitidos.includes(rol)
    );

    if (!rolesValidos) {
      return res.status(400).json({
        ok: false,
        mensaje: "Uno o más roles no son válidos."
      });
    }

    // Evitar roles repetidos
    const rolesUnicos = [...new Set(roles)];

    
    // Validar seguridad de la contraseña
    const patronContrasena =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

    if (
      typeof contrasena !== "string" ||
      !patronContrasena.test(contrasena)
    ) {
      return res.status(400).json({
        ok: false,
        mensaje:
          "La contraseña debe tener mínimo 8 caracteres, incluyendo una mayúscula, una minúscula, un número y un símbolo especial."
        });
      }


    // Normalizar el correo
    const correo = correo_electronico.trim().toLowerCase();

    // Verificar si el correo o documento ya existen
    const usuarioExistente = await User.findOne({
      $or: [
        { correo_electronico: correo },
        { documento: documento.trim() }
      ]
    });

    if (usuarioExistente) {
      return res.status(409).json({
        ok: false,
        mensaje: "Ya existe un usuario con ese correo o documento."
      });
    }

    // Encriptar la contraseña
    const contrasenaEncriptada = await bcrypt.hash(
      contrasena,
      10
    );

    const tokenVerificacion = crypto.randomBytes(32).toString('hex');

    const tokenVerificacionExpira = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    // Crear el usuario
    const nuevoUsuario = await User.create({
      primer_nombre: primer_nombre.trim(),
      segundo_nombre: segundo_nombre?.trim() || undefined,
      primer_apellido: primer_apellido.trim(),
      segundo_apellido: segundo_apellido?.trim() || undefined,
      correo_electronico: correo,
      documento: documento.trim(),
      telefono: telefono.trim(),
      contrasena: contrasenaEncriptada,
      roles: rolesUnicos,
      estado: "pendiente",
      tokenVerificacion,
      tokenVerificacionExpira,
      cliente_info: rolesUnicos.includes("Cliente")
        ? {}
        : null
    });


    const enlaceVerificacion = `${process.env.FRONTEND_URL}/verificar-correo/${tokenVerificacion}`;

    console.log("Intentando enviar correo a:", nuevoUsuario.correo_electronico);
    await transporter.sendMail({
      from: `"Smart Support System" <${process.env.MAIL_USER}>`,
      to: nuevoUsuario.correo_electronico,
      subject: 'Verifica tu correo electrónico',
      html: `
        <h2>Bienvenido a Smart Support System</h2>
        <p>Para activar tu cuenta, haz clic en el siguiente enlace:</p>
        <a href="${enlaceVerificacion}">
          Verificar mi correo
        </a>
        <p>Este enlace expirará en 24 horas.</p>
      `
    });
    console.log("Correo enviado correctamente.");


    // Responder sin enviar la contraseña
    return res.status(201).json({
      ok: true,
      mensaje: "Usuario registrado. Debe verificar su correo electrónico para activar la cuenta.",
      usuario: {
        id: nuevoUsuario._id,
        nombre: `${nuevoUsuario.primer_nombre} ${nuevoUsuario.primer_apellido}`,
        correo: nuevoUsuario.correo_electronico,
        roles: nuevoUsuario.roles,
        estado: nuevoUsuario.estado
      }
    });

  } catch (error) {
    console.error("Error al registrar usuario:", error);

    // Error por correo o documento duplicado
    if (error.code === 11000) {
      return res.status(409).json({
        ok: false,
        mensaje: "El correo o documento ya está registrado."
      });
    }

    // Errores de validación del modelo
    if (error.name === "ValidationError") {
      const mensajes = Object.values(error.errors)
        .map(error => error.message);

      return res.status(400).json({
        ok: false,
        mensaje: "Hay datos que no cumplen las validaciones.",
        errores: mensajes
      });
    }

    return res.status(500).json({
      ok: false,
      mensaje: "Error interno al registrar el usuario."
    });
  }
};


export const verificarCorreo = async (req, res) => {
  try {
    const { token } = req.params;

    const usuario = await User.findOne({
      tokenVerificacion: token,
      tokenVerificacionExpira: { $gt: new Date() }
    });

    if (!usuario) {
      return res.status(400).json({
        mensaje: "El enlace de verificación es inválido o ha expirado."
      });
    }

    usuario.estado = "activo";
    usuario.tokenVerificacion = null;
    usuario.tokenVerificacionExpira = null;

    await usuario.save();

    return res.status(200).json({
      mensaje: "Correo verificado correctamente. Ya puedes iniciar sesión."
    });

  } catch (error) {
    console.error("Error al verificar correo:", error);

    return res.status(500).json({
      mensaje: "Error interno al verificar el correo."
    });
  }
};


export const reenviarVerificacion = async (req, res) => {
  try {
    const { correo_electronico } = req.body;

    // Validar que se haya enviado el correo
    if (
      typeof correo_electronico !== "string" ||
      !correo_electronico.trim()
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Debes proporcionar un correo electrónico."
      });
    }

    const correo = correo_electronico.trim().toLowerCase();

    // Buscar una cuenta pendiente cuyo enlace haya expirado
    const usuario = await User.findOne({
      correo_electronico: correo,
      estado: "pendiente",
      tokenVerificacionExpira: { $lte: new Date() }
    });

    if (!usuario) {
      return res.status(404).json({
        ok: false,
        mensaje: "No se encontró una cuenta pendiente con un enlace expirado."
      });
    }

    // Generar un nuevo token con duración de 24 horas
    const nuevoToken = crypto.randomBytes(32).toString("hex");

    usuario.tokenVerificacion = nuevoToken;
    usuario.tokenVerificacionExpira = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    await usuario.save();

    // Construir el nuevo enlace
    const enlaceVerificacion =
      `${process.env.FRONTEND_URL}/verificar-correo/${nuevoToken}`;

    // Enviar el nuevo correo
    await transporter.sendMail({
      from: `"Smart Support System" <${process.env.MAIL_USER}>`,
      to: usuario.correo_electronico,
      subject: "Nuevo enlace de verificación",
      html: `
        <h2>Verificación de correo electrónico</h2>
        <p>Tu enlace anterior ha expirado.</p>
        <p>Haz clic en el siguiente enlace para verificar tu cuenta:</p>
        <a href="${enlaceVerificacion}">
          Verificar mi correo
        </a>
        <p>Este enlace expirará en 24 horas.</p>
      `
    });

    return res.status(200).json({
      ok: true,
      mensaje: "Se ha enviado un nuevo enlace de verificación."
    });

  } catch (error) {
    console.error("Error al reenviar verificación:", error);

    return res.status(500).json({
      ok: false,
      mensaje: "Error interno al reenviar el correo de verificación."
    });
  }
};


