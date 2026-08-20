import { useLocation, Navigate, Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

interface LocationState {
  tracking_id: string;
  access_key: string;
}

export function ReportSuccess() {
  const location = useLocation();
  const locationState = location.state as LocationState | undefined;

  if (!locationState) {
    return <Navigate to="/canal-etico" replace />;
  }

  const state = locationState;

  function downloadPdf() {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Comprobante de Denuncia", 20, 20);
    doc.setFontSize(11);
    doc.text("Canal Ético y de Denuncias", 20, 28);
    doc.line(20, 32, 190, 32);
    doc.setFontSize(12);
    doc.text(`Número de caso: ${state.tracking_id}`, 20, 45);
    doc.text(`Clave privada: ${state.access_key}`, 20, 55);
    doc.setFontSize(10);
    const notes = [
      "Guarda este comprobante en un lugar seguro.",
      "Ambos datos son necesarios para acceder a tu Buzón Seguro y",
      "dar seguimiento a tu denuncia. No los compartas con terceros.",
    ];
    notes.forEach((line, i) => doc.text(line, 20, 70 + i * 6));
    doc.save(`comprobante-${state.tracking_id}.pdf`);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Denuncia enviada correctamente</h1>
      <Card className="space-y-4">
        <p className="text-sm text-slate-600">
          Guarda estos datos: son la <strong>única forma</strong> de acceder a tu Buzón Seguro y ver el estado de tu
          denuncia.
        </p>
        <dl className="space-y-2 rounded-md bg-slate-50 p-4">
          <div>
            <dt className="text-xs uppercase text-slate-500">Número de caso</dt>
            <dd className="font-mono text-lg font-semibold text-slate-900">{state.tracking_id}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Clave privada</dt>
            <dd className="font-mono text-lg font-semibold text-slate-900">{state.access_key}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-3">
          <Button onClick={downloadPdf}>Descargar comprobante (PDF)</Button>
          <Link to="/canal-etico/consultar">
            <Button variant="secondary">Ir a mi Buzón Seguro</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
