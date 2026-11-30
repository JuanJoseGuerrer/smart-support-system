import {
  House,
  Ticket,
  CreditCard,
  Headset,
  ShieldCheck,
  FileSearch,
} from "lucide-react";

export const ROLES = {
  CLIENTE: "Cliente",
  AGENTE: "Agente de Soporte",
  ADMINISTRADOR: "Administrador",
  AUDITOR: "Auditor",
};

export const RUTAS_INICIO_POR_ROL = {
  [ROLES.ADMINISTRADOR]: "/portal/admin",
  [ROLES.AGENTE]: "/portal/agente",
  [ROLES.AUDITOR]: "/portal/auditoria",
  [ROLES.CLIENTE]: "/portal/home",
};

const normalizarRol = (rol = "") => {
  const limpio = String(rol).trim().toLowerCase();
  if (limpio === "admin" || limpio === "administrador") {
    return ROLES.ADMINISTRADOR;
  }
  if (limpio === "agente de soporte" || limpio === "agente") {
    return ROLES.AGENTE;
  }
  if (limpio === "auditor") {
    return ROLES.AUDITOR;
  }
  if (limpio === "cliente") {
    return ROLES.CLIENTE;
  }
  return rol;
};

export const tieneRol = (rolesUsuario = [], rolesPermitidos = []) => {
  if (!Array.isArray(rolesUsuario) || !Array.isArray(rolesPermitidos)) {
    return false;
  }
  const normalizadosUsuario = rolesUsuario.map(normalizarRol);
  return rolesPermitidos.some((rol) =>
    normalizadosUsuario.includes(normalizarRol(rol))
  );
};

// Evalúa en orden de prioridad cuando el usuario tiene más de un rol en el array
export function obtenerRutaPorRol(roles = []) {
  if (!Array.isArray(roles) || roles.length === 0) {
    return "/login";
  }

  const normalizados = roles.map(normalizarRol);
  const prioridad = [
    ROLES.ADMINISTRADOR,
    ROLES.AGENTE,
    ROLES.AUDITOR,
    ROLES.CLIENTE,
  ];

  const rolEncontrado = prioridad.find((rol) => normalizados.includes(rol));
  return rolEncontrado ? RUTAS_INICIO_POR_ROL[rolEncontrado] : "/login";
}

export const SIDEBAR_ITEMS = [
  {
    label: "Inicio",
    path: "/portal/home",
    icon: House,
    roles: [ROLES.CLIENTE],
    end: true,
  },
  {
    label: "Mis tickets",
    path: "/portal/tickets",
    icon: Ticket,
    roles: [ROLES.CLIENTE],
  },
  {
    label: "Mi suscripción",
    path: "/portal/suscripcion",
    icon: CreditCard,
    roles: [ROLES.CLIENTE],
  },
  {
    label: "Mesa de trabajo",
    path: "/portal/agente",
    icon: Headset,
    roles: [ROLES.AGENTE],
    end: true,
  },
  {
    label: "Administración",
    path: "/portal/admin",
    icon: ShieldCheck,
    roles: [ROLES.ADMINISTRADOR],
    end: true,
  },
  {
    label: "Auditoría",
    path: "/portal/auditoria",
    icon: FileSearch,
    roles: [ROLES.AUDITOR],
    end: true,
  },
];
