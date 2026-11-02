
export const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {

    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Debes iniciar sesión.'
      });
    }

    const tienePermiso = req.usuario.roles.some(rol =>
      rolesPermitidos.includes(rol)
    );

    if (!tienePermiso) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tienes permisos para realizar esta acción.'
      });
    }

    next();
  };
};
