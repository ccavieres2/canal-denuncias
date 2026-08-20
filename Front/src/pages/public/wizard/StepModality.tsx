import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { ReportFormValues } from "./schema";
import { Field, inputClass } from "../../../components/ui/Field";

export function StepModality({
  register,
  watch,
  errors,
}: {
  register: UseFormRegister<ReportFormValues>;
  watch: (name: "is_anonymous") => string;
  errors: FieldErrors<ReportFormValues>;
}) {
  const modality = watch("is_anonymous");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">¿Cómo deseas presentar tu denuncia?</h2>
        <p className="mt-1 text-sm text-slate-600">
          Puedes denunciar de forma completamente anónima o identificándote para recibir seguimiento directo.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label
          className={`cursor-pointer rounded-lg border p-4 text-sm ${
            modality === "anonima" ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-300"
          }`}
        >
          <input type="radio" value="anonima" className="sr-only" {...register("is_anonymous")} />
          <span className="block font-medium text-slate-900">Denuncia anónima</span>
          <span className="mt-1 block text-slate-600">No se solicitarán datos personales.</span>
        </label>

        <label
          className={`cursor-pointer rounded-lg border p-4 text-sm ${
            modality === "identificada" ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-300"
          }`}
        >
          <input type="radio" value="identificada" className="sr-only" {...register("is_anonymous")} />
          <span className="block font-medium text-slate-900">Denuncia identificada</span>
          <span className="mt-1 block text-slate-600">Podrás recibir contacto directo del investigador.</span>
        </label>
      </div>

      {modality === "identificada" && (
        <div className="grid grid-cols-1 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
          <Field label="Nombre completo" htmlFor="reporter_name" required error={errors.reporter_name?.message}>
            <input id="reporter_name" className={inputClass} {...register("reporter_name")} />
          </Field>
          <Field label="Correo electrónico" htmlFor="reporter_email" required error={errors.reporter_email?.message}>
            <input id="reporter_email" type="email" className={inputClass} {...register("reporter_email")} />
          </Field>
          <Field label="Teléfono" htmlFor="reporter_phone" error={errors.reporter_phone?.message}>
            <input id="reporter_phone" className={inputClass} {...register("reporter_phone")} />
          </Field>
          <Field label="Relación con la empresa" htmlFor="reporter_relation" error={errors.reporter_relation?.message}>
            <input
              id="reporter_relation"
              placeholder="Ej: Colaborador, proveedor, cliente"
              className={inputClass}
              {...register("reporter_relation")}
            />
          </Field>
          <Field label="Medio preferido de contacto" htmlFor="preferred_contact" error={errors.preferred_contact?.message}>
            <select id="preferred_contact" className={inputClass} {...register("preferred_contact")}>
              <option value="">Selecciona una opción</option>
              <option value="email">Correo electrónico</option>
              <option value="telefono">Teléfono</option>
              <option value="buzon">Solo Buzón Seguro</option>
            </select>
          </Field>
        </div>
      )}
    </div>
  );
}
