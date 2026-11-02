import { logout } from "./auth";

const API_URL = "http://localhost:5000/api";

/**
 * Realiza solicitudes al backend enviando automáticamente el JWT.
 */
export async function apiFetch(ruta, opciones = {}) {
  const token = localStorage.getItem("token");

  const headers = new Headers(opciones.headers || {});

  // Agregar el token para autenticar la solicitud.
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_URL}${ruta.startsWith("/") ? ruta : `/${ruta}`}`, {
      ...opciones,
      headers
    });

    // Si el token expiró o no es válido, cerrar la sesión.
    if (res.status === 401) {
      logout();
      window.location.assign("/login");
    }

    return res;

 } catch (error) {
  throw new Error(
    "No hay conexión con el servidor. Inténtalo de nuevo.",
    { cause: error }
  );
}
}