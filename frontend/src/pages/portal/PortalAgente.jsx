import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  MessageSquare,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Send,
  RefreshCw,
  ChevronRight,
  Headset,
  UserCheck,
  Inbox,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  obtenerTicketsCola,
  obtenerTicketDetalle,
  asignarTicket,
  cambiarEstadoTicket,
  responderComoAgente,
} from "../../services/ticketService";
import {
  ESTADOS_TICKET,
  ESTADOS_ACTIVOS,
  normalizarEstadoTicket,
} from "../../config/estadosTicket";
import EstadoChip from "../../components/EstadoChip";
import { formatearFecha } from "../../utils/fechas";

const PRIORIDADES = ["Baja", "Media", "Alta", "Crítica"];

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

const iniciales = (nombre = "Usuario") =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

export default function PortalAgente() {
  const { usuario } = useAuth();
  const primerNombre = usuario?.nombre?.split(" ")[0] ?? "Agente";
  const miId = usuario?.id ?? usuario?._id;

  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  // Vista interna: cola | detalle
  const [vista, setVista] = useState("cola");
  const [ticketSeleccionado, setTicketSeleccionado] = useState(null);

  // Filtros
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPrioridad, setFiltroPrioridad] = useState("Todas");
  const [filtroAsignacion, setFiltroAsignacion] = useState("todos");

  const cargarTickets = async () => {
    try {
      setCargando(true);
      setErrorCarga("");
      const datos = await obtenerTicketsCola();
      setTickets(Array.isArray(datos) ? datos : []);
    } catch (err) {
      console.error("Error cargando cola de tickets:", err);
      setErrorCarga(err.message || "No se pudo cargar la bandeja de tickets.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTickets();
  }, []);

  const resumen = useMemo(() => {
    let pendientes = 0;
    let misAsignados = 0;
    let criticos = 0;

    for (const t of tickets) {
      const estado = normalizarEstadoTicket(t.estado);
      if (estado === "Pendiente") pendientes += 1;
      if (
        String(t.agente_id) === String(miId) &&
        ESTADOS_ACTIVOS.includes(estado)
      ) {
        misAsignados += 1;
      }
      if (t.prioridad === "Crítica" && ESTADOS_ACTIVOS.includes(estado)) {
        criticos += 1;
      }
    }

    return { pendientes, misAsignados, criticos };
  }, [tickets, miId]);

  const ticketsFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return tickets.filter((t) => {
      const estado = normalizarEstadoTicket(t.estado);

      if (filtroEstado !== "Todos" && estado !== filtroEstado) return false;
      if (filtroPrioridad !== "Todas" && t.prioridad !== filtroPrioridad)
        return false;

      if (filtroAsignacion === "mios" && String(t.agente_id) !== String(miId))
        return false;
      if (filtroAsignacion === "sin_asignar" && t.agente_id) return false;

      if (!termino) return true;

      const texto = `${t.numero ?? ""} ${t.asunto ?? ""} ${t.modulo ?? ""} ${
        t.agenteNombre ?? ""
      }`.toLowerCase();

      return texto.includes(termino);
    });
  }, [
    tickets,
    busqueda,
    filtroEstado,
    filtroPrioridad,
    filtroAsignacion,
    miId,
  ]);

  const abrirTicket = async (ticket) => {
    setTicketSeleccionado(ticket);
    setVista("detalle");

    try {
      const detalle = await obtenerTicketDetalle(ticket.id);
      if (detalle) {
        setTicketSeleccionado(detalle);
        actualizarEnLista(detalle);
      }
    } catch (err) {
      console.error("Error al obtener detalle:", err);
    }
  };

  const actualizarEnLista = (actualizado) => {
    setTickets((prev) =>
      prev.map((t) => (String(t.id) === String(actualizado.id) ? actualizado : t))
    );
    setTicketSeleccionado(actualizado);
  };

  const volverACola = () => {
    setVista("cola");
    setTicketSeleccionado(null);
  };

  return (
    <div className="min-h-full bg-[#F7F8FA] text-slate-800">
      <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8">
        {vista === "cola" ? (
          <VistaCola
            primerNombre={primerNombre}
            tickets={ticketsFiltrados}
            totalTickets={tickets.length}
            resumen={resumen}
            cargando={cargando}
            errorCarga={errorCarga}
            busqueda={busqueda}
            setBusqueda={setBusqueda}
            filtroEstado={filtroEstado}
            setFiltroEstado={setFiltroEstado}
            filtroPrioridad={filtroPrioridad}
            setFiltroPrioridad={setFiltroPrioridad}
            filtroAsignacion={filtroAsignacion}
            setFiltroAsignacion={setFiltroAsignacion}
            abrirTicket={abrirTicket}
            recargar={cargarTickets}
          />
        ) : (
          ticketSeleccionado && (
            <VistaDetalleAgente
              ticket={ticketSeleccionado}
              miId={miId}
              volver={volverACola}
              onActualizar={actualizarEnLista}
            />
          )
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// VISTA DE BANDEJA / COLA DE TICKETS
// -----------------------------------------------------------------------------

function VistaCola({
  primerNombre,
  tickets,
  totalTickets,
  resumen,
  cargando,
  errorCarga,
  busqueda,
  setBusqueda,
  filtroEstado,
  setFiltroEstado,
  filtroPrioridad,
  setFiltroPrioridad,
  filtroAsignacion,
  setFiltroAsignacion,
  abrirTicket,
  recargar,
}) {
  const hayFiltros =
    busqueda.trim() !== "" ||
    filtroEstado !== "Todos" ||
    filtroPrioridad !== "Todas" ||
    filtroAsignacion !== "todos";

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("Todos");
    setFiltroPrioridad("Todas");
    setFiltroAsignacion("todos");
  };

  return (
    <>
      {/* Encabezado */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Mesa de trabajo · Soporte
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Hola, {primerNombre}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Gestiona la cola de solicitudes, asigna casos y responde a los clientes.
          </p>
        </div>

        <button
          onClick={recargar}
          className="inline-flex items-center gap-2 border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={15} />
          Actualizar bandeja
        </button>
      </div>

      {/* Indicadores */}
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Indicador
          label="Sin atender (Pendientes)"
          valor={resumen.pendientes}
          icono={<Clock3 size={18} />}
          color="text-blue-700"
        />
        <Indicador
          label="Mis tickets activos"
          valor={resumen.misAsignados}
          icono={<Headset size={18} />}
          color="text-indigo-700"
        />
        <Indicador
          label="Críticos activos"
          valor={resumen.criticos}
          icono={<AlertCircle size={18} />}
          color="text-red-700"
        />
      </div>

      {/* Listado */}
      <section className="border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Bandeja de tickets</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {hayFiltros
                ? `Mostrando ${tickets.length} de ${totalTickets} solicitudes`
                : `${totalTickets} solicitudes en el sistema`}
            </p>
          </div>

          {hayFiltros && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="self-start border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:self-auto"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Barra de filtros */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-100 px-5 py-4 md:grid-cols-4">
          <div className="relative md:col-span-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar #ticket o asunto..."
              className="h-10 w-full border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filtroAsignacion}
            onChange={(e) => setFiltroAsignacion(e.target.value)}
            className="h-10 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="todos">Todos los responsables</option>
            <option value="mios">Asignados a mí</option>
            <option value="sin_asignar">Sin asignar</option>
          </select>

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

          <select
            value={filtroPrioridad}
            onChange={(e) => setFiltroPrioridad(e.target.value)}
            className="h-10 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="Todas">Todas las prioridades</option>
            {PRIORIDADES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Contenido */}
        {cargando ? (
          <div className="px-5 py-16 text-center text-sm text-slate-500">
            Cargando bandeja de tickets...
          </div>
        ) : errorCarga ? (
          <div className="px-5 py-16 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-500" />
            <p className="font-medium text-slate-800">{errorCarga}</p>
            <button
              onClick={recargar}
              className="mt-3 text-sm font-medium text-blue-700 hover:underline"
            >
              Reintentar
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Inbox size={34} className="mx-auto mb-3 text-slate-300" />
            <p className="font-medium text-slate-800">
              No hay tickets que coincidan
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Ajusta los filtros de búsqueda para ver más resultados.
            </p>
          </div>
        ) : (
          <div>
            {tickets.map((ticket) => {
              const estado = normalizarEstadoTicket(ticket.estado);
              return (
                <button
                  key={ticket.id}
                  onClick={() => abrirTicket(ticket)}
                  className="group flex w-full flex-col gap-3 border-b border-slate-100 px-5 py-4 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-slate-500">
                        #{ticket.numero}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium ${
                          CLASES_PRIORIDAD[ticket.prioridad] ??
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {ticket.prioridad}
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs font-medium text-slate-600">
                        {ticket.agenteNombre
                          ? `Agente: ${ticket.agenteNombre}`
                          : "Sin asignar"}
                      </span>
                    </div>

                    <h3 className="truncate text-sm font-medium text-slate-900 group-hover:text-blue-700">
                      {ticket.asunto}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {ticket.modulo} · Creado {fecha(ticket.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <EstadoChip estado={estado} />
                    <ChevronRight
                      size={17}
                      className="text-slate-400 group-hover:text-blue-700"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

// -----------------------------------------------------------------------------
// VISTA DETALLE Y GESTIÓN DEL TICKET (AGENTE)
// -----------------------------------------------------------------------------

function VistaDetalleAgente({ ticket, miId, volver, onActualizar }) {
  const [respuesta, setRespuesta] = useState("");
  const [estadoPostRespuesta, setEstadoPostRespuesta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [procesandoAccion, setProcesandoAccion] = useState(false);
  const [error, setError] = useState("");

  const estado = normalizarEstadoTicket(ticket.estado);
  const esActivo = ESTADOS_ACTIVOS.includes(estado);
  const esMio = String(ticket.agente_id) === String(miId);
  const mensajes = ticket.comentarios ?? [];

  const handleTomarTicket = async () => {
    if (procesandoAccion) return;
    setProcesandoAccion(true);
    setError("");
    try {
      const actualizado = await asignarTicket(ticket.id);
      onActualizar(actualizado);
    } catch (err) {
      setError(err.message || "No se pudo asignar el ticket.");
    } finally {
      setProcesandoAccion(false);
    }
  };

  const handleCambiarEstado = async (nuevoEstado) => {
    if (!nuevoEstado || nuevoEstado === estado || procesandoAccion) return;
    setProcesandoAccion(true);
    setError("");
    try {
      const actualizado = await cambiarEstadoTicket(ticket.id, nuevoEstado);
      onActualizar(actualizado);
    } catch (err) {
      setError(err.message || "No se pudo cambiar el estado.");
    } finally {
      setProcesandoAccion(false);
    }
  };

  const handleResponder = async (e) => {
    e.preventDefault();
    if (respuesta.trim().length < 10 || enviando) return;

    setEnviando(true);
    setError("");
    try {
      const actualizado = await responderComoAgente(ticket.id, {
        contenido: respuesta.trim(),
        nuevoEstado: estadoPostRespuesta || undefined,
      });
      onActualizar(actualizado);
      setRespuesta("");
      setEstadoPostRespuesta("");
    } catch (err) {
      setError(err.message || "No se pudo enviar la respuesta.");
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
        Volver a la bandeja
      </button>

      {error && (
        <div className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Columna izquierda: Descripción + Conversación + Formulario */}
        <section className="min-w-0 border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-slate-500">
                #{ticket.numero}
              </span>
              <EstadoChip estado={estado} />
              <span
                className={`inline-flex px-2 py-0.5 text-xs font-medium ${
                  CLASES_PRIORIDAD[ticket.prioridad] ??
                  "bg-slate-100 text-slate-600"
                }`}
              >
                {ticket.prioridad}
              </span>
            </div>

            <h1 className="text-xl font-semibold text-slate-900">
              {ticket.asunto}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {ticket.modulo} · {ticket.funcionalidad || "General"}
            </p>
          </div>

          {/* Descripción original */}
          <div className="border-b border-slate-200 px-6 py-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Descripción del cliente
            </p>
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {ticket.descripcion}
            </p>
          </div>

          {/* Historial de mensajes */}
          <div className="px-6 py-6">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquare size={16} />
              Conversación ({mensajes.length})
            </h2>

            {mensajes.length === 0 ? (
              <p className="py-4 text-sm text-slate-500">
                Aún no hay mensajes en este ticket.
              </p>
            ) : (
              <div className="space-y-5">
                {mensajes.map((m, idx) => {
                  const esSoporte =
                    m.autorRol === "agente" || m.autorRol === "admin";
                  return (
                    <div
                      key={m._id ?? idx}
                      className={`border p-4 ${
                        esSoporte
                          ? "border-blue-100 bg-blue-50/40"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center bg-slate-200 text-xs font-semibold text-slate-700">
                            {iniciales(m.autorNombre)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">
                              {m.autorNombre}
                              {esSoporte && (
                                <span className="ml-2 bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-blue-800">
                                  Soporte
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">
                              {fecha(m.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {m.contenido}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Caja de respuesta del agente */}
          {esActivo && (
            <form
              onSubmit={handleResponder}
              className="border-t border-slate-200 bg-slate-50 px-6 py-5"
            >
              <label className="mb-2 block text-sm font-medium text-slate-800">
                Responder al cliente
              </label>
              <textarea
                rows={4}
                maxLength={1000}
                value={respuesta}
                onChange={(e) => setRespuesta(e.target.value)}
                placeholder="Escribe la solución, diagnóstico o solicitud de información adicional..."
                className="w-full border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />

              <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-slate-600">
                    Al enviar, cambiar estado a:
                  </label>
                  <select
                    value={estadoPostRespuesta}
                    onChange={(e) => setEstadoPostRespuesta(e.target.value)}
                    className="h-9 border border-slate-200 bg-white px-2.5 text-xs outline-none focus:border-blue-500"
                  >
                    <option value="">Mantener ({estado})</option>
                    <option value="En Proceso">En Proceso</option>
                    <option value="En Espera del Cliente">
                      En Espera del Cliente
                    </option>
                    <option value="Resuelto">Resuelto</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={respuesta.trim().length < 10 || enviando}
                  className="inline-flex items-center justify-center gap-2 bg-[#002552] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#00366F] disabled:opacity-50"
                >
                  <Send size={15} />
                  {enviando ? "Enviando..." : "Enviar respuesta"}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                {respuesta.trim().length} / 1000 · mínimo 10 caracteres
              </p>
            </form>
          )}
        </section>

        {/* Columna derecha: Acciones y Metadatos */}
        <aside className="space-y-5">
          {/* Gestión rápida */}
          <div className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Gestión del caso
              </h3>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div>
                <p className="mb-1.5 text-xs text-slate-500">Responsable</p>
                <p className="text-sm font-medium text-slate-800">
                  {ticket.agenteNombre || "Sin asignar"}
                </p>

                {!esMio && esActivo && (
                  <button
                    type="button"
                    onClick={handleTomarTicket}
                    disabled={procesandoAccion}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-2 border border-blue-600 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                  >
                    <UserCheck size={15} />
                    {ticket.agente_id ? "Reasignarme este ticket" : "Tomar ticket"}
                  </button>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4">
                <label className="mb-1.5 block text-xs text-slate-500">
                  Cambiar estado manualmente
                </label>
                <select
                  value={estado}
                  disabled={procesandoAccion}
                  onChange={(e) => handleCambiarEstado(e.target.value)}
                  className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
                >
                  {ESTADOS_TICKET.map((est) => (
                    <option key={est} value={est}>
                      {est}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Ficha técnica */}
          <div className="border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Detalles del ticket
              </h3>
            </div>

            <div className="space-y-3.5 px-5 py-5 text-sm">
              <div>
                <p className="text-xs text-slate-500">Tipo de reporte</p>
                <p className="font-medium text-slate-800">
                  {ticket.tipoReporte || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Módulo</p>
                <p className="font-medium text-slate-800">
                  {ticket.modulo || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Funcionalidad</p>
                <p className="font-medium text-slate-800">
                  {ticket.funcionalidad || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Fecha de creación</p>
                <p className="font-medium text-slate-800">
                  {fecha(ticket.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// COMPONENTE AUXILIAR INDICADOR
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
