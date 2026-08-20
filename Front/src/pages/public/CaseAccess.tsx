import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Field, inputClass } from "../../components/ui/Field";
import { accessCase } from "../../api/reports";
import { apiErrorMessage } from "../../api/client";
import { useCaseAuthStore } from "../../store/caseAuthStore";

export function CaseAccess() {
  const navigate = useNavigate();
  const setCase = useCaseAuthStore((s) => s.setCase);
  const [trackingId, setTrackingId] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = await accessCase(trackingId.trim(), accessKey.trim());
      setCase(token, trackingId.trim());
      navigate("/canal-etico/buzon");
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo acceder. Verifica los datos ingresados."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Consultar una denuncia</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Número de caso" htmlFor="tracking_id" required>
            <input
              id="tracking_id"
              className={inputClass}
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              required
            />
          </Field>
          <Field label="Clave privada" htmlFor="access_key" required>
            <input
              id="access_key"
              type="password"
              className={inputClass}
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              required
            />
          </Field>
          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Verificando…" : "Acceder al Buzón Seguro"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
