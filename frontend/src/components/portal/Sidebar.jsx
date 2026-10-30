import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { LogOut } from "lucide-react";
import { SIDEBAR_ITEMS } from "../../config/sidebarMenu";

const noop = () => {};

export default function Sidebar({
  userRole,
  currentUser,
  onLogout,
  mobileOpen = false,
  onMobileClose = noop,
}) {
  const [expanded, setExpanded] = useState(false);

  // Acepta un rol o varios (para empleados con más de un rol en el futuro)
  const roles = Array.isArray(userRole) ? userRole : [userRole];
  const visibleItems = SIDEBAR_ITEMS.filter((item) =>
    item.roles.some((role) => roles.includes(role))
  
  );

  console.log("userRole recibido:", userRole);
console.log("catálogo:", SIDEBAR_ITEMS.map((i) => ({ label: i.label, roles: i.roles })));
console.log("ítems visibles:", visibleItems.length);

  // En móvil mostramos siempre las etiquetas; en escritorio, solo si está expandido
  const showLabels = expanded || mobileOpen;
  const labelFade = `transition-opacity duration-200 ${
    showLabels ? "opacity-100" : "opacity-0"
  }`;

  const initial = currentUser?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  // Escape cierra el menú móvil
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onMobileClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onMobileClose]);

  // Si la ventana crece hasta escritorio con el menú móvil abierto, lo cerramos
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => {
      if (e.matches) onMobileClose();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [onMobileClose]);

  return (
    <>
      {/* Fondo oscuro detrás del menú móvil: al tocarlo se cierra */}
      {mobileOpen && (
        <div
          className="fixed inset-x-0 bottom-0 top-16 z-30 bg-navy/50 md:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="sidebar"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={(e) => {
          // Solo expandir con foco de teclado, no al hacer clic con el mouse
          if (e.target.matches(":focus-visible")) setExpanded(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
        }}
        className={`
          fixed bottom-0 left-0 top-16 z-40 flex w-64 flex-col
          border-r border-white/20
          bg-linear-to-b from-navy/95 via-lagoon/95 to-teal-brand-dark/95
          backdrop-blur-xl
          transition-[width,transform,visibility] duration-200 ease-in-out
          ${mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"}
          md:visible md:translate-x-0
          ${expanded ? "md:w-64" : "md:w-20"}
        `}
      >
        {/* Navegación: cada fila = celda de icono de 56px (icono centrado) + etiqueta */}
        <nav
          aria-label="Navegación principal"
          className="flex-1 space-y-2 overflow-x-hidden overflow-y-auto p-3"
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.id ?? item.path}
                to={item.path}
                end={item.end}
                title={showLabels ? undefined : item.label}
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `relative flex h-12 items-center overflow-hidden rounded-sm
                   transition-colors
                   focus-visible:outline-none focus-visible:ring-2
                   focus-visible:ring-mint focus-visible:ring-inset
                   ${
                     isActive
                       ? "bg-white/15 font-semibold text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-sm before:bg-mint"
                       : "text-white/90 hover:bg-white/10 hover:text-white"
                   }`
                }
              >
                <span className="flex w-14 shrink-0 items-center justify-center">
                  <Icon size={22} />
                </span>
                <span className={`whitespace-nowrap pr-4 ${labelFade}`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Pie: usuario + cerrar sesión */}
        <div className="shrink-0 border-t border-white/15 p-3">
          <div className="flex items-center overflow-hidden py-1">
            <div className="flex w-14 shrink-0 items-center justify-center">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full
                           bg-white/20 font-semibold text-white"
              >
                {initial}
              </div>
            </div>

            <div className={`min-w-0 flex-1 pr-2 ${labelFade}`}>
              <p className="truncate text-sm font-medium text-white">
                {currentUser?.name ?? "Usuario"}
              </p>
              <p className="truncate text-xs text-white">
                {currentUser?.email ?? ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title={showLabels ? undefined : "Cerrar sesión"}
            className="mt-1 flex h-11 w-full items-center overflow-hidden rounded-sm
                       text-white/90 transition-colors hover:bg-white/10 hover:text-white
                       focus-visible:outline-none focus-visible:ring-2
                       focus-visible:ring-mint focus-visible:ring-inset"
          >
            <span className="flex w-14 shrink-0 items-center justify-center">
              <LogOut size={21} />
            </span>
            <span className={`whitespace-nowrap pr-4 ${labelFade}`}>
              Cerrar sesión
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}




{/*

import {useState} from 'react'
import { NavLink } from 'react-router'
import { Menu, X, LogOut } from "lucide-react";
import { SIDEBAR_ITEMS } from "../../config/sidebarMenu";


export default function Sidebar({userRole, currentUser, onLogout}){
    
    const [expanded, setExpanded] = useState(false);

    const visibleItems = SIDEBAR_ITEMS.filter((item) => 
        item.roles.includes(userRole)
    )
    
    return(
        <aside
            onMouseEnter={() => setExpanded(true)}
            onMouseLeave={() => setExpanded(false)}

            className={`
                fixed inset-y-0 left-0 z-40 flex flex-col
                border-r border-slate-200 bg-white
                transition-all duration-200 ease-in-out
                ${expanded ? "w-64" : "w-20"}
            `}
        >
            <div className="flex h-16 items-center gap-3 overflow-hidden
                            border-b border-slate-200 px-6">
                <div className="flex h-8 w-8 shrink-0 items-center
                                justify-center rounded-lg bg-blue-600
                                font-bold text-white">
                    H
                </div>
                <span
                    className={`whitespace-nowrap font-semibold text-slate-800
                    ${expanded ? "opacity-100" : "opacity-0"}`}
                >
                    Helpdesk
                </span>
                         
            </div>

            <nav
                aria-label="Navegación principal"
                className="flex-1 space-y-2 overflow-x-hidden overflow-y-auto p-3"
            >
                {visibleItems.map((item) => {
                    const Icon = item.icon;

                    return (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.end}
                        title={expanded ? undefined : item.label}
                        className={({ isActive }) =>
                        `flex h-12 items-center gap-4 overflow-hidden
                        rounded-lg px-4 transition-colors
                        ${
                            isActive
                            ? "bg-blue-50 text-blue-700 font-semibold"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`
                        }
                    >
                        <Icon className="shrink-0" size={22} />

                        <span
                        className={`whitespace-nowrap transition-opacity
                            ${expanded ? "opacity-100" : "opacity-0"}`}
                        >
                        {item.label}
                        </span>
                    </NavLink>
                    );
                })}
            </nav>
            <div className="border-t border-slate-200 p-3">
                <div className="flex items-center gap-3 overflow-hidden p-2">
                    <div className="flex h-9 w-9 shrink-0 items-center
                                    justify-center rounded-full bg-slate-200
                                    font-semibold text-slate-700">
                        {currentUser.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div
                        className={`min-w-0 flex-1
                        ${expanded ? "opacity-100" : "opacity-0"}`}
                    >
                    <p className="truncate text-sm font-medium text-slate-800">
                        {currentUser.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                        {currentUser.email}
                    </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onLogout}
                    title={expanded ? undefined : "Cerrar sesión"}
                    className="flex h-11 w-full items-center gap-4
                              overflow-hidden rounded-lg px-4 text-slate-600
                              hover:bg-red-50 hover:text-red-600"
                >
                    <LogOut className="shrink-0" size={21} />
                    <span
                        className={`whitespace-nowrap
                        ${expanded ? "opacity-100" : "opacity-0"}`}
                    >
                        Cerrar sesión
                    </span>
                </button>
            </div>
        </aside>
    )
}

*/}