import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Search,
  MessageSquare,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Send,
  RefreshCw,
  ChevronRight,
  CircleHelp,
  Inbox,
  Star,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  obtenerMisTickets,
  crearTicket,
  agregarComentarioTicket,
  cancelarTicket,
  reabrirTicket,
  cerrarTicketCliente,
} from "../../services/ticketService";
import {
  ESTADOS_TICKET,
  ESTADOS_ACTIVOS,
  ESTADOS_CANCELABLES,
  CLASES_ESTADO,
  normalizarEstadoTicket,
} from "../../config/estadosTicket";
import EstadoChip from "../../components/EstadoChip";
import { formatearFecha } from "../../utils/fechas";

// -----------------------------------------------------------------------------
// CONFIGURACIÓN DEL FORMULARIO
// -----------------------------------------------------------------------------

const MODULOS = {
  "Ventas Online": {
    funcionalidades: [
      "Pasarelas de pago",
      "Carritos de compra",
      "Sincronización web",
    ],
    ejemplo:
      "Ej: La pasarela Stripe arroja error 504 al procesar pagos en el carrito",
  },
  Inventarios: {
    funcionalidades: [
      "Control de existencias",
      "Bodegas",
      "Alertas de stock",
      "Códigos de barra",
    ],
    ejemplo:
      "Ej: Diferencia de stock en Bodega Principal para el SKU 7701234",
  },
  Compras: {
    funcionalidades: [
      "Gestión de proveedores",
      "Órdenes de compra",
      "Cuentas por pagar",
    ],
    ejemplo:
      "Ej: Incapacidad de autorizar Orden de Compra OC-2026-889 por fallo de servidor",
  },
  Produccion: {
    etiqueta: "Producción",
    funcionalidades: [
      "Gestión de lotes",
      "Recetas de materia prima",
      "Costos de fabricación",
    ],
    ejemplo:
      "Ej: Fallo de comunicación con sensor de temperatura en Mezcladora 02",
  },
  "Ventas en Sitio": {
    funcionalidades: [
      "Facturación rápida",
      "Manejo de efectivo",
      "Turnos de cajeros",
    ],
    ejemplo: "Ej: Error al cerrar caja del turno de la tarde",
  },
};

const TIPOS_REPORTE = ["Incidente Técnico", "Sugerencia de Mejora"];

const PRIORIDADES = ["Baja", "Media", "Alta", "Crítica"];

const MOTIVOS_CANCELACION = [
  "Problema resuelto por el usuario",
  "Ticket creado por error",
  "Ya no requiero asistencia",
];

const CLASES_PRIORIDAD = {
  Baja: "bg-slate-100 text-slate-600",
  Media: "bg-blue-50 text-blue-700",
  Alta: "bg-amber-50 text-amber-700",
  Crítica: "bg-red-50 text-red-700",
};

const fecha = (valor) => {
  if (!valor) return "Sin fecha";
  try {
    return formatearFecha(valor);
  } catch {
    return new Date(valor).toLocaleDateString("es-CO");
  }
};

const etiquetaModulo = (modulo) => MODULOS[modulo]?.etiqueta ?? modulo;

const iniciales = (nombre = "Usuario") =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

const esActivo = (estado) =>
  ESTADOS_ACTIVOS.includes(normalizarEstadoTicket(estado));

// -----------------------------------------------------------------------------
// COMPONENTE PRINCIPAL
// -----------------------------------------------------------------------------

