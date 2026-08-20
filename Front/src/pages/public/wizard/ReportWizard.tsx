import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { DEFAULT_VALUES, STEP_FIELDS, reportFormSchema, type ReportFormValues } from "./schema";
import { StepModality } from "./StepModality";
import { StepDetails } from "./StepDetails";
import { StepAttachments } from "./StepAttachments";
import { StepReview } from "./StepReview";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import type { Category } from "../../../types";
import { fetchCategories, submitReport, uploadPublicAttachment, accessCase } from "../../../api/reports";
import { apiErrorMessage } from "../../../api/client";
import { useCaseAuthStore } from "../../../store/caseAuthStore";

const STORAGE_KEY = "canal_report_draft";
const STEP_LABELS = ["Modalidad", "Detalles", "Adjuntos", "Revisión"];

export function ReportWizard() {
  const navigate = useNavigate();
  const setCase = useCaseAuthStore((s) => s.setCase);
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const savedDraft = (() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ReportFormValues) : undefined;
    } catch {
      return undefined;
    }
  })();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: savedDraft ?? DEFAULT_VALUES,
    mode: "onSubmit",
  });

  const values = watch();

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const subscription = watch((data) => {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  async function goNext() {
    const fields = STEP_FIELDS[step];
    const valid = fields.length === 0 || (await trigger(fields));
    if (valid) setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  const onSubmit = handleSubmit(async (data) => {
    if (data.website) {
      // Honeypot triggered: silently drop.
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const isAnonymous = data.is_anonymous === "anonima";
      const result = await submitReport({
        is_anonymous: isAnonymous,
        reporter_name: isAnonymous ? undefined : data.reporter_name,
        reporter_email: isAnonymous ? undefined : data.reporter_email,
        reporter_phone: isAnonymous ? undefined : data.reporter_phone,
        reporter_relation: isAnonymous ? undefined : data.reporter_relation,
        preferred_contact: isAnonymous ? undefined : data.preferred_contact,
        category_id: Number(data.category_id),
        company: data.company,
        branch: data.branch,
        area: data.area,
        incident_date: data.incident_date,
        incident_period: data.incident_period,
        location: data.location,
        description: data.description,
        involved_persons: data.involved_persons,
        witnesses: data.witnesses,
        immediate_risk: data.immediate_risk,
        previous_report: data.previous_report,
        privacy_accepted: data.privacy_accepted,
      });

      if (files.length > 0) {
        const caseToken = await accessCase(result.tracking_id, result.access_key);
        setCase(caseToken, result.tracking_id);
        for (const file of files) {
          await uploadPublicAttachment(file);
        }
      }

      sessionStorage.removeItem(STORAGE_KEY);
      navigate("/canal-etico/comprobante", {
        state: { tracking_id: result.tracking_id, access_key: result.access_key },
      });
    } catch (err) {
      setSubmitError(apiErrorMessage(err, "No se pudo enviar la denuncia. Intenta nuevamente."));
    } finally {
      setSubmitting(false);
    }
  });

  const isLastStep = step === STEP_LABELS.length - 1;

  return (
    <div className="space-y-6">
      <ol
        className="flex flex-wrap items-center gap-x-1 gap-y-2 text-xs font-medium text-slate-500 sm:gap-x-2"
        aria-label="Progreso del formulario"
      >
        {STEP_LABELS.map((label, index) => (
          <li key={label} className="flex items-center gap-1.5 sm:gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                index <= step ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-500"
              }`}
              aria-current={index === step ? "step" : undefined}
            >
              {index + 1}
            </span>
            <span className={`hidden sm:inline ${index === step ? "text-slate-900" : ""}`}>{label}</span>
            {index < STEP_LABELS.length - 1 && <span className="mx-0.5 text-slate-300 sm:mx-1">—</span>}
          </li>
        ))}
      </ol>
      <p className="-mt-4 text-sm font-medium text-slate-900 sm:hidden">
        Paso {step + 1} de {STEP_LABELS.length}: {STEP_LABELS[step]}
      </p>

      <Card>
        <form onSubmit={onSubmit} noValidate>
          {step === 0 && <StepModality register={register} watch={watch} errors={errors} />}
          {step === 1 && <StepDetails register={register} errors={errors} categories={categories} />}
          {step === 2 && <StepAttachments files={files} onChange={setFiles} />}
          {step === 3 && <StepReview register={register} errors={errors} values={values} fileCount={files.length} />}

          {submitError && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {submitError}
            </p>
          )}

          <div className="mt-8 flex justify-between">
            <Button type="button" variant="secondary" onClick={goBack} disabled={step === 0}>
              Atrás
            </Button>
            {isLastStep ? (
              <Button type="submit" disabled={submitting}>
                {submitting ? "Enviando…" : "Enviar denuncia"}
              </Button>
            ) : (
              <Button type="button" onClick={goNext}>
                Siguiente
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
