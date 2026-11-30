import { useEffect, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Lock,
  RefreshCw,
  Repeat,
  X,
} from "lucide-react";
import CheckoutPlan from "../../components/suscripcion/CheckoutPlan";
import {
  obtenerMiSuscripcion,
  obtenerPlanes,
} from "../../services/suscripcionService";
import { formatearFecha } from "../../utils/fechas";
import { formatearMoneda } from "../../utils/moneda";

const CLASES_ESTADO = {
  Activa: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Suspendida: "border-red-200 bg-red-50 text-red-700",
  Vencida: "border-amber-200 bg-amber-50 text-amber-700",
  "Sin suscripción": "border-slate-200 bg-slate-100 text-slate-600",
};

const nombreModulo = (modulo) => (modulo === "Produccion" ? "Producción" : modulo);

export default function MiSuscripcion() {
  const [suscripcion, setSuscripcion] = useState(null);
  const [catalogo, setCatalogo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [intento, setIntento] = useState(0);

  const [modo, setModo] = useState(null); // null = resumen | "cambiar" | "renovar"
  const [confirmacion, setConfirmacion] = useState(null);

  useEffect(() => {
    let vigente = true;

    Promise.all([obtenerMiSuscripcion(), obtenerPlanes()])
      .then(([datos, planes]) => {
        if (!vigente) return;
        setSuscripcion(datos);
        setCatalogo(planes);
      })
      .catch((err) => {
        if (vigente) setErrorCarga(err.message);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [intento]);

  const reintentar = () => {
    setCargando(true);
    setErrorCarga("");
    setIntento((n) => n + 1);
  };

  const alExito = (resultado) => {
    // El backend devuelve la membresía ya actualizada: refresca estado y módulos
    setSuscripcion(resultado.suscripcion);
    setConfirmacion(resultado);
    setModo(null);
  };

  if (cargando) {
    return <p className="text-sm text-slate-500">Cargando tu suscripción…</p>;
  }

  if (errorCarga || !suscripcion || !catalogo) {
    return (
      <div role="alert" className="mx-auto max-w-3xl border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-700">
        <p>{errorCarga || "No se pudo cargar tu suscripción."}</p>
        <button
          type="button"
          onClick={reintentar}
          className="mt-3 inline-flex items-center gap-2 font-medium underline"
        >
          <RefreshCw size={14} aria-hidden="true" /> Reintentar
        </button>
      </div>
    );
  }

  if (modo) {
    return (
      <CheckoutPlan
        suscripcion={suscripcion}
        catalogo={catalogo}
        modo={modo}
        onVolver={() => setModo(null)}
        onExito={alExito}
      />
    );
  }

  const sinPlan = suscripcion.estado === "Sin suscripción";
  const porVencer = suscripcion.vigente && suscripcion.puede_renovar;

  return (
    <div className="mx-auto max-w-5xl animate-view space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-brand-dark">
          Mi cuenta
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-navy">Mi suscripción</h1>
      </header>

      {/* Paso 8: confirmación */}
      {confirmacion && (
        <div
          role="status"
          className="flex items-start gap-3 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-medium">{confirmacion.mensaje}</p>
            <p className="mt-1">
              {confirmacion.pago.tipo_operacion}: plan {confirmacion.pago.plan} por{" "}
              {confirmacion.pago.periodo_meses === 1 ? "1 mes" : `${confirmacion.pago.periodo_meses} meses`} ·{" "}
              {formatearMoneda(confirmacion.pago.monto)} · Referencia {confirmacion.pago.referencia}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmacion(null)}
            aria-label="Cerrar mensaje"
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {sinPlan && (
        <div role="status" className="flex items-start gap-3 border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>Aún no tienes una suscripción activa. Elige un plan para habilitar los módulos y crear tickets de soporte.</p>
        </div>
      )}

      {(suscripcion.estado === "Vencida" || suscripcion.estado === "Suspendida") && (
        <div role="alert" className="flex items-start gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            Tu suscripción está {suscripcion.estado === "Vencida" ? "vencida" : "suspendida"}. Mientras no la
            renueves no podrás crear tickets de soporte.
          </p>
        </div>
      )}

      {porVencer && (
        <div role="status" className="flex items-start gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <CalendarClock size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            Tu plan vence en {suscripcion.dias_restantes} {suscripcion.dias_restantes === 1 ? "día" : "días"}.
            Puedes renovarlo ahora.
          </p>
        </div>
      )}

      {/* Detalle del plan */}
      <section className="border border-slate-200 bg-white">
        <dl className="grid gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-4 [&>div]:bg-white [&>div]:px-6 [&>div]:py-5">
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Plan actual</dt>
            <dd className="mt-1 text-lg font-semibold text-slate-900">{suscripcion.plan ?? "Sin plan"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Estado de la cuenta</dt>
            <dd className="mt-1">
              <span className={`inline-flex items-center border px-2 py-1 text-xs font-medium ${CLASES_ESTADO[suscripcion.estado]}`}>
                {suscripcion.estado}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Vencimiento</dt>
            <dd className="mt-1 text-lg font-semibold text-slate-900">
              {suscripcion.fecha_vencimiento ? formatearFecha(suscripcion.fecha_vencimiento) : "—"}
            </dd>
            {suscripcion.vigente && (
              <dd className="text-xs text-slate-500">
                Quedan {suscripcion.dias_restantes} {suscripcion.dias_restantes === 1 ? "día" : "días"}
              </dd>
            )}
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Estado de pago</dt>
            <dd className="mt-1 text-lg font-semibold text-slate-900">{suscripcion.estado_pago ?? "—"}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={() => setModo("cambiar")}
            className="inline-flex items-center gap-2 bg-teal-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-brand-dark"
          >
            <Repeat size={16} aria-hidden="true" />
            {sinPlan ? "Elegir plan" : "Cambiar plan"}
          </button>
          {!sinPlan && (
            <button
              type="button"
              onClick={() => setModo("renovar")}
              className="inline-flex items-center gap-2 border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw size={16} aria-hidden="true" />
              Renovar plan
            </button>
          )}
        </div>
      </section>

      {/* Módulos */}
      <section className="border border-slate-200 bg-white px-6 py-5">
        <h2 className="text-sm font-semibold text-slate-900">Módulos del ERP</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {suscripcion.modulos_catalogo.map((modulo) => {
            const activo = suscripcion.vigente && suscripcion.modulos_activos.includes(modulo);
            return (
              <li
                key={modulo}
                className={`flex items-center gap-3 border px-4 py-3 text-sm ${
                  activo
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {activo ? (
                  <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
                ) : (
                  <Lock size={18} className="shrink-0" aria-hidden="true" />
                )}
                <span>
                  <span className="block font-medium">{nombreModulo(modulo)}</span>
                  <span className="block text-xs">{activo ? "Habilitado" : "No incluido en tu plan"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
