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
