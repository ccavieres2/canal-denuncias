import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/Badge";
import { inputClass } from "../../components/ui/Field";
import {
  getAdminReport,
  updateReportStatus,
  updateReportNotes,
  assignReport,
  sendAdminMessage,
  uploadAdminAttachment,
  downloadAdminAttachment,
  listInvestigators,
} from "../../api/admin";
import { apiErrorMessage } from "../../api/client";
import type { ReportAdminDetail } from "../../types";
import { STATUS_LABELS } from "../../types";
import type { ReportStatus } from "../../types";
import { formatDateTime } from "../../lib/utils";
import { useAdminAuthStore } from "../../store/adminAuthStore";

export function CaseDetail() {
  const { id } = useParams();
  const reportId = Number(id);
  const user = useAdminAuthStore((s) => s.user);

  const [report, setReport] = useState<ReportAdminDetail | null>(null);
  const [investigators, setInvestigators] = useState<{ id: number; full_name: string }[]>([]);
  const [notes, setNotes] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canManage = user && ["receptor", "supervisor", "investigador"].includes(user.role);
  const canAssign = user && ["receptor", "supervisor"].includes(user.role);

  async function load() {
    try {
      const data = await getAdminReport(reportId);
      setReport(data);
      setNotes(data.internal_notes || "");
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo cargar el caso."));
    }
  }

  useEffect(() => {
    load();
    if (canAssign) {
      listInvestigators().then(setInvestigators).catch(() => setInvestigators([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportId]);

  async function handleStatusChange(status: ReportStatus) {
    try {
      const updated = await updateReportStatus(reportId, status);
      setReport(updated);
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo cambiar el estado."));
    }
  }

  async function handleSaveNotes() {
    try {
      const updated = await updateReportNotes(reportId, notes);
      setReport(updated);
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudieron guardar las notas."));
    }
  }

  async function handleAssign(assignedToId: number | null) {
    try {
      const updated = await assignReport(reportId, assignedToId);
      setReport(updated);
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo asignar el caso."));
    }
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    try {
      await sendAdminMessage(reportId, reply.trim());
      setReply("");
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo enviar el mensaje."));
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadAdminAttachment(reportId, file);
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo subir el archivo."));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDownload(attachmentId: number, filename: string) {
    const blob = await downloadAdminAttachment(reportId, attachmentId);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (error && !report) {
    return <p className="text-sm text-red-600">{error}</p>;
  }
  if (!report) {
    return <p className="text-sm text-slate-500">Cargando…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Expediente {report.tracking_id}</h1>
        <StatusBadge status={report.status} label={STATUS_LABELS[report.status]} />
      </div>

      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="space-y-3">
            <h2 className="font-semibold text-slate-900">Información de la denuncia</h2>
            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <Info label="Modalidad" value={report.is_anonymous ? "Anónima" : "Identificada"} />
              {!report.is_anonymous && (
                <>
                  <Info label="Denunciante" value={report.reporter_name || "—"} />
                  <Info label="Correo" value={report.reporter_email || "—"} />
                  <Info label="Teléfono" value={report.reporter_phone || "—"} />
                  <Info label="Relación" value={report.reporter_relation || "—"} />
                </>
              )}
              <Info label="Empresa / Área" value={[report.company, report.branch, report.area].filter(Boolean).join(" / ") || "—"} />
              <Info label="Fecha de los hechos" value={report.incident_date || "—"} />
              <Info label="Lugar" value={report.location || "—"} />
              <Info label="Riesgo inmediato" value={report.immediate_risk ? "Sí" : "No"} />
              <Info label="Reporte previo" value={report.previous_report ? "Sí" : "No"} />
            </dl>
            <div className="min-w-0">
              <p className="text-xs uppercase text-slate-500">Descripción</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-900">{report.description}</p>
            </div>
            {report.involved_persons && (
              <div className="min-w-0">
                <p className="text-xs uppercase text-slate-500">Involucrados</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-900">{report.involved_persons}</p>
              </div>
            )}
            {report.witnesses && (
              <div className="min-w-0">
                <p className="text-xs uppercase text-slate-500">Testigos</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-900">{report.witnesses}</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold text-slate-900">Chat seguro con el denunciante</h2>
            <div className="max-h-80 space-y-3 overflow-y-auto">
              {report.messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-lg p-3 text-sm ${
                    m.sender_type === "reporter" ? "bg-slate-100 text-slate-900" : "ml-auto bg-slate-900 text-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{m.content}</p>
                  <p className="mt-1 text-[10px] opacity-70">{formatDateTime(m.created_at)}</p>
                </div>
              ))}
              {report.messages.length === 0 && <p className="text-sm text-slate-500">Sin mensajes aún.</p>}
            </div>
            {canManage && (
              <form onSubmit={handleReply} className="mt-4 flex gap-2">
                <label htmlFor="admin-reply" className="sr-only">Mensaje</label>
                <input id="admin-reply" className={inputClass} value={reply} onChange={(e) => setReply(e.target.value)} />
                <Button type="submit">Enviar</Button>
              </form>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold text-slate-900">Archivos adjuntos</h2>
            <ul className="space-y-2 text-sm">
              {report.attachments.map((a) => (
                <li key={a.id} className="flex items-center justify-between">
                  <span className="truncate">{a.original_filename}</span>
                  <button className="text-slate-700 underline" onClick={() => handleDownload(a.id, a.original_filename)}>
                    Descargar
                  </button>
                </li>
              ))}
              {report.attachments.length === 0 && <p className="text-slate-500">Sin archivos.</p>}
            </ul>
            {canManage && (
              <div className="mt-4">
                <label htmlFor="admin-attachment" className="text-sm font-medium text-slate-800">
                  Adjuntar archivo
                </label>
                <input id="admin-attachment" ref={fileInputRef} type="file" className="mt-1 block text-sm" onChange={handleUpload} />
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          {canManage && (
            <Card className="space-y-3">
              <h2 className="font-semibold text-slate-900">Estado del caso</h2>
              <select
                className={inputClass}
                value={report.status}
                onChange={(e) => handleStatusChange(e.target.value as ReportStatus)}
              >
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Card>
          )}

          {canAssign && (
            <Card className="space-y-3">
              <h2 className="font-semibold text-slate-900">Asignar / derivar</h2>
              <select
                className={inputClass}
                value={report.assigned_to_id ?? ""}
                onChange={(e) => handleAssign(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Sin asignar</option>
                {investigators.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.full_name}
                  </option>
                ))}
              </select>
            </Card>
          )}

          {canManage && (
            <Card className="space-y-3">
              <h2 className="font-semibold text-slate-900">Notas internas</h2>
              <p className="text-xs text-slate-500">Estas notas nunca son visibles para el denunciante.</p>
              <textarea rows={6} className={inputClass} value={notes} onChange={(e) => setNotes(e.target.value)} />
              <Button onClick={handleSaveNotes} className="w-full">
                Guardar notas
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs uppercase text-slate-500">{label}</dt>
      <dd className="break-words text-slate-900">{value}</dd>
    </div>
  );
}
