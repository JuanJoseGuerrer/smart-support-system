// const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";
// const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const API_URL = "http://localhost:5000/api";
const USE_MOCK = false;

const CLAVE_TOKEN = "token";
const CLAVE_USUARIO = "usuario";

/** Guarda la sesión en el navegador para que sobreviva a recargar la página (F5). */
function guardarSesion({ token, usuario }) {
  localStorage.setItem(CLAVE_TOKEN, token);
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

/** Lee la sesión guardada. Devuelve { token, usuario } o null si no hay una válida. */
export function getSesionGuardada() {
  try {
    const token = localStorage.getItem(CLAVE_TOKEN);
    const usuario = JSON.parse(localStorage.getItem(CLAVE_USUARIO));
    if (!token || !usuario || !Array.isArray(usuario.roles)) return null;
    return { token, usuario };
  } catch {
    return null;
  }
}

/** Borra la sesión del navegador. */
export function logout() {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);
}

/**
 * Inicia sesión con correo electrónico y contraseña.
 * Espera del backend:
 * { token, usuario: { id, nombre, correo, roles: ["Cliente" | "Agente de Soporte" | "Administrador" | "Auditor"], cliente_info } }
 */
export async function login({ correo_electronico, contrasena }) {

  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 800));
    if (contrasena === "error") throw new Error("Correo electrónico o contraseña incorrectos.");
    const data = {
      token: "token-de-prueba",
      usuario: { id: "1", nombre: "Laura Rojas", correo: "laura@empresa.com", roles: ["Cliente"], cliente_info: null },
    };
    guardarSesion(data);
    return data;
  }

  let res;
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo_electronico, contrasena }),
    });
  } catch {
    throw new Error("No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.mensaje ?? "No pudimos iniciar sesión. Inténtalo de nuevo.");
  }
  if (!data.token || !data.usuario) {
    throw new Error("Respuesta inesperada del servidor.");
  }

  guardarSesion(data);
  return data;
}
