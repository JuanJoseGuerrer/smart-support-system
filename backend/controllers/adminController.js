
import User from "../models/User.js";

// GET /api/admin/usuarios
// Consultar usuarios registrados
export const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await User.find()
      .select(
        "primer_nombre segundo_nombre primer_apellido segundo_apellido correo_electronico documento telefono roles estado ultimo_acceso createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      ok: true,
      mensaje: "Usuarios consultados correctamente.",
      usuarios
    });

  } catch (error) {
    console.error("Error al consultar usuarios:", error);

    return res.status(500).json({
      ok: false,
      mensaje: "Error interno al consultar los usuarios."
    });
  }
};
