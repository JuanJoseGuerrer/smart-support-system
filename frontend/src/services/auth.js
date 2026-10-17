const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

/**
 * Inicia sesión con documento o correo + contraseña.
 * Espera del backend: { token, usuario: { nombre, roles: ["cliente" | "soporte" | "administrador" | "auditor"] } }
 */
export async function login({ identificador, contrasena }) {

  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 800));
    if (contrasena === "error") throw new Error("Documento, correo o contraseña incorrectos.");
    const data = { token: "token-de-prueba", usuario: { nombre: "Laura Rojas", roles: ["cliente"] } };
    localStorage.setItem("token", data.token);
    return data;
  }

  let res;
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identificador, contrasena }),
    });
  } catch {
    throw new Error("No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.mensaje ?? "No pudimos iniciar sesión. Inténtalo de nuevo.");
  }

  localStorage.setItem("token", data.token);
  return data;
}