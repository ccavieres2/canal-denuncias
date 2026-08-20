import { Link, Outlet } from "react-router-dom";

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link to="/" className="font-semibold text-slate-900">
            Empresa Modelo
          </Link>
          <Link
            to="/canal-etico"
            className="rounded-md bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 sm:px-4 sm:text-sm"
          >
            Canal Ético y de Denuncias
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <Link to="/canal-etico" className="underline hover:text-slate-700">
          Canal Ético y de Denuncias
        </Link>
        <p className="mt-2">Este sitio no utiliza cookies de rastreo ni analíticas de terceros.</p>
      </footer>
    </div>
  );
}
