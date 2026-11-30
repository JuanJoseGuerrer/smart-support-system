import Login from "./pages/Login";
import Home from "./pages/Home";
import PortalLayout from "./pages/portal/PortalLayout"
import { Routes, Route } from "react-router"; 
import ProtectedRoute from './routes/ProtectedRoute'
import Tickets from "./pages/portal/Tickets"
import PortalHome from "./pages/portal/PortalHome";
import VerificarCorreo from "./pages/VerificarCorreo";
import MiSuscripcion from "./pages/portal/MiSuscripcion";


export default function App() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="login" element={<Login />} />
      <Route
        path="verificar-correo/:token"
        element={<VerificarCorreo />}
      />

      <Route element={<ProtectedRoute />}>
        <Route path="portal" element={<PortalLayout />}>
          <Route index element={<PortalHome />} />
          <Route path="home" element={<PortalHome/>}/>
          <Route path="tickets" element={<Tickets />} />

          <Route element={<ProtectedRoute rolesPermitidos={["Cliente"]} />}>
            <Route path="suscripcion" element={<MiSuscripcion />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}