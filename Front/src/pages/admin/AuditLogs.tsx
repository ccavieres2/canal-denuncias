import { useEffect, useState } from "react";
import { Card } from "../../components/ui/Card";
import { listAuditLogs } from "../../api/admin";
import type { AuditLogOut } from "../../types";
import { formatDateTime } from "../../lib/utils";

export function AuditLogs() {
  const [logs, setLogs] = useState<AuditLogOut[]>([]);

  useEffect(() => {
    listAuditLogs().then(setLogs).catch(() => setLogs([]));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Trazabilidad y auditoría</h1>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Acción</th>
              <th className="px-4 py-3">Entidad</th>
              <th className="px-4 py-3">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{formatDateTime(log.timestamp)}</td>
                <td className="px-4 py-3">{log.user_role || "—"}</td>
                <td className="px-4 py-3">{log.action}</td>
                <td className="px-4 py-3">
                  {log.entity_type}
                  {log.entity_id ? ` #${log.entity_id}` : ""}
                </td>
                <td className="px-4 py-3 text-slate-500">{log.details || "—"}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Sin registros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
