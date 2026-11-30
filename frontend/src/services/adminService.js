
import { apiFetch } from "./api";

export async function crearUsuario(datos) {
  const respuesta = await apiFetch("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  const resultado = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(
      resultado.mensaje || "No se pudo registrar el usuario."
    );
  }

  return resultado;
}

export async function listarUsuarios() {
  const respuesta = await apiFetch("/admin/usuarios");

  const resultado = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(
      resultado.mensaje || "No se pudieron consultar los usuarios."
    );
  }

  return resultado.usuarios;
}

export async function listarAgentes() {
  const usuarios = await listarUsuarios();

  return usuarios.filter((usuario) => {
    const roles = Array.isArray(usuario.roles)
      ? usuario.roles
      : [usuario.roles];

    return (
      roles.includes("Agente de Soporte") &&
      usuario.estado === "activo"
    );
  });
}

export async function obtenerTicketsPorModulo() {
  const respuesta = await apiFetch("/tickets/estadisticas/por-modulo");

  const resultado = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(
      resultado.mensaje || "No se pudieron consultar los tickets por módulo."
    );
  }

  return resultado;
}

export async function obtenerTiemposResolucion() {
  const respuesta = await apiFetch("/tickets/estadisticas/tiempos-resolucion");

  const resultado = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(
      resultado.mensaje || "No se pudieron consultar los tiempos de resolución."
    );
  }

  return resultado;
}

export async function obtenerCargaLaboralAgentes() {
  const respuesta = await apiFetch("/tickets/estadisticas/carga-laboral");

  const resultado = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(
      resultado.mensaje || "No se pudo consultar la carga laboral."
    );
  }

  return resultado;
}
