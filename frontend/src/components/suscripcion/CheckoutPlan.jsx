import { useState } from "react";
import { ArrowLeft, Check, CircleAlert, Minus, ShieldAlert } from "lucide-react";
import { cambiarPlan } from "../../services/suscripcionService";
import { formatearFecha } from "../../utils/fechas";
import { formatearMoneda } from "../../utils/moneda";

const requiereTarjeta = (metodo) => metodo !== "PSE";
const soloDigitos = (valor) => valor.replace(/\D/g, "");

// Muestra el número de tarjeta en grupos de 4: 4242 4242 4242 4242
const agruparTarjeta = (valor) =>
  soloDigitos(valor).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");

function tipoDeOperacion(planActual, plan) {
  if (!planActual) return "Nueva suscripción";
  if (plan.nombre === planActual.nombre) return "Renovación";
  return plan.nivel > planActual.nivel ? "Mejora de plan" : "Reducción de plan";
}

export default function CheckoutPlan({ suscripcion, catalogo, modo, onVolver, onExito }) {
  const { planes, periodos, metodos_pago: metodos, modulos_catalogo: modulos } = catalogo;

  const planActual = planes.find((p) => p.nombre === suscripcion.plan) ?? null;

  const [nombrePlan, setNombrePlan] = useState(modo === "renovar" ? suscripcion.plan : null);
  const [periodo, setPeriodo] = useState(periodos[0]);
  const [metodo, setMetodo] = useState(metodos[0]);
  const [tarjeta, setTarjeta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const plan = planes.find((p) => p.nombre === nombrePlan) ?? null;
  const precio = plan?.precios.find((p) => p.meses === periodo) ?? null;

  // Flujo alternativo 7.1: mismo plan vigente fuera del periodo de renovación
  const planYaVigente = plan && planActual && plan.nombre === planActual.nombre && !suscripcion.puede_renovar;

  const tarjetaCompleta = !requiereTarjeta(metodo) || soloDigitos(tarjeta).length === 16;
  const puedeConfirmar = Boolean(plan) && !planYaVigente && tarjetaCompleta && !enviando;

  const operacion = plan ? tipoDeOperacion(planActual, plan) : null;

  const confirmar = async (e) => {
    e.preventDefault();
    if (!puedeConfirmar) return;

    setEnviando(true);
    setError("");

    try {
      const resultado = await cambiarPlan({
        plan: plan.nombre,
        periodo_meses: periodo,
        metodo_pago: metodo,
        ...(requiereTarjeta(metodo) ? { numero_tarjeta: soloDigitos(tarjeta) } : {}),
      });
      onExito(resultado);
    } catch (err) {
      setError(err.message);
      // Si la suscripción cambió en otra pestaña, el resumen debe recargarse
      if (err.codigo === "SUSCRIPCION_MODIFICADA") setNombrePlan(null);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl animate-view">
      <button
        type="button"
        onClick={onVolver}
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Volver a Mi suscripción
      </button>

      <form onSubmit={confirmar} className="space-y-6">
        {/* ---------- Tabla comparativa ---------- */}
        <section className="border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-brand-dark">
              {modo === "renovar" ? "Renovar plan" : "Cambiar plan"}
            </p>
            <h1 className="mt-2 text-xl font-semibold text-slate-900">
              {modo === "renovar" ? "Confirma tu renovación" : "Elige tu nuevo plan"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Compara los planes disponibles y selecciona el que mejor se ajuste a tu operación.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className="sr-only">Comparación de planes de suscripción</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-48 px-4 py-4 text-left font-medium text-slate-500">
                    Características
                  </th>
                  {planes.map((p) => {
                    const seleccionado = p.nombre === nombrePlan;
                    const esActual = p.nombre === suscripcion.plan;
                    return (
                      <th
                        key={p.nombre}
                        scope="col"
                        className={`px-4 py-4 text-left align-top ${seleccionado ? "bg-teal-brand/10" : ""}`}
                      >
                        <label className="block cursor-pointer">
                          <span className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="plan"
                              value={p.nombre}
                              checked={seleccionado}
                              onChange={() => setNombrePlan(p.nombre)}
                              className="h-4 w-4 accent-teal-600"
                            />
                            <span className="text-base font-semibold text-slate-900">{p.nombre}</span>
                          </span>
                          {esActual && (
                            <span className="mt-1 inline-block border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                              Plan actual
                            </span>
                          )}
                          <span className="mt-2 block text-lg font-semibold text-navy">
                            {formatearMoneda(p.precio_mensual)}
                            <span className="text-xs font-normal text-slate-500"> / mes</span>
                          </span>
                          <span className="mt-1 block text-xs font-normal text-slate-500">{p.descripcion}</span>
                        </label>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {modulos.map((modulo) => (
                  <tr key={modulo} className="border-t border-slate-100">
                    <th scope="row" className="px-4 py-3 text-left font-normal text-slate-700">
                      {modulo === "Produccion" ? "Producción" : modulo}
                    </th>
                    {planes.map((p) => {
                      const incluido = p.modulos.includes(modulo);
                      return (
                        <td
                          key={p.nombre}
                          className={`px-4 py-3 ${p.nombre === nombrePlan ? "bg-teal-brand/10" : ""}`}
                        >
                          {incluido ? (
                            <>
                              <Check size={18} className="text-emerald-600" aria-hidden="true" />
                              <span className="sr-only">Incluido</span>
                            </>
                          ) : (
                            <>
                              <Minus size={18} className="text-slate-300" aria-hidden="true" />
                              <span className="sr-only">No incluido</span>
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="border-t border-slate-100">
                  <th scope="row" className="px-4 py-3 text-left font-normal text-slate-700">
                    Soporte
                  </th>
                  {planes.map((p) => (
                    <td
                      key={p.nombre}
                      className={`px-4 py-3 text-slate-600 ${p.nombre === nombrePlan ? "bg-teal-brand/10" : ""}`}
                    >
                      {p.soporte}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ---------- Alerta 7.1 ---------- */}
        {planYaVigente && (
          <div
            role="alert"
            className="flex items-start gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              Ya tienes el plan <strong>{suscripcion.plan}</strong> vigente hasta el{" "}
              {formatearFecha(suscripcion.fecha_vencimiento)}. Podrás renovarlo cuando falten{" "}
              {suscripcion.ventana_renovacion_dias} días o menos para su vencimiento. Si quieres, elige
              un plan diferente.
            </p>
          </div>
        )}

        {/* ---------- Periodo y pago ---------- */}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-6 border border-slate-200 bg-white px-6 py-6">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">Periodo de suscripción</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {periodos.map((meses) => {
                  const descuento = planes[0].precios.find((p) => p.meses === meses)?.descuento_pct ?? 0;
                  return (
                    <label
                      key={meses}
                      className={`cursor-pointer border px-4 py-3 text-sm transition-colors ${
                        periodo === meses
                          ? "border-teal-brand bg-teal-brand/10"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="periodo"
                        className="sr-only"
                        checked={periodo === meses}
                        onChange={() => setPeriodo(meses)}
                      />
                      <span className="block font-medium text-slate-900">
                        {meses === 1 ? "1 mes" : `${meses} meses`}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {descuento > 0 ? `${descuento}% de descuento` : "Sin descuento"}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">Forma de pago (simulada)</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {metodos.map((m) => (
                  <label
                    key={m}
                    className={`cursor-pointer border px-4 py-2 text-sm transition-colors ${
                      metodo === m
                        ? "border-teal-brand bg-teal-brand/10 font-medium text-slate-900"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="metodo"
                      className="sr-only"
                      checked={metodo === m}
                      onChange={() => setMetodo(m)}
                    />
                    {m}
                  </label>
                ))}
              </div>

              {requiereTarjeta(metodo) ? (
                <div className="mt-4">
                  <label htmlFor="numero-tarjeta" className="mb-1 block text-sm text-slate-700">
                    Número de tarjeta
                  </label>
                  <input
                    id="numero-tarjeta"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="4242 4242 4242 4242"
                    value={tarjeta}
                    onChange={(e) => setTarjeta(agruparTarjeta(e.target.value))}
                    className="campo-formulario max-w-xs"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Entorno de pruebas: no se realiza ningún cobro real. Una tarjeta terminada en{" "}
                    <strong>0000</strong> o <strong>1111</strong> simula un pago rechazado; cualquier otra
                    se aprueba.
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-500">
                  Entorno de pruebas: el pago por PSE se aprueba automáticamente.
                </p>
              )}
            </fieldset>
          </section>

          {/* ---------- Resumen y confirmación ---------- */}
          <aside className="space-y-4 border border-slate-200 bg-white px-6 py-6">
            <h2 className="text-sm font-semibold text-slate-900">Resumen</h2>
            {plan && precio ? (
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Operación</dt>
                  <dd className="font-medium text-slate-900">{operacion}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Plan</dt>
                  <dd className="font-medium text-slate-900">{plan.nombre}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Periodo</dt>
                  <dd className="font-medium text-slate-900">
                    {periodo === 1 ? "1 mes" : `${periodo} meses`}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-slate-100 pt-3 text-base">
                  <dt className="font-semibold text-slate-900">Total</dt>
                  <dd className="font-semibold text-navy">{formatearMoneda(precio.total)}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-slate-500">Selecciona un plan en la tabla para continuar.</p>
            )}

            {plan && operacion !== "Renovación" && suscripcion.vigente && (
              <p className="flex items-start gap-2 text-xs text-slate-500">
                <ShieldAlert size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                El nuevo plan comienza hoy y no se descuenta el tiempo restante del plan actual.
              </p>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={!puedeConfirmar}
              className="w-full bg-teal-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-brand-dark disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {enviando ? "Procesando pago…" : "Confirmar y Pagar"}
            </button>
          </aside>
        </div>
      </form>
    </div>
  );
}
