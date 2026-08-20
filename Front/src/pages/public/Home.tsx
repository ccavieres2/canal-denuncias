import { Link } from "react-router-dom";

export function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Empresa Modelo</h1>
      <p className="text-slate-600">Sitio corporativo de ejemplo.</p>
      <Link to="/canal-etico" className="inline-block text-sm font-medium text-slate-900 underline">
        Ir al Canal Ético y de Denuncias
      </Link>
    </div>
  );
}
