import { Link } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

export function Landing() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Canal Ético y de Denuncias</h1>
        <p className="mt-3 text-slate-600">
          Este canal permite reportar de forma segura y confidencial situaciones que vulneren nuestro código de ética,
          incluyendo acoso, fraude, conflictos de interés y otras irregularidades. Puedes optar por hacerlo de forma
          anónima o identificada.
        </p>
      </div>

      <Card className="border-amber-200 bg-amber-50">
        <p className="text-sm text-amber-900">
          <strong>Importante:</strong> este canal no está diseñado para atender emergencias. Si tú o alguien está en
          riesgo inmediato, contacta primero a los servicios de emergencia locales.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Ingresar una denuncia</h2>
            <p className="mt-2 text-sm text-slate-600">
              Completa un formulario guiado para reportar una situación. No requiere iniciar sesión.
            </p>
          </div>
          <Link to="/canal-etico/nueva-denuncia" className="mt-4">
            <Button className="w-full">Ingresar una denuncia</Button>
          </Link>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Consultar una denuncia</h2>
            <p className="mt-2 text-sm text-slate-600">
              Ingresa tu número de caso y clave privada para acceder a tu Buzón Seguro.
            </p>
          </div>
          <Link to="/canal-etico/consultar" className="mt-4">
            <Button variant="secondary" className="w-full">
              Consultar una denuncia
            </Button>
          </Link>
        </Card>
      </div>

      <p className="text-xs text-slate-500">
        Toda la información entregada es tratada de forma confidencial conforme a nuestro Aviso de Privacidad. No se
        registran direcciones IP en denuncias anónimas.
      </p>
    </div>
  );
}
