
import { useState, useEffect } from "react";
import {
  Users,
  TicketCheck,
  BarChart3,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  crearUsuario,
  listarUsuarios,
} from "../../services/adminService";

export default function PortalUsuarios() {
  const { usuario } = useAuth();
  const primerNombre = usuario?.nombre?.split(" ")[0] ?? "Administrador";

  const [datos, setDatos] = useState({
    primer_nombre: "",
    segundo_nombre: "",
    primer_apellido: "",
    segundo_apellido: "",
    correo_electronico: "",
    documento: "",
    telefono: "",
    contrasena: "",
    rol: "Cliente",
  });

  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);
  const [errorUsuarios, setErrorUsuarios] = useState("");

  async function cargarUsuarios() {
    setCargandoUsuarios(true);
    setErrorUsuarios("");

    try {
      const listaUsuarios = await listarUsuarios();
      setUsuarios(listaUsuarios);
    } catch (err) {
      setErrorUsuarios(err.message);
    } finally {
      setCargandoUsuarios(false);
    }
  }

  useEffect(() => {
    cargarUsuarios();
  }, []);

  function manejarCambio(e) {
    const { name, value } = e.target;

    setDatos((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function manejarRegistro(e) {
    e.preventDefault();

    setMensaje("");
    setError("");
    setCargando(true);

    try {
      const respuesta = await crearUsuario({
        primer_nombre: datos.primer_nombre,
        segundo_nombre: datos.segundo_nombre,
        primer_apellido: datos.primer_apellido,
        segundo_apellido: datos.segundo_apellido,
        correo_electronico: datos.correo_electronico,
        documento: datos.documento,
        telefono: datos.telefono,
        contrasena: datos.contrasena,
        roles: [datos.rol],
      });

      setMensaje(
        respuesta.mensaje || "Usuario registrado correctamente."
      );

      setDatos({
        primer_nombre: "",
        segundo_nombre: "",
        primer_apellido: "",
        segundo_apellido: "",
        correo_electronico: "",
        documento: "",
        telefono: "",
        contrasena: "",
        rol: "Cliente",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8">
      <section className="mt-8 border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
            <UserPlus size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Registrar usuario
            </h2>
            <p className="text-sm text-slate-500">
              Completa los datos para crear una nueva cuenta.
            </p>
          </div>
        </div>

        <form onSubmit={manejarRegistro}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Primer nombre *
              </label>
              <input
                type="text"
                name="primer_nombre"
                value={datos.primer_nombre}
                onChange={manejarCambio}
                required
                minLength={2}
                maxLength={50}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Segundo nombre
              </label>
              <input
                type="text"
                name="segundo_nombre"
                value={datos.segundo_nombre}
                onChange={manejarCambio}
                maxLength={50}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Primer apellido *
              </label>
              <input
                type="text"
                name="primer_apellido"
                value={datos.primer_apellido}
                onChange={manejarCambio}
                required
                minLength={2}
                maxLength={50}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Segundo apellido
              </label>
              <input
                type="text"
                name="segundo_apellido"
                value={datos.segundo_apellido}
                onChange={manejarCambio}
                maxLength={50}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Correo electrónico *
              </label>
              <input
                type="email"
                name="correo_electronico"
                value={datos.correo_electronico}
                onChange={manejarCambio}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Documento *
              </label>
              <input
                type="text"
                name="documento"
                value={datos.documento}
                onChange={manejarCambio}
                required
                minLength={8}
                maxLength={10}
                pattern="[0-9]{8,10}"
                title="Debe contener entre 8 y 10 números."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Teléfono *
              </label>
              <input
                type="tel"
                name="telefono"
                value={datos.telefono}
                onChange={manejarCambio}
                required
                maxLength={10}
                pattern="[0-9]{10}"
                title="Debe contener exactamente 10 números."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Rol *
              </label>
              <select
                name="rol"
                value={datos.rol}
                onChange={manejarCambio}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="Cliente">Cliente</option>
                <option value="Agente de Soporte">
                  Agente de Soporte
                </option>
                <option value="Administrador">Administrador</option>
                <option value="Auditor">Auditor</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Contraseña *
              </label>
              <input
                type="password"
                name="contrasena"
                value={datos.contrasena}
                onChange={manejarCambio}
                required
                minLength={8}
                title="Debe incluir mayúscula, minúscula, número y símbolo."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-slate-500">
                Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo.
              </p>
            </div>
          </div>

          {error && (
            <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {mensaje && (
            <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {mensaje}
            </p>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={cargando}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cargando ? "Registrando..." : "Registrar usuario"}
            </button>
          </div>
        </form>
      </section>
      <section className="mt-8 border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Usuarios registrados
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Consulta las cuentas registradas en el sistema.
            </p>
          </div>
          <button
            type="button"
            onClick={cargarUsuarios}
            disabled={cargandoUsuarios}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {cargandoUsuarios ? "Cargando..." : "Actualizar"}
          </button>
        </div>
        {cargandoUsuarios && (
          <p className="py-6 text-center text-sm text-slate-500">
            Cargando usuarios...
          </p>
        )}
        {errorUsuarios && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {errorUsuarios}
          </p>
        )}
        {!cargandoUsuarios && !errorUsuarios && usuarios.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">
            No hay usuarios registrados.
          </p>
        )}
        {!cargandoUsuarios && !errorUsuarios && usuarios.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nombre</th>
                  <th className="px-4 py-3 font-semibold">Correo</th>
                  <th className="px-4 py-3 font-semibold">Documento</th>
                  <th className="px-4 py-3 font-semibold">Rol</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usuarios.map((usuario) => (
                  <tr key={usuario._id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                      {[
                        usuario.primer_nombre,
                        usuario.segundo_nombre,
                        usuario.primer_apellido,
                        usuario.segundo_apellido,
                      ]
                      .filter(Boolean)
                      .join(" ")}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {usuario.correo_electronico}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {usuario.documento}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                        {Array.isArray(usuario.roles)
                        ? usuario.roles.join(", ")
                        : usuario.roles || "Sin rol"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                        {usuario.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
