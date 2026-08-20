import { publicApi, caseApi } from "./client";
import type { Category, ReportPublicOut } from "../types";

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await publicApi.get<Category[]>("/api/public/categories");
  return data;
}

export interface CreateReportPayload {
  is_anonymous: boolean;
  reporter_name?: string;
  reporter_email?: string;
  reporter_phone?: string;
  reporter_relation?: string;
  preferred_contact?: string;
  category_id: number;
  company?: string;
  branch?: string;
  area?: string;
  incident_date?: string;
  incident_period?: string;
  location?: string;
  description: string;
  involved_persons?: string;
  witnesses?: string;
  immediate_risk: boolean;
  previous_report: boolean;
  privacy_accepted: boolean;
}

export async function submitReport(
  payload: CreateReportPayload
): Promise<{ tracking_id: string; access_key: string }> {
  const { data } = await publicApi.post("/api/public/reports", payload);
  return data;
}

export async function uploadPublicAttachment(file: File): Promise<void> {
  const form = new FormData();
  form.append("file", file);
  await caseApi.post("/api/public/reports/me/attachments", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export async function accessCase(trackingId: string, accessKey: string): Promise<string> {
  const { data } = await publicApi.post("/api/public/reports/access", {
    tracking_id: trackingId,
    access_key: accessKey,
  });
  return data.case_token as string;
}

export async function fetchMyCase(): Promise<ReportPublicOut> {
  const { data } = await caseApi.get<ReportPublicOut>("/api/public/reports/me");
  return data;
}

export async function sendMyMessage(content: string): Promise<void> {
  await caseApi.post("/api/public/reports/me/messages", { content });
}

export function attachmentDownloadUrl(attachmentId: number): string {
  return `/api/public/reports/me/attachments/${attachmentId}/download`;
}

export async function downloadMyAttachment(attachmentId: number): Promise<Blob> {
  const { data } = await caseApi.get(`/api/public/reports/me/attachments/${attachmentId}/download`, {
    responseType: "blob",
  });
  return data;
}
