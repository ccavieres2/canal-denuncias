import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { ReportFormValues } from "./schema";
import type { Category } from "../../../types";
import { Field, inputClass } from "../../../components/ui/Field";

export function StepDetails({
  register,
  errors,
  categories,
}: {
  register: UseFormRegister<ReportFormValues>;
  errors: FieldErrors<ReportFormValues>;
  categories: Category[];
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Detalles de la denuncia</h2>
        <p className="mt-1 text-sm text-slate-600">Entrega la mayor cantidad de información posible.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Categoría" htmlFor="category_id" required error={errors.category_id?.message}>
          <select id="category_id" className={inputClass} {...register("category_id")}>
            <option value="">Selecciona una categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Empresa / Sucursal / Área" htmlFor="company" error={errors.company?.message}>
          <input id="company" className={inputClass} {...register("company")} />
        </Field>
        <Field label="Sucursal" htmlFor="branch" error={errors.branch?.message}>
          <input id="branch" className={inputClass} {...register("branch")} />
        </Field>
        <Field label="Área" htmlFor="area" error={errors.area?.message}>
          <input id="area" className={inputClass} {...register("area")} />
        </Field>
        <Field label="Fecha o período de los hechos" htmlFor="incident_date" error={errors.incident_date?.message}>
          <input id="incident_date" placeholder="Ej: 12/03/2026" className={inputClass} {...register("incident_date")} />
        </Field>
        <Field label="Lugar de los hechos" htmlFor="location" error={errors.location?.message}>
          <input id="location" className={inputClass} {...register("location")} />
        </Field>
      </div>

      <Field label="Descripción detallada de los hechos" htmlFor="description" required error={errors.description?.message}>
        <textarea id="description" rows={6} className={inputClass} {...register("description")} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Personas involucradas" htmlFor="involved_persons" error={errors.involved_persons?.message}>
          <textarea id="involved_persons" rows={3} className={inputClass} {...register("involved_persons")} />
        </Field>
        <Field label="Testigos" htmlFor="witnesses" error={errors.witnesses?.message}>
          <textarea id="witnesses" rows={3} className={inputClass} {...register("witnesses")} />
        </Field>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
        <label className="flex items-center gap-2 text-sm text-slate-800">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...register("immediate_risk")} />
          Existe un riesgo inmediato
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-800">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...register("previous_report")} />
          Ya reporté esto anteriormente
        </label>
      </div>
    </div>
  );
}
