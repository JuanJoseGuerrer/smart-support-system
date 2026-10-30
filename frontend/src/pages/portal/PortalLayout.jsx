import { useCallback, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import Sidebar from "../../components/portal/Sidebar";
import Topbar from "../../components/portal/Topbar";
import { useAuth } from "../../context/AuthContext";

export default function DashboardLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  
  const [menuAbierto, setMenuAbierto] = useState(false);
  const cerrarMenu = useCallback(() => setMenuAbierto(false), []);


  const currentUser = {
    name: usuario?.nombre,
    email: usuario?.correo,
  };

  const handleLogout = () => {
    cerrarSesion();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-mist">
      <Topbar
        currentUser={currentUser}
        menuOpen={menuAbierto}
        onToggleMenu={() => setMenuAbierto((abierto) => !abierto)}
      />

      <Sidebar
        userRole={usuario?.roles}
        currentUser={currentUser}
        onLogout={handleLogout}
        mobileOpen={menuAbierto}
        onMobileClose={cerrarMenu}
      />

      {/* Zona central: aquí React Router pinta la página de la sección activa */}
      <main className="pt-16 md:pl-20">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

