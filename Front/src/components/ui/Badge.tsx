import { cn } from "../../lib/utils";
import type { ReportStatus } from "../../types";

const STATUS_STYLES: Record<ReportStatus, string> = {
  recibida: "bg-blue-100 text-blue-800",
  en_evaluacion: "bg-amber-100 text-amber-800",
  en_investigacion: "bg-purple-100 text-purple-800",
  antecedentes_solicitados: "bg-orange-100 text-orange-800",
  investigacion_finalizada: "bg-emerald-100 text-emerald-800",
  cerrada: "bg-slate-200 text-slate-700",
};

export function StatusBadge({ status, label }: { status: ReportStatus; label: string }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_STYLES[status])}>
      {label}
    </span>
  );
}
