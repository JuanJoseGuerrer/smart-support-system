
import { useEffect, useState } from "react";
import { listarUsuarios } from "../../services/adminService";

export default function PortalSeguridad() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarUsuarios() {
      try {
        const datos = await listarUsuarios();
        setUsuarios(datos);
      } catch (err) {
        setError(err.message || "No se pudo consultar la información.");
      } finally {
        setCargando(false);
      }
    }

    cargarUsuarios();
  }, []);

  const cantidadPorEstado = (estado) =>
    usuarios.filter((usuario) => usuario.estado === estado).length;

  if (cargando) {
    return <div className="p-6 text-center">Cargando información...</div>;
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Panel de administración
        </p>
        <h1 className="text-2xl font-semibold text-slate-900">
          Seguridad
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Supervisión del estado de las cuentas y las políticas de seguridad.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Usuarios activos</p>
                <p className="mt-2 text-3xl font-semibold text-emerald-600">
                    {cantidadPorEstado("activo")}
                </p>
            </div>

            <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Usuarios pendientes</p>
                <p className="mt-2 text-3xl font-semibold text-amber-600">
                    {cantidadPorEstado("pendiente")}
                </p>
            </div>

            <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Usuarios inactivos</p>
                <p className="mt-2 text-3xl font-semibold text-slate-600">
                    {cantidadPorEstado("inactivo")}
                </p>
            </div>

            <div className="border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Usuarios suspendidos</p>
                <p className="mt-2 text-3xl font-semibold text-red-600">
                    {cantidadPorEstado("suspendido")}
                </p>
            </div>
        </div>
        <section className="mt-8 border border-slate-200 bg-white p-6">
            <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900">
                    Configuración de seguridad
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Políticas de autenticación y protección de las cuentas.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                        Duración de las sesiones
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        8 horas
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Los tokens de acceso expiran después de este tiempo.
                    </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                        Longitud mínima de contraseña
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        8 caracteres
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Es el mínimo establecido para las nuevas contraseñas.
                    </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                        Requisitos de contraseña
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-slate-600">
                        <li>✓ Una letra mayúscula</li>
                        <li>✓ Una letra minúscula</li>
                        <li>✓ Un número</li>
                        <li>✓ Un símbolo especial</li>
                    </ul>
                </div>
                <div className="rounded-lg bg-slate-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                        Verificación de correo electrónico
                    </p>
                    <p className="mt-2 text-lg font-semibold text-emerald-600">
                        Obligatoria
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Las cuentas deben verificar su correo antes de activarse.
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                        Los enlaces de verificación tienen una duración de 24 horas.
                    </p>
                </div>
            </div>
        </section>
        <section className="mt-8 border border-slate-200 bg-white p-6">
            <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900">
                    Actividad de usuarios
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Consulta los últimos accesos y las fechas de registro de las cuentas.
                </p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-4 py-3">Usuario</th>
                            <th className="px-4 py-3">Rol</th>
                            <th className="px-4 py-3">Estado</th>
                            <th className="px-4 py-3">Último acceso</th>
                            <th className="px-4 py-3">Fecha de registro</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {usuarios.map((usuario) => (
                            <tr key={usuario._id}>
                                <td className="px-4 py-3">
                                    <p className="font-medium text-slate-800">
                                        {usuario.primer_nombre} {usuario.primer_apellido}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {usuario.correo_electronico}
                                    </p>
                                </td>
                                <td className="px-4 py-3 text-slate-600">
                                    {Array.isArray(usuario.roles)
                                    ? usuario.roles.join(", ")
                                    : usuario.roles}
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                        usuario.estado === "activo"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : usuario.estado === "pendiente"
                                        ? "bg-amber-50 text-amber-700"
                                        : usuario.estado === "suspendido"
                                        ? "bg-red-50 text-red-700"
                                        : "bg-slate-100 text-slate-600"
                                    }`}>
                                        {usuario.estado}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-slate-600">
                                    {usuario.ultimo_acceso
                                    ? new Date(usuario.ultimo_acceso).toLocaleString("es-CO")
                                    : "Sin accesos"}
                                </td>
                                <td className="px-4 py-3 text-slate-600">
                                    {usuario.createdAt
                                    ? new Date(usuario.createdAt).toLocaleDateString("es-CO")
                                    : "No disponible"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    </div>
  );
}
