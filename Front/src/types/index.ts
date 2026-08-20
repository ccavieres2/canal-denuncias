export interface Category {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
}

export type ReportStatus =
  | "recibida"
  | "en_evaluacion"
  | "en_investigacion"
  | "antecedentes_solicitados"
  | "investigacion_finalizada"
  | "cerrada";

export const STATUS_LABELS: Record<ReportStatus, string> = {
  recibida: "Recibida",
  en_evaluacion: "En evaluación",
  en_investigacion: "En investigación",
  antecedentes_solicitados: "Antecedentes solicitados",
  investigacion_finalizada: "Investigación finalizada",
  cerrada: "Cerrada",
};

export interface MessageOut {
  id: number;
  sender_type: "reporter" | "admin";
  content: string;
  created_at: string;
}

export interface AttachmentOut {
  id: number;
  original_filename: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
}

export interface ReportPublicOut {
  tracking_id: string;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
  messages: MessageOut[];
  attachments: AttachmentOut[];
}

export interface ReportAdminListItem {
  id: number;
  tracking_id: string;
  status: ReportStatus;
  category_id: number;
  company: string | null;
  immediate_risk: boolean;
  is_anonymous: boolean;
  created_at: string;
  assigned_to_id: number | null;
}

export interface ReportAdminDetail {
  id: number;
  tracking_id: string;
  status: ReportStatus;
  is_anonymous: boolean;
  reporter_name: string | null;
  reporter_email: string | null;
  reporter_phone: string | null;
  reporter_relation: string | null;
  preferred_contact: string | null;
  category_id: number;
  company: string | null;
  branch: string | null;
  area: string | null;
  incident_date: string | null;
  incident_period: string | null;
  location: string | null;
  description: string;
  involved_persons: string | null;
  witnesses: string | null;
  immediate_risk: boolean;
  previous_report: boolean;
  internal_notes: string | null;
  assigned_to_id: number | null;
  created_at: string;
  updated_at: string;
  messages: MessageOut[];
  attachments: AttachmentOut[];
}

export type UserRole =
  | "admin_tecnico"
  | "receptor"
  | "investigador"
  | "supervisor"
  | "auditor";

export const ROLE_LABELS: Record<UserRole, string> = {
  admin_tecnico: "Administrador técnico",
  receptor: "Receptor del canal",
  investigador: "Investigador",
  supervisor: "Supervisor",
  auditor: "Auditor",
};

export interface CurrentUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  totp_enabled: boolean;
}

export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  totp_enabled: boolean;
  created_at: string;
}

export interface AuditLogOut {
  id: number;
  user_id: number | null;
  user_role: string | null;
  action: string;
  entity_type: string;
  entity_id: number | null;
  details: string | null;
  timestamp: string;
}
