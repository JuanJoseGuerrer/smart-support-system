import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import { obtenerRutaPorRol, tieneRol } from "../config/sidebarMenu";

export default function ProtectedRoute({ rolesPermitidos }) {
  const { usuario, estaAutenticado } = useAuth();
  const location = useLocation();

  if (!estaAutenticado) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (rolesPermitidos && !tieneRol(usuario?.roles, rolesPermitidos)) {
    return <Navigate to={obtenerRutaPorRol(usuario?.roles)} replace />;
  }

  return <Outlet />;
}
