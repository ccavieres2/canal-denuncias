import { z } from "zod";

export const reportFormSchema = z
  .object({
    is_anonymous: z.enum(["anonima", "identificada"]),
    reporter_name: z.string().optional(),
    reporter_email: z.string().optional(),
    reporter_phone: z.string().optional(),
    reporter_relation: z.string().optional(),
    preferred_contact: z.string().optional(),

    category_id: z.string().min(1, "Selecciona una categoría"),
    company: z.string().optional(),
    branch: z.string().optional(),
    area: z.string().optional(),
    incident_date: z.string().optional(),
    incident_period: z.string().optional(),
    location: z.string().optional(),

    description: z.string().min(20, "Describe los hechos con al menos 20 caracteres"),
    involved_persons: z.string().optional(),
    witnesses: z.string().optional(),
    immediate_risk: z.boolean(),
    previous_report: z.boolean(),

    privacy_accepted: z.boolean(),

    website: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.is_anonymous === "identificada") {
      if (!data.reporter_name?.trim()) {
        ctx.addIssue({ code: "custom", message: "Ingresa tu nombre", path: ["reporter_name"] });
      }
      if (!data.reporter_email?.trim()) {
        ctx.addIssue({ code: "custom", message: "Ingresa tu correo", path: ["reporter_email"] });
      } else if (!/^\S+@\S+\.\S+$/.test(data.reporter_email)) {
        ctx.addIssue({ code: "custom", message: "Correo inválido", path: ["reporter_email"] });
      }
    }
    if (!data.privacy_accepted) {
      ctx.addIssue({
        code: "custom",
        message: "Debes aceptar el aviso de privacidad",
        path: ["privacy_accepted"],
      });
    }
  });

export type ReportFormValues = z.infer<typeof reportFormSchema>;

export const STEP_FIELDS: Array<Array<keyof ReportFormValues>> = [
  ["is_anonymous", "reporter_name", "reporter_email", "reporter_phone", "reporter_relation", "preferred_contact"],
  ["category_id", "company", "branch", "area", "incident_date", "incident_period", "location", "description", "involved_persons", "witnesses", "immediate_risk", "previous_report"],
  [],
  ["privacy_accepted"],
];

export const DEFAULT_VALUES: ReportFormValues = {
  is_anonymous: "anonima",
  reporter_name: "",
  reporter_email: "",
  reporter_phone: "",
  reporter_relation: "",
  preferred_contact: "",
  category_id: "",
  company: "",
  branch: "",
  area: "",
  incident_date: "",
  incident_period: "",
  location: "",
  description: "",
  involved_persons: "",
  witnesses: "",
  immediate_risk: false,
  previous_report: false,
  privacy_accepted: false,
  website: "",
};
