import {
  House,
  Ticket
} from "lucide-react";

export const SIDEBAR_ITEMS = [
  {
    label: "Inicio",
    path: "/portal/home",
    icon: House,
    roles: ["Cliente", "Agente de Soporte", "Auditor", "Administrador"],
    end: true,
  },
  {
    label: "Mis tickets",
    path: "/portal/tickets",
    icon: Ticket,
    roles: ["Cliente"],
  },

];

export const ROLES = {
  CLIENTE: "Cliente",
  AGENTE: "Agente de Soporte",
  ADMIN: "Administrador",
  AUDITOR: "Auditor",
};