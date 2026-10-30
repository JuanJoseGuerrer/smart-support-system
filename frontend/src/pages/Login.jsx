import { useState } from "react";
import { Headset, Eye, EyeOff, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { login } from "../services/auth";
import { useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";



const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 text-navy placeholder:text-slate-400 outline-none transition " +
  "focus:border-teal-brand focus:ring-4 focus:ring-teal-brand/20";

const NOMBRE_APP = "Smart Support System";

function Logo({ onDark = false }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-brand text-white">
        <Headset size={22} aria-hidden="true" />
      </span>
      <span className={`text-xl font-bold ${onDark ? "text-white" : "text-navy"}`}>
        {NOMBRE_APP}
      </span>
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600">
      <AlertCircle size={15} aria-hidden="true" />
      {message}
    </p>
  );
}

// Validación simplificada solo para correo electrónico
function validar({ correo_electronico, contrasena }) {
  const errores = {};
  const correo = correo_electronico.trim();

  if (!correo) {
    errores.correo_electronico = "Escribe tu correo electrónico.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo_electronico = "El correo electrónico no tiene un formato válido.";
  }

  if (!contrasena) errores.contrasena = "Escribe tu contraseña.";
  return errores;
}

export default function Login({ onSuccess }) {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ correo_electronico: "", contrasena: "" });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [verContrasena, setVerContrasena] = useState(false);
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: undefined }));
    if (errorServidor) setErrorServidor("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevosErrores = validar(form);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setCargando(true);
    setErrorServidor("");
    try {
      const data = await login({
        correo_electronico: form.correo_electronico.trim(),
        contrasena: form.contrasena,
      });

      iniciarSesion(data);
      onSuccess?.(data);
      navigate(location.state?.from?.pathname ?? "/portal", { replace: true });
    
    } catch (err) {
      setErrorServidor(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="grid min-h-screen font-sans lg:grid-cols-[1.1fr_1fr]">
      {/* Panel de marca (solo escritorio) */}
      <aside className="hidden flex-col justify-between bg-linear-to-br from-navy via-navy to-lagoon p-14 text-white lg:flex">
        <Logo onDark />

        <div className="max-w-lg">
          <h2 className="text-5xl font-bold leading-[1.1] tracking-tight">
            Registra, asigna y resuelve cada solicitud.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-white/70">
            Un solo lugar para reportar incidentes y seguir su estado hasta que se cierran.
          </p>
        </div>

        <p className="text-sm text-white/50">© 2026 Sistemas Integrados S.A.</p>
      </aside>

      {/* Formulario */}
      <section className="flex items-center justify-center bg-mist px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-navy">Iniciar sesión</h1>
          <p className="mt-2 text-slate-600">Ingresa tu correo electrónico registrado.</p>

          {errorServidor && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errorServidor}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            <div>
              <label htmlFor="correo_electronico" className="mb-1.5 block text-sm font-semibold text-navy">
                Correo electrónico
              </label>
              <input
                id="correo_electronico"
                name="correo_electronico"
                type="email"
                autoComplete="email"
                placeholder="Ej: usuario@empresa.com"
                value={form.correo_electronico}
                onChange={handleChange}
                aria-invalid={Boolean(errores.correo_electronico)}
                aria-describedby={errores.correo_electronico ? "correo-error" : undefined}
                className={`${inputBase} ${errores.correo_electronico ? "border-red-400" : "border-slate-300"}`}
              />
              <FieldError id="correo-error" message={errores.correo_electronico} />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="contrasena" className="text-sm font-semibold text-navy">
                  Contraseña
                </label>
                <a
                  href="/recuperar-contrasena"
                  className="text-sm font-semibold text-teal-brand hover:text-teal-brand-dark hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div className="relative">
                <input
                  id="contrasena"
                  name="contrasena"
                  type={verContrasena ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Escribe tu contraseña"
                  value={form.contrasena}
                  onChange={handleChange}
                  aria-invalid={Boolean(errores.contrasena)}
                  aria-describedby={errores.contrasena ? "contrasena-error" : undefined}
                  className={`${inputBase} pr-12 ${errores.contrasena ? "border-red-400" : "border-slate-300"}`}
                />
                <button
                  type="button"
                  onClick={() => setVerContrasena((v) => !v)}
                  aria-label={verContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-500 hover:text-navy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-brand/20"
                >
                  {verContrasena ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <FieldError id="contrasena-error" message={errores.contrasena} />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-brand px-4 py-3 font-semibold text-white transition hover:bg-teal-brand-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-brand/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {cargando ? (
                <>
                  <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                  Iniciando sesión…
                </>
              ) : (
                <>
                  Iniciar sesión
                  <ArrowRight size={20} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-600">
            ¿No tienes cuenta? Solicítala a tu administrador.
          </p>
        </div>
      </section>
    </main>
  );
}