export default function Inicio() {
  const { usuario } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);

  // Vistas internas: inicio | crear | detalle
  const [vista, setVista] = useState("inicio");
  const [ticketSeleccionado, setTicketSeleccionado] = useState(null);

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");

  const primerNombre = usuario?.nombre?.split(" ")[0] ?? "Usuario";

  // ---------------------------------------------------------------------------
  // CARGA DE TICKETS
  // ---------------------------------------------------------------------------

  const cargarTickets = async () => {
    try {
      setCargando(true);
      setErrorCarga(false);
      const datos = await obtenerMisTickets();
      setTickets(Array.isArray(datos) ? datos : []);
    } catch (error) {
      console.error("Error cargando tickets:", error);
      setErrorCarga(true);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTickets();
  }, []);

  // ---------------------------------------------------------------------------
  // INDICADORES Y FILTRADO ACOPLADO A LOS 5 ESTADOS
  // ---------------------------------------------------------------------------

  const resumenEstados = useMemo(() => {
    let activos = 0;
    let esperandoRespuesta = 0;
    let resueltos = 0;

    for (const t of tickets) {
      const estado = normalizarEstadoTicket(t.estado);
      if (ESTADOS_ACTIVOS.includes(estado)) activos += 1;
      if (estado === "En Espera del Cliente") esperandoRespuesta += 1;
      if (estado === "Resuelto") resueltos += 1;
    }

    return { activos, esperandoRespuesta, resueltos };
  }, [tickets]);

  const ticketsFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return tickets
      .filter((t) => {
        const estado = normalizarEstadoTicket(t.estado);
        if (filtroEstado !== "Todos" && estado !== filtroEstado) {
          return false;
        }

        if (!termino) return true;

        const texto = `${t.numero ?? t.id ?? ""} ${t.asunto ?? ""} ${
          etiquetaModulo(t.modulo) ?? ""
        }`.toLowerCase();

        return texto.includes(termino);
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt ?? b.fechaCreacion ?? 0) -
          new Date(a.createdAt ?? a.fechaCreacion ?? 0)
      );
  }, [tickets, busqueda, filtroEstado]);

  // ---------------------------------------------------------------------------
  // NAVEGACIÓN INTERNA
  // ---------------------------------------------------------------------------

  const volverInicio = () => {
    setVista("inicio");
    setTicketSeleccionado(null);
  };

  const abrirCrear = () => {
    setVista("crear");
    setTicketSeleccionado(null);
  };

  const abrirTicket = (ticket) => {
    setTicketSeleccionado(ticket);
    setVista("detalle");
  };

  useEffect(() => {
    const ticketId = location.state?.ticketId;

    if (!ticketId || cargando) return;

    const encontrado = tickets.find(
      (t) => String(t._id ?? t.id) === String(ticketId)
    );

    if (encontrado) {
      setTicketSeleccionado(encontrado);
      setVista("detalle");
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate, tickets, cargando]);

  const ticketActualizado = (actualizado) => {
    setTickets((actuales) =>
      actuales.map((t) =>
        String(t._id ?? t.id) === String(actualizado._id ?? actualizado.id)
          ? actualizado
          : t
      )
    );

    setTicketSeleccionado(actualizado);
  };

  // ---------------------------------------------------------------------------
  // RENDERIZADO
  // ---------------------------------------------------------------------------

  return (
    <div className="min-h-full bg-[#F7F8FA] text-slate-800">
      <div
        key={vista}
        className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8 animate-view"
      >
        {vista === "inicio" && (
          <VistaInicio
            primerNombre={primerNombre}
            tickets={ticketsFiltrados}
            totalTickets={tickets.length}
            activos={resumenEstados.activos}
            esperandoRespuesta={resumenEstados.esperandoRespuesta}
            resueltos={resumenEstados.resueltos}
            cargando={cargando}
            errorCarga={errorCarga}
            busqueda={busqueda}
            setBusqueda={setBusqueda}
            filtroEstado={filtroEstado}
            setFiltroEstado={setFiltroEstado}
            abrirCrear={abrirCrear}
            abrirTicket={abrirTicket}
            recargar={cargarTickets}
          />
        )}

        {vista === "crear" && (
          <VistaCrearTicket
            volver={volverInicio}
            onCreado={async (nuevoTicket) => {
              await cargarTickets();
              abrirTicket(nuevoTicket);
            }}
          />
        )}

        {vista === "detalle" && ticketSeleccionado && (
          <VistaDetalleTicket
            ticket={ticketSeleccionado}
            volver={volverInicio}
            onActualizar={ticketActualizado}
          />
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// VISTA DE INICIO
// -----------------------------------------------------------------------------

function VistaInicio({
  primerNombre,
  tickets,
  totalTickets,
  activos,
  esperandoRespuesta,
  resueltos,
  cargando,
  errorCarga,
  busqueda,
  setBusqueda,
  filtroEstado,
  setFiltroEstado,
  abrirCrear,
  abrirTicket,
  recargar,
}) {
  const hayFiltrosActivos =
    busqueda.trim() !== "" || filtroEstado !== "Todos";

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("Todos");
  };

  return (
    <>
      {/* Encabezado */}
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Centro de soporte
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Hola, {primerNombre}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Gestiona tus solicitudes y consulta las respuestas de soporte.
          </p>
        </div>

        <button
          onClick={abrirCrear}
          className="inline-flex items-center justify-center gap-2 bg-[#002552] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#00366F]"
        >
          <Plus size={17} />
          Nueva solicitud
        </button>
      </div>

      {/* Resumen compacto */}
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Indicador
          label="Solicitudes activas"
          valor={activos}
          icono={<Clock3 size={18} />}
          color="text-blue-700"
        />

        <Indicador
          label="Esperando tu respuesta"
          valor={esperandoRespuesta}
          icono={<MessageSquare size={18} />}
          color="text-amber-700"
        />

        <Indicador
          label="Resueltas"
          valor={resueltos}
          icono={<CheckCircle2 size={18} />}
          color="text-emerald-700"
        />
      </div>

      {/* Contenido principal y panel contextual */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* Listado */}
        <section className="min-w-0 border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Mis solicitudes</h2>
              <p className="mt-1 text-sm text-slate-500">
                {hayFiltrosActivos
                  ? `Mostrando ${tickets.length} de ${totalTickets} solicitudes`
                  : `${totalTickets} solicitudes registradas`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="h-9 border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Limpiar filtros
                </button>
              )}

              <button
                onClick={recargar}
                title="Actualizar"
                className="flex h-9 w-9 items-center justify-center border border-slate-200 text-slate-500 hover:bg-slate-50"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          {/* Filtros acoplados */}
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por asunto, número o módulo..."
                className="h-10 w-full border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="h-10 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="Todos">Todos los estados</option>
              {ESTADOS_TICKET.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </div>

          {/* Tickets */}
          {cargando ? (
            <div className="px-5 py-16 text-center text-sm text-slate-500">
              Cargando solicitudes...
            </div>
          ) : errorCarga ? (
            <div className="px-5 py-16 text-center">
              <AlertCircle className="mx-auto mb-3 text-red-500" />
              <p className="font-medium text-slate-800">
                No se pudieron cargar las solicitudes
              </p>
              <button
                onClick={recargar}
                className="mt-3 text-sm font-medium text-blue-700 hover:underline"
              >
                Intentar nuevamente
              </button>
            </div>
          ) : tickets.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Inbox size={34} className="mx-auto mb-4 text-slate-300" />

              <h3 className="font-medium text-slate-800">
                No hay solicitudes para mostrar
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                {totalTickets === 0
                  ? "Cuando registres una solicitud, aparecerá aquí para que puedas consultar su seguimiento."
                  : "Ninguna solicitud coincide con los filtros seleccionados."}
              </p>

              {totalTickets === 0 ? (
                <button
                  onClick={abrirCrear}
                  className="mt-5 inline-flex items-center gap-2 bg-[#002552] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#00366F]"
                >
                  <Plus size={16} />
                  Crear primera solicitud
                </button>
              ) : (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-5 inline-flex items-center gap-2 border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Restablecer filtros
                </button>
              )}
            </div>
          ) : (
            <div>
              {tickets.map((ticket) => (
                <FilaTicket
                  key={ticket._id ?? ticket.id}
                  ticket={ticket}
                  onClick={() => abrirTicket(ticket)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Panel contextual derecho */}
        <aside className="space-y-5">
          <div className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Atención al cliente
              </h3>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-blue-50 text-blue-700">
                  <MessageSquare size={17} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Seguimiento centralizado
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Consulta el estado y las respuestas de tus solicitudes.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-emerald-50 text-emerald-700">
                  <CheckCircle2 size={17} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Historial disponible
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Conserva el registro de tus solicitudes anteriores.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-slate-200 bg-white px-5 py-5">
            <div className="mb-3 flex items-center gap-2 text-slate-700">
              <CircleHelp size={17} />
              <h3 className="text-sm font-semibold">¿Necesitas ayuda?</h3>
            </div>
            <p className="text-xs leading-5 text-slate-500">
              Describe el problema con el mayor detalle posible. Esto ayudará
              al equipo de soporte a identificar la solución.
            </p>
            <button
              onClick={abrirCrear}
              className="mt-4 text-sm font-medium text-blue-700 hover:underline"
            >
              Crear solicitud <ArrowRight size={14} className="inline" />
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}

// -----------------------------------------------------------------------------
// INDICADOR
// -----------------------------------------------------------------------------

function Indicador({ label, valor, icono, color }) {
  return (
    <div className="flex items-center justify-between border border-slate-200 bg-white px-5 py-4">
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
          {valor}
        </p>
      </div>
      <div className={color}>{icono}</div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// FILA DE TICKET
// -----------------------------------------------------------------------------

function FilaTicket({ ticket, onClick }) {
  const numero = ticket.numero ?? ticket._id ?? ticket.id;
  const estado = normalizarEstadoTicket(ticket.estado);

  return (
    <button
      onClick={onClick}
      className="group flex w-full flex-col gap-3 border-b border-slate-100 px-5 py-5 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-slate-500">
            {String(numero)}
          </span>

          <span
            className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-medium ${
              CLASES_PRIORIDAD[ticket.prioridad] ??
              "bg-slate-100 text-slate-600"
            }`}
          >
            {ticket.prioridad ?? "Sin prioridad"}
          </span>
        </div>

        <h3 className="truncate text-sm font-medium text-slate-900 group-hover:text-blue-700">
          {ticket.asunto ?? "Solicitud sin asunto"}
        </h3>

        <p className="mt-2 text-xs text-slate-500">
          {ticket.modulo ? etiquetaModulo(ticket.modulo) : "Sin módulo"} ·{" "}
          {fecha(ticket.createdAt ?? ticket.fechaCreacion)}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <span
          className={`inline-flex items-center border px-2.5 py-1 text-xs font-medium ${
            CLASES_ESTADO[estado] ??
            "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          {estado}
        </span>

        <ChevronRight
          size={17}
          className="text-slate-400 group-hover:text-blue-700"
        />
      </div>
    </button>
  );
}

// -----------------------------------------------------------------------------
// CREACIÓN DE TICKET
// -----------------------------------------------------------------------------

function VistaCrearTicket({ volver, onCreado }) {
  const [formulario, setFormulario] = useState({
    asunto: "",
    tipoReporte: "Incidente Técnico",
    prioridad: "Media",
    modulo: "",
    funcionalidad: "",
    descripcion: "",
  });

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const moduloActual = MODULOS[formulario.modulo];

  const cambiarCampo = (campo, valor) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
      ...(campo === "modulo" ? { funcionalidad: "" } : {}),
    }));
  };

  const asuntoValido =
    formulario.asunto.trim().length >= 5 &&
    formulario.asunto.trim().length <= 60;

  const descripcionValida =
    formulario.descripcion.trim().length >= 30 &&
    formulario.descripcion.length <= 700;

  const formularioValido =
    asuntoValido &&
    descripcionValida &&
    formulario.tipoReporte &&
    formulario.prioridad &&
    formulario.modulo &&
    formulario.funcionalidad;

  const enviarTicket = async (e) => {
    e.preventDefault();

    if (!formularioValido || enviando) return;

    setEnviando(true);
    setError("");

    try {
      const nuevo = await crearTicket({
        asunto: formulario.asunto.trim(),
        tipoReporte: formulario.tipoReporte,
        prioridad: formulario.prioridad,
        modulo: formulario.modulo,
        funcionalidad: formulario.funcionalidad,
        descripcion: formulario.descripcion.trim(),
      });

      await onCreado(nuevo);
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ??
          err?.message ??
          "No fue posible registrar la solicitud."
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <button
        onClick={volver}
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Volver al inicio
      </button>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Nueva solicitud
            </p>
            <h1 className="mt-2 text-xl font-semibold text-slate-900">
              Crear ticket de soporte
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Completa la información para que podamos atender tu solicitud.
            </p>
          </div>

          <form onSubmit={enviarTicket} className="space-y-6 px-6 py-6">
            {/* Asunto */}
            <Campo
              label="Asunto"
              requerido
              ayuda="Escriba una frase corta que describa claramente lo que ocurrió. Evite títulos genéricos como 'Error' o 'Ayuda'."
            >
              <input
                required
                minLength={5}
                maxLength={60}
                value={formulario.asunto}
                onChange={(e) => cambiarCampo("asunto", e.target.value)}
                placeholder="Ej: Error al registrar una venta"
                className="campo-formulario"
              />
              <Contador valor={formulario.asunto.length} max={60} />
            </Campo>

            {/* Tipo */}
            <Campo label="Tipo de reporte" requerido>
              <div className="grid gap-3 sm:grid-cols-2">
                {TIPOS_REPORTE.map((tipo) => (
                  <label
                    key={tipo}
                    className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-sm ${
                      formulario.tipoReporte === tipo
                        ? "border-blue-600 bg-blue-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="tipoReporte"
                      value={tipo}
                      checked={formulario.tipoReporte === tipo}
                      onChange={(e) =>
                        cambiarCampo("tipoReporte", e.target.value)
                      }
                    />
                    {tipo}
                  </label>
                ))}
              </div>
            </Campo>

            {/* Prioridad y módulo */}
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo label="Prioridad" requerido>
                <select
                  required
                  value={formulario.prioridad}
                  onChange={(e) => cambiarCampo("prioridad", e.target.value)}
                  className="campo-formulario"
                >
                  {PRIORIDADES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo label="Módulo afectado" requerido>
                <select
                  required
                  value={formulario.modulo}
                  onChange={(e) => cambiarCampo("modulo", e.target.value)}
                  className="campo-formulario"
                >
                  <option value="">Seleccionar módulo</option>
                  {Object.keys(MODULOS).map((m) => (
                    <option key={m} value={m}>
                      {MODULOS[m].etiqueta ?? m}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>

            {/* Funcionalidad dinámica */}
            <Campo label="Funcionalidad" requerido>
              <select
                required
                disabled={!moduloActual}
                value={formulario.funcionalidad}
                onChange={(e) =>
                  cambiarCampo("funcionalidad", e.target.value)
                }
                className="campo-formulario disabled:bg-slate-50"
              >
                <option value="">
                  {moduloActual
                    ? "Seleccionar funcionalidad"
                    : "Primero selecciona un módulo"}
                </option>
                {moduloActual?.funcionalidades.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Campo>

            {/* Descripción */}
            <Campo
              label="Descripción general"
              requerido
              ayuda="Describe qué sucedió, qué estabas intentando hacer y qué resultado obtuviste."
            >
              <textarea
                required
                minLength={30}
                maxLength={700}
                rows={6}
                value={formulario.descripcion}
                onChange={(e) =>
                  cambiarCampo("descripcion", e.target.value)
                }
                placeholder={
                  moduloActual?.ejemplo ??
                  "Describe el problema o la mejora que deseas solicitar..."
                }
                className="campo-formulario resize-y"
              />
              <Contador
                valor={formulario.descripcion.length}
                max={700}
                minimo={30}
              />
            </Campo>

            {/* Error */}
            {error && (
              <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle size={16} className="mr-2 inline" />
                {error}
              </div>
            )}

            {/* Acciones */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={volver}
                className="border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={!formularioValido || enviando}
                className="inline-flex items-center justify-center gap-2 bg-[#002552] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#00366F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {enviando ? "Registrando..." : "Enviar solicitud"}
                {!enviando && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </section>

        {/* Panel informativo */}
        <aside className="border border-slate-200 bg-white px-5 py-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Antes de enviar
          </h3>

          <ul className="mt-4 space-y-4 text-xs leading-5 text-slate-500">
            <li className="flex gap-2">
              <CheckCircle2
                size={15}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              Describe el problema de forma concreta.
            </li>
            <li className="flex gap-2">
              <CheckCircle2
                size={15}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              Selecciona el módulo y la funcionalidad correctos.
            </li>
            <li className="flex gap-2">
              <CheckCircle2
                size={15}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              Indica la prioridad según el impacto del problema.
            </li>
          </ul>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs leading-5 text-slate-500">
              Podrás consultar el estado de la solicitud y responder al equipo
              de soporte desde su detalle.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// DETALLE DEL TICKET
// -----------------------------------------------------------------------------

function VistaDetalleTicket({ ticket, volver, onActualizar }) {
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const [motivoCancelacion, setMotivoCancelacion] = useState("");
  const [confirmandoCancelacion, setConfirmandoCancelacion] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [errorCancelacion, setErrorCancelacion] = useState("");

  const [motivoReapertura, setMotivoReapertura] = useState("");
  const [reabriendo, setReabriendo] = useState(false);
  const [errorReapertura, setErrorReapertura] = useState("");

  // RF-15: valoración (1 a 5 estrellas) y comentario opcional al cerrar
  const [calificacion, setCalificacion] = useState(0);
  const [hoverCalificacion, setHoverCalificacion] = useState(0);
  const [comentarioValoracion, setComentarioValoracion] = useState("");
  const [confirmandoCierre, setConfirmandoCierre] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [errorCierre, setErrorCierre] = useState("");

  const id = ticket._id ?? ticket.id;
  const numero = ticket.numero ?? id;
  const estado = normalizarEstadoTicket(ticket.estado);

  const mensajes = ticket.comentarios ?? ticket.respuestas ?? [];

  const puedeResponder = esActivo(ticket.estado);
  const puedeCancelar = ESTADOS_CANCELABLES.includes(estado);
  const puedeReabrir = estado === "Resuelto";

  const calificacionGuardada =
    ticket.calificacion_servicio ?? ticket.calificacionServicio ?? null;
  const comentarioGuardado =
    ticket.comentario_calificacion ?? ticket.comentarioCalificacion ?? "";

  const solicitarConfirmacionCierre = () => {
    setErrorCierre("");
    if (calificacion < 1 || calificacion > 5) {
      setErrorCierre("Selecciona una puntuación de 1 a 5 estrellas.");
      return;
    }
    setConfirmandoCierre(true);
  };

  const confirmarCierre = async () => {
    if (cerrando) return;
    if (calificacion < 1 || calificacion > 5) {
      setErrorCierre("Selecciona una puntuación de 1 a 5 estrellas.");
      setConfirmandoCierre(false);
      return;
    }

    setCerrando(true);
    setErrorCierre("");

    try {
      const actualizado = await cerrarTicketCliente(id, {
        calificacion,
        comentario: comentarioValoracion.trim(),
      });
      onActualizar(actualizado);
      setConfirmandoCierre(false);
      setCalificacion(0);
      setComentarioValoracion("");
    } catch (err) {
      console.error(err);
      setErrorCierre(
        err?.message ?? "No fue posible cerrar la solicitud."
      );
    } finally {
      setCerrando(false);
    }
  };

  const reabrir = async () => {
    if (reabriendo) return;
    if (motivoReapertura.trim() && motivoReapertura.trim().length < 10) {
      setErrorReapertura("El motivo debe tener al menos 10 caracteres.");
      return;
    }

    setReabriendo(true);
    setErrorReapertura("");

    try {
      const actualizado = await reabrirTicket(id, motivoReapertura.trim());
      onActualizar(actualizado);
      setMotivoReapertura("");
    } catch (err) {
      console.error(err);
      setErrorReapertura(
        err?.message ?? "No fue posible reabrir la solicitud."
      );
    } finally {
      setReabriendo(false);
    }
  };

  const cancelar = async () => {
    if (!motivoCancelacion || cancelando) return;

    setCancelando(true);
    setErrorCancelacion("");

    try {
      const actualizado = await cancelarTicket(id, {
        motivo: motivoCancelacion,
      });
      onActualizar(actualizado);
      setConfirmandoCancelacion(false);
    } catch (err) {
      console.error(err);
      setErrorCancelacion(
        err?.message ?? "No fue posible cancelar la solicitud."
      );
    } finally {
      setCancelando(false);
    }
  };

  const enviarComentario = async (e) => {
    e.preventDefault();
    if (!comentario.trim() || enviando) return;

    setEnviando(true);
    setError("");

    try {
      const actualizado = await agregarComentarioTicket(
        id,
        comentario.trim()
      );

      onActualizar(actualizado);
      setComentario("");
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ??
          "No fue posible enviar el comentario."
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <button
        onClick={volver}
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Mis solicitudes
      </button>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Conversación */}
        <section className="min-w-0 border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-slate-500">
                {String(numero)}
              </span>

              <EstadoChip estado={ticket.estado} />
            </div>

            <h1 className="text-xl font-semibold text-slate-900">
              {ticket.asunto}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {etiquetaModulo(ticket.modulo)} · {ticket.funcionalidad}
            </p>
          </div>

          {/* Descripción inicial */}
          <div className="border-b border-slate-200 px-6 py-6">
            <div className="mb-3 flex items-center gap-3">
              <Avatar nombre={ticket.clienteNombre ?? "Tú"} />
              <div>
                <p className="text-sm font-medium text-slate-800">
                  Solicitud original
                </p>
                <p className="text-xs text-slate-500">
                  {fecha(ticket.createdAt ?? ticket.fechaCreacion)}
                </p>
              </div>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {ticket.descripcion}
            </p>
          </div>

          {/* Conversación */}
          <div className="px-6 py-6">
            <h2 className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquare size={16} />
              Conversación
            </h2>

            {mensajes.length === 0 ? (
              <p className="py-5 text-sm text-slate-500">
                Aún no hay respuestas o comentarios en esta solicitud.
              </p>
            ) : (
              <div className="space-y-6">
                {mensajes.map((mensaje, index) => {
                  const esCliente =
                    mensaje.autorRol === "cliente" ||
                    mensaje.rol === "cliente";

                  return (
                    <div key={mensaje._id ?? mensaje.id ?? index}>
                      <div className="mb-3 flex items-center gap-3">
                        <Avatar
                          nombre={
                            mensaje.autorNombre ??
                            (esCliente ? "Tú" : "Soporte")
                          }
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {mensaje.autorNombre ??
                              (esCliente ? "Tú" : "Agente de soporte")}
                          </p>
                          <p className="text-xs text-slate-500">
                            {fecha(mensaje.createdAt ?? mensaje.fecha)}
                          </p>
                        </div>
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                        {mensaje.contenido ?? mensaje.mensaje ?? mensaje.texto}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Responder */}
          {puedeResponder && (
            <form
              onSubmit={enviarComentario}
              className="border-t border-slate-200 bg-slate-50 px-6 py-5"
            >
              <label className="mb-2 block text-sm font-medium text-slate-800">
                Agregar comentario o aclaración
              </label>

              <textarea
                rows={4}
                maxLength={1000}
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                placeholder="Escribe aquí información adicional para el equipo de soporte..."
                className="w-full border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {comentario.trim().length} / 1000 · mínimo 10 caracteres
              </p>

              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

              <div className="mt-3 flex justify-end">
                <button
                  disabled={comentario.trim().length < 10 || enviando}
                  className="inline-flex items-center gap-2 bg-[#002552] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#00366F] disabled:opacity-50"
                >
                  <Send size={15} />
                  {enviando ? "Enviando..." : "Enviar comentario"}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Información del ticket */}
        <aside className="space-y-5">
          <div className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Información de la solicitud
              </h3>
            </div>

            <div className="space-y-4 px-5 py-5 text-sm">
              <DatoTicket label="Estado">
                <EstadoChip estado={ticket.estado} />
              </DatoTicket>

              <DatoTicket label="Prioridad">
                <span
                  className={`inline-flex px-2 py-1 text-xs font-medium ${
                    CLASES_PRIORIDAD[ticket.prioridad] ??
                    "bg-slate-100 text-slate-600"
                  }`}
                >
                  {ticket.prioridad}
                </span>
              </DatoTicket>

              <DatoTicket label="Tipo">
                {ticket.tipoReporte ?? ticket.tipo ?? "—"}
              </DatoTicket>

              <DatoTicket label="Módulo">
                {ticket.modulo ? etiquetaModulo(ticket.modulo) : "—"}
              </DatoTicket>

              <DatoTicket label="Funcionalidad">
                {ticket.funcionalidad ?? "—"}
              </DatoTicket>

              <DatoTicket label="Creado">
                {fecha(ticket.createdAt ?? ticket.fechaCreacion)}
              </DatoTicket>

              <DatoTicket label="Agente asignado">
                {ticket.agenteNombre ?? "Pendiente de asignación"}
              </DatoTicket>

              {calificacionGuardada && (
                <DatoTicket label="Valoración del servicio">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {calificacionGuardada} de 5 estrellas
                    </p>
                    {comentarioGuardado && (
                      <p className="mt-1 text-xs font-normal text-slate-500">
                        {comentarioGuardado}
                      </p>
                    )}
                  </div>
                </DatoTicket>
              )}
            </div>
          </div>

          <div className="border border-slate-200 bg-white px-5 py-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Seguimiento
            </h3>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Tu solicitud se conserva en el historial. Puedes regresar a
              ella para consultar sus respuestas y estado actual.
            </p>
          </div>

          {puedeCancelar && (
            <div className="border border-slate-200 bg-white px-5 py-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Cancelar solicitud
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Si resolviste el problema o la creaste por error, puedes
                cancelarla.
              </p>

              <select
                value={motivoCancelacion}
                onChange={(e) => {
                  setMotivoCancelacion(e.target.value);
                  setConfirmandoCancelacion(false);
                  setErrorCancelacion("");
                }}
                className="mt-3 h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Selecciona un motivo</option>
                {MOTIVOS_CANCELACION.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              {errorCancelacion && (
                <p className="mt-2 text-xs text-red-600">{errorCancelacion}</p>
              )}

              {!confirmandoCancelacion ? (
                <button
                  type="button"
                  onClick={() => setConfirmandoCancelacion(true)}
                  disabled={!motivoCancelacion || cancelando}
                  className="mt-3 w-full border border-red-200 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Cancelar solicitud
                </button>
              ) : (
                <div className="mt-3 border border-red-200 bg-red-50/70 p-3">
                  <p className="text-xs font-medium text-red-900">
                    ¿Confirmas la cancelación de esta solicitud?
                  </p>
                  <div className="mt-2.5 flex gap-2">
                    <button
                      type="button"
                      onClick={cancelar}
                      disabled={cancelando}
                      className="flex-1 bg-red-700 px-3 py-2 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-50"
                    >
                      {cancelando ? "Cancelando..." : "Sí, cancelar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmandoCancelacion(false)}
                      disabled={cancelando}
                      className="border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Volver
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {puedeReabrir && (
            <div className="space-y-5">
              {/* Valoración y cierre definitivo (RF-15) */}
              <div className="border border-slate-200 bg-white px-5 py-5">
                <h3 className="text-sm font-semibold text-slate-900">
                  Valorar y cerrar ticket
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-500">
                  Califica la atención recibida para confirmar la solución y
                  cerrar la solicitud.
                </p>

                <div className="mt-3">
                  <p className="mb-1.5 text-xs font-medium text-slate-700">
                    Puntuación (1 a 5) <span className="text-red-500">*</span>
                  </p>
                  <div
                    className="flex items-center gap-1"
                    role="group"
                    aria-label="Calificación de 1 a 5 estrellas"
                  >
                    {[1, 2, 3, 4, 5].map((estrella) => {
                      const activa =
                        estrella <= (hoverCalificacion || calificacion);
                      return (
                        <button
                          key={estrella}
                          type="button"
                          onClick={() => {
                            setCalificacion(estrella);
                            setErrorCierre("");
                            setConfirmandoCierre(false);
                          }}
                          onMouseEnter={() => setHoverCalificacion(estrella)}
                          onMouseLeave={() => setHoverCalificacion(0)}
                          aria-label={`${estrella} estrellas`}
                          className="p-1 transition hover:scale-105"
                        >
                          <Star
                            size={20}
                            className={
                              activa
                                ? "fill-amber-400 text-amber-500"
                                : "text-slate-300"
                            }
                          />
                        </button>
                      );
                    })}
                    {calificacion > 0 && (
                      <span className="ml-2 text-xs font-medium text-slate-600">
                        {calificacion}/5
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Comentario opcional
                  </label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={comentarioValoracion}
                    onChange={(e) => {
                      setComentarioValoracion(e.target.value);
                      setConfirmandoCierre(false);
                    }}
                    placeholder="Comparte algún detalle sobre la atención recibida..."
                    className="w-full border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                  />
                </div>

                {errorCierre && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    {errorCierre}
                  </p>
                )}

                {!confirmandoCierre ? (
                  <button
                    type="button"
                    onClick={solicitarConfirmacionCierre}
                    disabled={cerrando || reabriendo}
                    className="mt-3 w-full bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
                  >
                    Enviar valoración y cerrar
                  </button>
                ) : (
                  <div className="mt-3 border border-emerald-200 bg-emerald-50/70 p-3">
                    <p className="text-xs font-medium text-emerald-950">
                      Se registrará tu calificación de {calificacion}/5 y el
                      ticket pasará a estado Cerrado.
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={confirmarCierre}
                        disabled={cerrando}
                        className="flex-1 bg-emerald-700 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        {cerrando ? "Cerrando..." : "Confirmar cierre"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmandoCierre(false)}
                        disabled={cerrando}
                        className="border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Reapertura */}
              <div className="border border-slate-200 bg-white px-5 py-5">
                <h3 className="text-sm font-semibold text-slate-900">
                  Reabrir solicitud
                </h3>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Si el problema persiste después de la respuesta de soporte,
                  puedes reabrir el ticket.
                </p>

                <textarea
                  rows={3}
                  maxLength={1000}
                  value={motivoReapertura}
                  onChange={(e) => setMotivoReapertura(e.target.value)}
                  placeholder="Motivo opcional (mínimo 10 caracteres si escribes uno)..."
                  className="mt-3 w-full border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                />

                {errorReapertura && (
                  <p className="mt-2 text-xs text-red-600">{errorReapertura}</p>
                )}

                <button
                  type="button"
                  onClick={reabrir}
                  disabled={reabriendo || cerrando}
                  className="mt-3 w-full border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                >
                  {reabriendo ? "Reabriendo..." : "Reabrir solicitud"}
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// COMPONENTES AUXILIARES
// -----------------------------------------------------------------------------

function Campo({ label, requerido, ayuda, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-800">
        {label}
        {requerido && <span className="ml-1 text-red-500">*</span>}
      </label>

      {ayuda && (
        <p className="mb-2 text-xs leading-5 text-slate-500">{ayuda}</p>
      )}

      {children}
    </div>
  );
}

function Contador({ valor, max, minimo }) {
  return (
    <p className="mt-1 text-right text-xs text-slate-400">
      {valor}
      {minimo ? ` / ${minimo} mínimo` : ""} {minimo ? "" : `/ ${max}`}
      {minimo && ` · máximo ${max}`}
    </p>
  );
}

function Avatar({ nombre }) {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-slate-100 text-xs font-semibold text-slate-600">
      {iniciales(nombre)}
    </div>
  );
}

function DatoTicket({ label, children }) {
  return (
    <div>
      <p className="mb-1 text-xs text-slate-500">{label}</p>
      <div className="text-sm font-medium text-slate-800">{children}</div>
    </div>
  );
}
