import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAdminAuthStore } from "../../store/adminAuthStore";
import { Button } from "../ui/Button";
import { ROLE_LABELS } from "../../types";
import { cn } from "../../lib/utils";

const NAV_ITEMS = [
  { to: "/admin/casos", label: "Bandeja de casos", roles: ["receptor", "supervisor", "investigador"] },
  { to: "/admin/usuarios", label: "Usuarios", roles: ["admin_tecnico"] },
  { to: "/admin/auditoria", label: "Auditoría", roles: ["auditor", "supervisor"] },
  { to: "/admin/seguridad", label: "Seguridad de mi cuenta", roles: ["admin_tecnico", "receptor", "investigador", "supervisor", "auditor"] },
];

export function AdminLayout() {
  const { user, logout } = useAdminAuthStore();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <span className="font-semibold text-slate-900">Backoffice · Canal de Denuncias</span>
          <div className="flex items-center justify-between gap-4 text-sm sm:justify-end">
            {user && (
              <span className="truncate text-slate-600">
                {user.full_name} · <span className="font-medium">{ROLE_LABELS[user.role]}</span>
              </span>
            )}
            <Button variant="secondary" onClick={handleLogout} className="shrink-0">
              Cerrar sesión
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:gap-6 sm:py-6 md:flex-row">
        <nav className="flex gap-1 overflow-x-auto pb-1 md:w-56 md:shrink-0 md:flex-col md:space-y-1 md:overflow-visible md:pb-0">
          {NAV_ITEMS.filter((item) => user && item.roles.includes(user.role)).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "block shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium",
                  isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-200"
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
