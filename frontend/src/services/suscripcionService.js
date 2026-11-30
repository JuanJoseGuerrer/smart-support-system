import { apiFetch } from "./api";

// Petición JSON al backend. apiFetch ya adjunta el JWT y cierra la sesión si expira (401).
async function peticion(ruta, opciones = {}) {
  const res = await apiFetch(`/suscripcion${ruta}`, {
    ...opciones,
    headers: { "Content-Type": "application/json", ...opciones.headers },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.mensaje ?? data.message ?? `Error ${res.status} en la petición.`);
    error.codigo = data.codigo;
    error.status = res.status;
    throw error;
  }

  return data;
}

// GET /api/suscripcion
export const obtenerMiSuscripcion = async () => (await peticion("")).suscripcion;

// GET /api/suscripcion/planes
export const obtenerPlanes = () => peticion("/planes");

// POST /api/suscripcion/cambiar
// datos: { plan, periodo_meses, metodo_pago, numero_tarjeta? }
export const cambiarPlan = (datos) =>
  peticion("/cambiar", { method: "POST", body: JSON.stringify(datos) });
