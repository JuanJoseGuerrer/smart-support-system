import { Menu, X, Bell, CircleHelp } from "lucide-react";


const iconButton = `relative flex h-10 w-10 items-center justify-center rounded-sm
  text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-brand`;

function getInitials(name) {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export default function Topbar({
  currentUser,
  notificationCount = 0,
  menuOpen = false,
  onToggleMenu,
  onHelpClick,
  onNotificationsClick,
  onProfileClick,
}) {
  const badgeText = notificationCount > 9 ? "9+" : String(notificationCount);
  const notificationsLabel =
    notificationCount > 0
      ? `Notificaciones, ${notificationCount} sin leer`
      : "Notificaciones";

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 flex h-16 items-center gap-3
                 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-xl md:px-6"
    >
      {/* Hamburguesa: solo en pantallas pequeñas, donde el sidebar está oculto */}
      <button
        type="button"
        onClick={onToggleMenu}
        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={menuOpen}
        aria-controls="sidebar"
        className={`${iconButton} md:hidden`}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Marca */}
      <div className="flex items-center gap-2.5">
        <div
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-sm
                     bg-teal-brand-dark font-bold text-white"
        >
          H
        </div>
        <span className="hidden font-semibold text-navy sm:inline">Helpdesk</span>
      </div>

      {/* Acciones a la derecha */}
      <div className="ml-auto flex items-center gap-1 md:gap-2">
        <button
          type="button"
          onClick={onHelpClick}
          aria-label="Ayuda"
          className={iconButton}
        >
          <CircleHelp size={21} />
        </button>

        <button
          type="button"
          onClick={onNotificationsClick}
          aria-label={notificationsLabel}
          className={iconButton}
        >
          <Bell size={21} />
          {notificationCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center
                         justify-center rounded-full bg-teal-brand-dark px-1
                         text-[10px] font-semibold leading-none text-white"
            >
              {badgeText}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onProfileClick}
          aria-label={currentUser?.name ? `Mi perfil, ${currentUser.name}` : "Mi perfil"}
          className="ml-1 flex h-10 w-10 items-center justify-center rounded-full
                     border border-slate-200 text-sm font-semibold text-teal-brand-dark
                     transition-colors hover:bg-slate-100
                     focus-visible:outline-none focus-visible:ring-2
                     focus-visible:ring-teal-brand"
        >
          {getInitials(currentUser?.name)}
        </button>
      </div>
    </header>
  );
}
