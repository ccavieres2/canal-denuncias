import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Field, inputClass } from "../../components/ui/Field";
import { setup2FA, enable2FA } from "../../api/auth";
import { apiErrorMessage } from "../../api/client";
import { useAdminAuthStore } from "../../store/adminAuthStore";

export function Security() {
  const { user, setUser } = useAdminAuthStore();
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setSuccess(false);
  }, [user?.totp_enabled]);

  async function startSetup() {
    setError(null);
    try {
      const { otpauth_url } = await setup2FA();
      const dataUrl = await QRCode.toDataURL(otpauth_url);
      setQrDataUrl(dataUrl);
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo iniciar la configuración de 2FA."));
    }
  }

  async function handleEnable(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await enable2FA(code);
      if (user) setUser({ ...user, totp_enabled: true });
      setSuccess(true);
      setQrDataUrl(null);
    } catch (err) {
      setError(apiErrorMessage(err, "Código inválido."));
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Seguridad de mi cuenta</h1>
      <Card className="space-y-4">
        <div>
          <h2 className="font-medium text-slate-900">Doble factor de autenticación (2FA)</h2>
          <p className="mt-1 text-sm text-slate-600">
            Estado actual:{" "}
            <span className={user?.totp_enabled ? "text-emerald-700" : "text-amber-700"}>
              {user?.totp_enabled ? "Habilitado" : "No habilitado"}
            </span>
          </p>
        </div>

        {!user?.totp_enabled && !qrDataUrl && <Button onClick={startSetup}>Configurar 2FA</Button>}

        {qrDataUrl && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Escanea este código con Google Authenticator u otra app compatible, luego ingresa el código generado.
            </p>
            <img src={qrDataUrl} alt="Código QR para configurar 2FA" className="h-40 w-40" />
            <form onSubmit={handleEnable} className="flex items-end gap-3">
              <Field label="Código de verificación" htmlFor="totp-code" required>
                <input id="totp-code" className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} required />
              </Field>
              <Button type="submit">Habilitar</Button>
            </form>
          </div>
        )}

        {success && <p className="text-sm text-emerald-700">2FA habilitado correctamente.</p>}
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </Card>
    </div>
  );
}
