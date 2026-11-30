import { Routes, Route, Navigate } from "react-router";
import { useAuth } from "./context/AuthContext";
import { ROLES, obtenerRutaPorRol } from "./config/sidebarMenu";
import ProtectedRoute from "./routes/ProtectedRoute";
import PortalLayout from "./pages/portal/PortalLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import VerificarCorreo from "./pages/VerificarCorreo";
import MiSuscripcion from "./pages/portal/MiSuscripcion";
import PortalHome from "./pages/portal/PortalHome";
import Tickets from "./pages/portal/Tickets";
import PortalAgente from "./pages/portal/PortalAgente";
import PortalAdmin from "./pages/portal/PortalAdmin";
import PortalAuditoria from "./pages/portal/PortalAuditoria";
import PortalAsignacion from "./pages/portal/PortalAsignacion";
import PortalUsuarios from "./pages/portal/PortalUsuarios";
import PortalAnalitica from "./pages/portal/PortalAnalitica";
import PortalSeguridad from "./pages/portal/PortalSeguridad";

function RedireccionPortal() {
  const { usuario } = useAuth();
  return <Navigate to={obtenerRutaPorRol(usuario?.roles)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="login" element={<Login />} />
      <Route path="verificar-correo/:token" element={<VerificarCorreo />} />

      <Route element={<ProtectedRoute />}>
        <Route path="portal" element={<PortalLayout />}>
          <Route index element={<RedireccionPortal />} />

          <Route element={<ProtectedRoute rolesPermitidos={[ROLES.CLIENTE]} />}>
            <Route path="home" element={<PortalHome />} />
            <Route path="tickets" element={<Tickets />} />
            <Route path="suscripcion" element={<MiSuscripcion />} />
          </Route>

          <Route element={<ProtectedRoute rolesPermitidos={[ROLES.AGENTE]} />}>
            <Route path="agente" element={<PortalAgente />} />
          </Route>

          <Route element={<ProtectedRoute rolesPermitidos={[ROLES.ADMINISTRADOR]} />}>
            <Route path="admin" element={<PortalAdmin />} />
            <Route path="admin/usuarios" element={<PortalUsuarios />} />
            <Route path="admin/asignacion" element={<PortalAsignacion />} />
            <Route path="admin/analitica" element={<PortalAnalitica />} />
            <Route path="admin/seguridad" element={<PortalSeguridad />} />
          </Route>

          <Route element={<ProtectedRoute rolesPermitidos={[ROLES.AUDITOR]} />}>
            <Route path="auditoria" element={<PortalAuditoria />} />
          </Route>

          <Route path="*" element={<RedireccionPortal />} />
        </Route>
      </Route>
    </Routes>
  );
}
