import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { StatusBadge } from "../../components/ui/Badge";
import { inputClass } from "../../components/ui/Field";
import { listAdminReports, fetchAdminCategories, type ReportFilters } from "../../api/admin";
import type { Category, ReportAdminListItem } from "../../types";
import { STATUS_LABELS } from "../../types";
import { formatDateTime } from "../../lib/utils";

export function Dashboard() {
  const [reports, setReports] = useState<ReportAdminListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState<ReportFilters>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    listAdminReports(filters)
      .then(setReports)
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Bandeja de casos</h1>

      <Card className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <input
          placeholder="Buscar por número de caso"
          className={inputClass}
          onChange={(e) => setFilters((f) => ({ ...f, tracking_id: e.target.value || undefined }))}
        />
        <select
          className={inputClass}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value || undefined }))}
        >
          <option value="">Todos los estados</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          className={inputClass}
          onChange={(e) =>
            setFilters((f) => ({ ...f, category_id: e.target.value ? Number(e.target.value) : undefined }))
          }
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Empresa"
          className={inputClass}
          onChange={(e) => setFilters((f) => ({ ...f, company: e.target.value || undefined }))}
        />
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Caso</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Empresa</th>
              <th className="px-4 py-3">Riesgo</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Cargando…
                </td>
              </tr>
            )}
            {!loading && reports.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  No hay casos que coincidan con los filtros.
                </td>
              </tr>
            )}
            {reports.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-mono">{r.tracking_id}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.status} label={STATUS_LABELS[r.status]} />
                </td>
                <td className="px-4 py-3">{r.company || "—"}</td>
                <td className="px-4 py-3">
                  {r.immediate_risk ? <span className="font-medium text-red-600">Sí</span> : "No"}
                </td>
                <td className="px-4 py-3">{formatDateTime(r.created_at)}</td>
                <td className="px-4 py-3">
                  <Link to={`/admin/casos/${r.id}`} className="font-medium text-slate-900 underline">
                    Ver expediente
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
