import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { ReportFormValues } from "./schema";

export function StepReview({
  register,
  errors,
  values,
  fileCount,
}: {
  register: UseFormRegister<ReportFormValues>;
  errors: FieldErrors<ReportFormValues>;
  values: ReportFormValues;
  fileCount: number;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Revisión y envío</h2>
        <p className="mt-1 text-sm text-slate-600">Verifica la información antes de enviar tu denuncia.</p>
      </div>

      <dl className="grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">Modalidad</dt>
          <dd className="font-medium text-slate-900">
            {values.is_anonymous === "anonima" ? "Anónima" : "Identificada"}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Archivos adjuntos</dt>
          <dd className="font-medium text-slate-900">{fileCount}</dd>
        </div>
        <div className="min-w-0 sm:col-span-2">
          <dt className="text-slate-500">Descripción</dt>
          <dd className="whitespace-pre-wrap break-words text-slate-900">{values.description}</dd>
        </div>
      </dl>

      <label className="flex items-start gap-2 text-sm text-slate-800">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-slate-300" {...register("privacy_accepted")} />
        <span>
          He leído y acepto el <strong>Aviso de Privacidad</strong> del Canal Ético y de Denuncias. Entiendo que la
          información entregada será tratada de forma confidencial.
        </span>
      </label>
      {errors.privacy_accepted && (
        <p className="text-xs text-red-600" role="alert">
          {errors.privacy_accepted.message}
        </p>
      )}

      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register("website")} />
    </div>
  );
}
