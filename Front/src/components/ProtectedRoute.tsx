import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAdminAuthStore } from "../store/adminAuthStore";
import { fetchMe } from "../api/auth";
import type { UserRole } from "../types";

export function ProtectedRoute({ allowedRoles }: { allowedRoles?: UserRole[] }) {
  const { accessToken, user, setUser, logout } = useAdminAuthStore();
  const [checking, setChecking] = useState(!user);

  useEffect(() => {
    if (accessToken && !user) {
      fetchMe()
        .then(setUser)
        .catch(() => logout())
        .finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  if (!accessToken) return <Navigate to="/admin/login" replace />;
  if (checking) return <div className="p-8 text-center text-sm text-slate-500">Cargando…</div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div className="p-8 text-sm text-red-600">No tienes permisos para ver esta sección.</div>;
  }

  return <Outlet />;
}
