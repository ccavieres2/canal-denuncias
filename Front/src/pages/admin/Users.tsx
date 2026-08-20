import { useEffect, useState } from "react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Field, inputClass } from "../../components/ui/Field";
import { listUsers, createUser, updateUser } from "../../api/admin";
import { apiErrorMessage } from "../../api/client";
import type { AdminUser, UserRole } from "../../types";
import { ROLE_LABELS } from "../../types";

const ROLES: UserRole[] = ["receptor", "investigador", "supervisor", "auditor", "admin_tecnico"];

export function Users() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("receptor");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  async function load() {
    const data = await listUsers();
    setUsers(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      await createUser({ email, full_name: fullName, password, role_name: role });
      setEmail("");
      setFullName("");
      setPassword("");
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, "No se pudo crear el usuario."));
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(u: AdminUser) {
    await updateUser(u.id, { is_active: !u.is_active });
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Usuarios internos</h1>

      <Card>
        <h2 className="mb-4 font-semibold text-slate-900">Crear usuario</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nombre completo" htmlFor="full_name" required>
            <input id="full_name" className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </Field>
          <Field label="Correo corporativo" htmlFor="email" required>
            <input id="email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Contraseña temporal" htmlFor="password" required>
            <input id="password" type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Field label="Rol" htmlFor="role" required>
            <select id="role" className={inputClass} value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </Field>
          {error && <p className="sm:col-span-2 text-sm text-red-600" role="alert">{error}</p>}
          <Button type="submit" disabled={creating} className="sm:col-span-2">
            {creating ? "Creando…" : "Crear usuario"}
          </Button>
        </form>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Correo</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{u.full_name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{ROLE_LABELS[u.role]}</td>
                <td className="px-4 py-3">{u.is_active ? "Activo" : "Inactivo"}</td>
                <td className="px-4 py-3">
                  <button className="text-slate-700 underline" onClick={() => toggleActive(u)}>
                    {u.is_active ? "Desactivar" : "Activar"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
