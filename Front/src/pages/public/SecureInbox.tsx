import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/Badge";
import { useCaseAuthStore } from "../../store/caseAuthStore";
import { fetchMyCase, sendMyMessage, uploadPublicAttachment, downloadMyAttachment } from "../../api/reports";
import { apiErrorMessage } from "../../api/client";
import type { ReportPublicOut } from "../../types";
import { STATUS_LABELS } from "../../types";
import { formatDateTime } from "../../lib/utils";

export function SecureInbox() {
  const { caseToken, trackingId, clearCase } = useCaseAuthStore();
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportPublicOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      const data = await fetchMyCase();
      setReport(data);
    } catch (err) {
      setError(apiErrorMessage(err, "Tu sesión expiró. Vuelve a ingresar tu número de caso y clave."));
    }
  }

  useEffect(() => {
    if (caseToken) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseToken]);

  if (!caseToken) {
    return <Navigate to="/canal-etico/consultar" replace />;
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      await sendMyMessage(reply.trim());
      setReply("");
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo enviar el mensaje."));
    } finally {
      setSending(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadPublicAttachment(file);
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo subir el archivo."));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDownload(id: number, filename: string) {
    const blob = await downloadMyAttachment(id);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExit() {
    clearCase();
    navigate("/canal-etico");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Buzón Seguro · {trackingId}</h1>
        <Button variant="ghost" onClick={handleExit}>
          Salir
        </Button>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      )}

      {report && (
        <>
          <Card className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">Estado actual</p>
              <div className="mt-1">
                <StatusBadge status={report.status} label={STATUS_LABELS[report.status]} />
              </div>
            </div>
            <p className="text-xs text-slate-500">Última actualización: {formatDateTime(report.updated_at)}</p>
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold text-slate-900">Mensajes</h2>
            <div className="max-h-96 space-y-3 overflow-y-auto">
              {report.messages.length === 0 && (
                <p className="text-sm text-slate-500">Aún no hay mensajes en este caso.</p>
              )}
              {report.messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-lg p-3 text-sm ${
                    m.sender_type === "admin" ? "bg-slate-100 text-slate-900" : "ml-auto bg-slate-900 text-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{m.content}</p>
                  <p className="mt-1 text-[10px] opacity-70">{formatDateTime(m.created_at)}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleReply} className="mt-4 flex gap-2">
              <label htmlFor="reply" className="sr-only">
                Escribe un mensaje
              </label>
              <input
                id="reply"
                className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Escribe un mensaje…"
              />
              <Button type="submit" disabled={sending}>
                Enviar
              </Button>
            </form>
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold text-slate-900">Archivos</h2>
            <ul className="space-y-2">
              {report.attachments.map((a) => (
                <li key={a.id} className="flex items-center justify-between text-sm">
                  <span className="truncate">{a.original_filename}</span>
                  <button
                    className="text-slate-700 underline hover:text-slate-900"
                    onClick={() => handleDownload(a.id, a.original_filename)}
                  >
                    Descargar
                  </button>
                </li>
              ))}
              {report.attachments.length === 0 && <p className="text-sm text-slate-500">Sin archivos.</p>}
            </ul>
            <label htmlFor="new-attachment" className="mt-4 block text-sm font-medium text-slate-800">
              Adjuntar nuevo archivo
            </label>
            <input id="new-attachment" ref={fileInputRef} type="file" className="mt-1 text-sm" onChange={handleFileUpload} />
          </Card>
        </>
      )}
    </div>
  );
}
