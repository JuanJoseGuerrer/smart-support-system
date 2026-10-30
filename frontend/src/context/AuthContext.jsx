import { createContext, useContext, useState } from "react";
import { getSesionGuardada, logout as borrarSesion } from "../services/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Se lee la sesión guardada UNA sola vez, al arrancar la app.
  // Pasar una función a useState hace que solo se ejecute en el primer render.
  const [sesion, setSesion] = useState(() => getSesionGuardada());

  // Lo llama el Login cuando el servidor respondió bien.
  const iniciarSesion = ({ token, usuario }) => setSesion({ token, usuario });

  const cerrarSesion = () => {
    borrarSesion(); // limpia el navegador
    setSesion(null); // limpia el estado de React
  };

  const value = {
    usuario: sesion?.usuario ?? null, // { id, nombre, correo, roles, cliente_info }
    estaAutenticado: Boolean(sesion),
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
