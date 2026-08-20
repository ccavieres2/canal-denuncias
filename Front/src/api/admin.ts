import { adminApi } from "./client";
import type { AdminUser, AuditLogOut, Category, ReportAdminDetail, ReportAdminListItem } from "../types";

export interface ReportFilters {
  status?: string;
  category_id?: number;
  company?: string;
  immediate_risk?: boolean;
  tracking_id?: string;
}

export async function listAdminReports(filters: ReportFilters): Promise<ReportAdminListItem[]> {
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ""));
  const { data } = await adminApi.get<ReportAdminListItem[]>("/api/admin/reports", { params });
  return data;
}

export async function getAdminReport(id: number): Promise<ReportAdminDetail> {
  const { data } = await adminApi.get<ReportAdminDetail>(`/api/admin/reports/${id}`);
  return data;
}

export async function updateReportStatus(id: number, status: string): Promise<ReportAdminDetail> {
  const { data } = await adminApi.patch<ReportAdminDetail>(`/api/admin/reports/${id}/status`, { status });
  return data;
}

export async function updateReportNotes(id: number, internal_notes: string): Promise<ReportAdminDetail> {
  const { data } = await adminApi.patch<ReportAdminDetail>(`/api/admin/reports/${id}/notes`, { internal_notes });
  return data;
}

export async function assignReport(id: number, assigned_to_id: number | null): Promise<ReportAdminDetail> {
  const { data } = await adminApi.patch<ReportAdminDetail>(`/api/admin/reports/${id}/assign`, { assigned_to_id });
  return data;
}

export async function sendAdminMessage(id: number, content: string) {
  const { data } = await adminApi.post(`/api/admin/reports/${id}/messages`, { content });
  return data;
}

export async function uploadAdminAttachment(id: number, file: File) {
  const form = new FormData();
  form.append("file", file);
  await adminApi.post(`/api/admin/reports/${id}/attachments`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export async function downloadAdminAttachment(reportId: number, attachmentId: number): Promise<Blob> {
  const { data } = await adminApi.get(`/api/admin/reports/${reportId}/attachments/${attachmentId}/download`, {
    responseType: "blob",
  });
  return data;
}

export async function fetchAdminCategories(): Promise<Category[]> {
  const { data } = await adminApi.get<Category[]>("/api/public/categories");
  return data;
}

export async function listInvestigators(): Promise<{ id: number; full_name: string }[]> {
  const { data } = await adminApi.get("/api/admin/users/investigators");
  return data;
}

export async function listUsers(): Promise<AdminUser[]> {
  const { data } = await adminApi.get<AdminUser[]>("/api/admin/users");
  return data;
}

export async function createUser(payload: {
  email: string;
  full_name: string;
  password: string;
  role_name: string;
}): Promise<AdminUser> {
  const { data } = await adminApi.post<AdminUser>("/api/admin/users", payload);
  return data;
}

export async function updateUser(
  id: number,
  payload: { full_name?: string; is_active?: boolean; role_name?: string }
): Promise<AdminUser> {
  const { data } = await adminApi.patch<AdminUser>(`/api/admin/users/${id}`, payload);
  return data;
}

export async function listAuditLogs(): Promise<AuditLogOut[]> {
  const { data } = await adminApi.get<AuditLogOut[]>("/api/admin/audit-logs");
  return data;
}
