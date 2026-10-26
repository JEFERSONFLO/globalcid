import React from "react";
import { LogOut, Settings, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLogout } from "../../features/auth/auth/hooks/useLogout";
import type { UserResponse } from "../../services/user.me.service";

interface User {
  data: UserResponse;
}

export function UserMenu({ data }: User) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();

  const handleClosemenu = () => setOpen(false);

  React.useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        handleClosemenu();
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClosemenu();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const viewuser = () => {
    handleClosemenu();
    navigate("/perfil");
  };
  const config = () => {
    handleClosemenu();
    navigate("/settings");
  };
  const handleClose = () => {
    logout();
    handleClosemenu();
  };

  const itemClass =
    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:bg-slate-700";

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Abrir menú de usuario"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800"
      >
        <img
          className="h-8 w-8 rounded-full object-cover"
          src={
            data?.avatar ||
            "https://globalcid.vynacode.com/uploads/local/Files/default/default.png"
          }
          alt={`${data?.first_name ?? ""} ${data?.last_name ?? ""}`.trim() || "Usuario"}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Opciones de usuario"
          className="absolute right-0 top-full z-50 mt-3 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800"
        >
          <span
            aria-hidden="true"
            className="absolute -top-[5px] right-5 h-2.5 w-2.5 rotate-45 border-l border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"
          />
          <button type="button" role="menuitem" className={itemClass} onClick={viewuser}>
            <UserRound aria-hidden="true" size={18} />
            Perfil
          </button>
          <button type="button" role="menuitem" className={itemClass} onClick={config}>
            <Settings aria-hidden="true" size={18} />
            Configuración
          </button>
          <div className="my-1 border-t border-slate-200 dark:border-slate-700" role="separator" />
          <button
            type="button"
            role="menuitem"
            className={`${itemClass} text-red-600 hover:bg-red-50 focus-visible:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 dark:focus-visible:bg-red-950/30`}
            onClick={handleClose}
          >
            <LogOut aria-hidden="true" size={18} />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
