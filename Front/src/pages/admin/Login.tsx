import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Field, inputClass } from "../../components/ui/Field";
import { login, verify2FA, fetchMe } from "../../api/auth";
import { apiErrorMessage } from "../../api/client";
import { useAdminAuthStore } from "../../store/adminAuthStore";

export function Login() {
  const navigate = useNavigate();
  const setSession = useAdminAuthStore((s) => s.setSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function finishLogin(accessToken: string) {
    useAdminAuthStore.setState({ accessToken });
    const user = await fetchMe();
    setSession(accessToken, user);
    navigate("/admin/casos");
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.requires_2fa && result.temp_token) {
        setTempToken(result.temp_token);
      } else if (result.access_token) {
        await finishLogin(result.access_token);
      }
    } catch (err) {
      setError(apiErrorMessage(err, "Credenciales inválidas."));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!tempToken) return;
    setError(null);
    setLoading(true);
    try {
      const result = await verify2FA(tempToken, code);
      await finishLogin(result.access_token);
    } catch (err) {
      setError(apiErrorMessage(err, "Código 2FA inválido."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <Card className="w-full max-w-sm">
        <h1 className="mb-6 text-lg font-semibold text-slate-900">Acceso Backoffice</h1>

        {!tempToken ? (
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <Field label="Correo corporativo" htmlFor="email" required>
              <input
                id="email"
                type="email"
                className={inputClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field label="Contraseña" htmlFor="password" required>
              <input
                id="password"
                type="password"
                className={inputClass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Ingresando…" : "Ingresar"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4" noValidate>
            <Field label="Código de verificación (2FA)" htmlFor="code" required hint="Ingresa el código de tu app de autenticación">
              <input
                id="code"
                className={inputClass}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="one-time-code"
                required
              />
            </Field>
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Verificando…" : "Verificar"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
